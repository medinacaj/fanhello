# Contenido editorial exclusivo

Los perfiles virtuales muestran un título, un adelanto y el sello **Solo suscriptores**. El texto completo no forma parte del catálogo, de la página prerenderizada, del buscador ni del repositorio. Las tarjetas publican ilustraciones generadas por separado y difuminadas como adelanto visual. No son originales privados difuminados con CSS y no se incluyen en la galería pública. No se ofrecen imágenes privadas en este módulo.

- Guarde el texto completo como variable **sensible de servidor** `FANHELLO_EDITORIAL_CONTENT`, en un objeto JSON. Las claves actuales son `selenia:paleta-editorial` y `arge:diario-ruta`. Los valores son texto plano con párrafos separados por una línea vacía. La variable sensible `FANHELLO_EDITORIAL_SERIES_CONTENT` añade seis textos con el mismo formato y no sobrescribe los originales.
- Una vez habilitadas las cuentas en un entorno autorizado, se puede conceder acceso **manual** mediante `FANHELLO_EDITORIAL_GRANTS`. Sus claves son UUID de cuentas y sus valores son fechas ISO en UTC (sufijo `Z`), estrictamente futuras. Actualice la variable y vuelva a desplegar para cambiar la lista. El servidor verifica en cada lectura una sesión vigente, correo verificado, cuenta sin suspensión y permiso sin caducar.
- El acceso manual no acredita pagos. Este cambio **no activa registro ni cobros reales**, no concede acceso a clientes ya existentes ni interpreta estados de PayPal Sandbox como membresías de producción. Para altas, renovaciones y cancelaciones automáticas hace falta una integración comercial aprobada y conciliada.
- Si faltan cuentas, textos o permisos, la API no entrega contenido; las respuestas llevan `Cache-Control: no-store`. No publique archivos restringidos en `public/` ni en el repositorio. El catálogo y sus textos de adelanto sí son públicos.

En las fichas se publica una exclusiva después de cada tres abiertas. Se conserva el orden y la visibilidad de todas las publicaciones abiertas y sus fotos.
