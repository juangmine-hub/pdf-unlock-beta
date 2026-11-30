# Auditoría estática — baseline v0.1.0
Commit: 58090621ec9c1d93d09953bacb7648beff384fe9.
Validación iOS: siete casos aprobados según reporte del propietario. CI de publicación: éxito en intento 2.
## Hallazgos
- A01 Alta: dependencia npm fijada por versión, pero sin lockfile versionado; acciones referenciadas por tags mutables. Pendiente fijar hashes y verificar procedencia y licencias.
- A02 Alta: el código propio no contiene subida de PDF ni contraseña, pero CSP connect-src self permite solicitudes al origen; el worker y WASM de terceros requieren inspección y prueba de red. No certificar privacidad completa.
- A03 Media: no hay timeout para procesamiento bloqueado; el límite de entrada de 30 MiB no limita memoria descomprimida.
- A04 Media: borrar referencias y terminar worker no garantiza borrado de memoria; la salida permanece disponible hasta limpiar o cambiar archivo. Cambio de archivo no limpia contraseña pendiente.
- A05 Media: check estructural y número de páginas no prueban equivalencia visual; las firmas pueden invalidarse.
- A06 Media: prueba sintética de una página no cubre todos los cifrados ni PDF malformados, formularios, adjuntos o firmas.
- A07 Baja: canShare puede lanzar excepción; gestionar error y conservar descarga.
## Límites
Revisión estática por el mismo asistente, no auditoría independiente externa. No se realizó captura de tráfico, análisis binario WASM, escaneo de vulnerabilidades ni pruebas adicionales en Safari. No usar como certificación.
## Plan
Rama develop-v1.0 únicamente. Probar offline con caché exclusiva de recursos públicos, sin guardar documentos. No fusionar hasta revisión y pruebas iOS. Para Atajos/WhatsApp, validar mecanismo de importación sin transmitir archivos; no afirmar soporte de Web Share Target en iOS.
