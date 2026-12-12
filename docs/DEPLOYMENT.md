# Despliegue

La configuración incluida es exclusivamente para desarrollo local. No se ha validado una publicación en Coolify, Dokploy, Vercel ni VPS. No exponer directamente PostgreSQL ni usar el usuario de migraciones como cuenta de servicio en producción.

## Mínimo antes de publicar una prueba
- Instancia aislada de PostgreSQL, credenciales separadas, solo datos ficticios, SSL y permisos mínimos.
- API privada o con HTTPS y control de acceso; configurar INTERNAL_API_ORIGIN en el frontend.
- Ejecutar prisma migrate deploy una sola vez desde el trabajo autorizado, conservar respaldo y validar /api/health/ready.
- Comprobar HTTPS, /api/feed y la portada real, sin considerar un build exitoso como prueba de ejecución.

## Producción
Validar restauración, políticas de retención, capacidad para transcodificación y almacenamiento, monitoreo, revisión operativa y jurídica, y contratos de proveedores. No se estiman costos comerciales hasta seleccionar región, volumen de vídeo, retención y concurrencia.

### Vista de prueba en Vercel
Configura el proyecto como Next.js, Node 24 y raíz `apps/web`, con acceso a
archivos del monorepo fuera de la raíz. `CREATORHUB_EMBEDDED_API=true` sirve
Fastify y Next desde la misma URL, sin tocar Docker ni el API independiente.
Habilita `CREATORHUB_PUBLIC_PREVIEW=true`, `AUTH_ENABLE=false` y
`DEVELOPMENT_PAYMENT_MODE=disabled` en esta instancia, separada de producción.

Conecta una **base PostgreSQL nueva y exclusiva**. La integración puede inyectar
`DATABASE_URL` (o `POSTGRES_URL`) y, opcionalmente, la variante no agrupada para
migraciones. Después de verificar la conexión, ejecuta el aprovisionamiento de
prueba una vez con `CREATORHUB_PREVIEW_BOOTSTRAP=true pnpm --filter @creatorhub/api preview:db`.
Rechaza bases no vacías sin el marcador específico, aplica migraciones y agrega
dos publicaciones ficticias. El marcador permite reintentos en la misma base.
No guardar URLs de conexión en Git. Verifica portada, `/api/feed` y
`/api/health/ready` por la URL HTTPS final. El registro y los pagos siguen
apagados en esta vista.
