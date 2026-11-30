import struct,zlib
n=180
def pixel(x,y):
    blue=(20,90,145); white=(255,255,255)
    if 45<=x<135 and 27<=y<153 and (x<105 or y>=57 or x-105<=y-27):
        if 67<=x<114 and 96<=y<130:return blue if not (87<=x<94 and 107<=y<117) else white
        d=((x-90)**2+(y-90)**2)**.5
        if 11<=d<=18 and (y<=90 or x<78) and y>=72:return blue
        return white
    return blue
def chunk(t,d):return struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
raw=b''.join(b'\0'+bytes(c for x in range(n) for c in pixel(x,y)) for y in range(n))
open('site/apple-touch-icon.png','wb').write(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',n,n,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(raw))+chunk(b'IEND',b''))
