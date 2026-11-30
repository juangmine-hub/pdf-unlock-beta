import base64, pathlib, tempfile, threading, functools, http.server
import fitz
from playwright.sync_api import sync_playwright, expect
with tempfile.TemporaryDirectory() as tmp:
    src=pathlib.Path(tmp)/'test.pdf'
    doc=fitz.open()
    doc.new_page().insert_text((72,72),'PDF Unlock synthetic test')
    doc.save(src,encryption=fitz.PDF_ENCRYPT_AES_256,user_pw='test123',owner_pw='owner456')
    doc.close()
    handler=functools.partial(http.server.SimpleHTTPRequestHandler,directory='site')
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/'
    with sync_playwright() as p:
        for browser_type in (p.chromium,p.webkit):
            browser=browser_type.launch()
            context=browser.new_context(accept_downloads=True)
            page=context.new_page()
            external=[]
            page.on('request',lambda r: external.append(r.url) if not r.url.startswith(url) and not r.url.startswith('blob:') else None)
            page.on('pageerror',lambda e: print('Browser error:',e))
            page.on('console',lambda m: print('Browser console:',m.type,m.text) if m.type=='error' else None)
            page.goto(url)
            page.locator('#file').set_input_files(str(src))
            expect(page.locator('#status')).to_contain_text('PDF listo',timeout=30000)
            page.locator('#password').fill('wrong')
            page.locator('#unlock').click()
            expect(page.locator('#status')).to_contain_text('Contraseña incorrecta',timeout=30000)
            page.locator('#password').fill('test123')
            page.locator('#unlock').click()
            expect(page.locator('#status')).to_contain_text('PDF sin cifrado',timeout=30000)
            with page.expect_download() as d:
                page.locator('#download').click()
            out=pathlib.Path(tmp)/'output.pdf'
            d.value.save_as(str(out))
            with fitz.open(out) as result:
                assert not result.needs_pass
                assert len(result)==1
                assert result[0].get_text().strip()=='PDF Unlock synthetic test'
            encoded=base64.b64encode(src.read_bytes()).decode()
            page.evaluate("""s=>{const dt=new DataTransfer();dt.setData('text/plain',s);document.querySelector('#pastearea').dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true}));}""",encoded)
            expect(page.locator('#status')).to_contain_text('PDF listo',timeout=30000)
            page.locator('#password').fill('test123')
            page.locator('#unlock').click()
            expect(page.locator('#status')).to_contain_text('PDF sin cifrado',timeout=30000)
            expect(page.locator('#offline')).to_contain_text('Recursos offline descargados',timeout=30000)
            context.set_offline(True)
            page.reload()
            page.locator('#file').set_input_files(str(src))
            expect(page.locator('#status')).to_contain_text('PDF listo',timeout=30000)
            page.locator('#password').fill('test123')
            page.locator('#unlock').click()
            expect(page.locator('#status')).to_contain_text('PDF sin cifrado',timeout=30000)
            context.set_offline(False)
            assert not external,external
            print(browser_type.name,'file, wrong password, correct password, content, Base64 paste, offline and network checks passed')
            browser.close()
    server.shutdown()
