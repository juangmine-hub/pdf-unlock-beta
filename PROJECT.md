# PDF Unlock
Prototipo 0.1.0. Procesamiento local en un Web Worker con QPDF WASM. No se transmiten archivos ni contraseñas por el código de la aplicación; los recursos del motor se sirven desde el mismo origen. No hay telemetría ni almacenamiento persistente implementado. No se garantiza borrado seguro de memoria.
## Publicación
En Settings > Pages, seleccionar GitHub Actions como Source. El workflow prueba un PDF sintético y publica los archivos estáticos si pasa.
## Límites
30 MiB, Safari real pendiente de validación. No recibe directamente archivos desde el menú Compartir de WhatsApp en iOS; seleccionar desde Archivos y compartir la salida. El PDF reescrito puede invalidar firmas digitales. El control estructural y número de páginas no prueba equivalencia visual completa. No usar documentos sensibles hasta completar revisión de dependencias y pruebas reales. La dependencia se fija a 0.1.0; auditoría de cadena de suministro pendiente.
