# Despliegue

La configuración incluida es exclusivamente para desarrollo local. No se ha validado una publicación en Coolify, Dokploy, Vercel ni VPS. No exponer directamente PostgreSQL ni usar el usuario de migraciones como cuenta de servicio en producción.

## Mínimo antes de publicar una prueba
- Instancia aislada de PostgreSQL, credenciales separadas, solo datos ficticios, SSL y permisos mínimos.
- API privada o con HTTPS y control de acceso; configurar INTERNAL_API_ORIGIN en el frontend.
- Ejecutar prisma migrate deploy una sola vez desde el trabajo autorizado, conservar respaldo y validar /api/health/ready.
- Comprobar HTTPS, /api/feed y la portada real, sin considerar un build exitoso como prueba de ejecución.

## Producción
Validar restauración, políticas de retención, capacidad para transcodificación y almacenamiento, monitoreo, revisión operativa y jurídica, y contratos de proveedores. No se estiman costos comerciales hasta seleccionar región, volumen de vídeo, retención y concurrencia.
