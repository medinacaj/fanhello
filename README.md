# RealFans
Plataforma autohospedable de membresías para creadores, en construcción en [medinacaj/realfans](https://github.com/medinacaj/realfans). El estado actual no es una release ni un servicio comercial verificado. Consulta [PROGRESS.md](PROGRESS.md).

## Inicio local con Docker
Requiere Docker con Compose y OpenSSL. El proxy solo escucha en loopback. No lo uses como configuración de producción.

```sh
./scripts/setup-local.sh
docker compose up -d --build
docker compose ps
curl -fsS http://127.0.0.1:8080/api/health/ready
```
Abre http://127.0.0.1:8080. Sin publicaciones públicas en la base se muestra el estado vacío; no se agregan datos de muestra automáticamente. La especificación REST está en `/api/openapi.json`.

## Desarrollo sin Docker
Node.js 24, pnpm 11.25.0 y un PostgreSQL independiente.

```sh
pnpm install --frozen-lockfile
export DATABASE_URL='postgresql://usuario:contraseña@127.0.0.1:5432/creatorhub'
pnpm --filter @creatorhub/database db:migrate
pnpm dev
pnpm test
pnpm lint
pnpm typecheck
pnpm build
```

## Alcance operativo
No ofrece pagos ni retiros reales, KYC ni contenido regulado. El registro se mantiene desactivado por defecto. Proxy HTTPS, cuentas de servicio con privilegios separados, políticas de retención, restauración validada y revisión jurídica/proveedores son requisitos previos a producción.

Código original bajo Apache-2.0. [Arquitectura](docs/ARCHITECTURE.md) · [Referencias](docs/REFERENCES.md) · [Seguridad](SECURITY.md).

## Cuentas en pruebas locales

Las rutas de cuentas están deshabilitadas por defecto. Para un entorno local aislado, configura
`AUTH_ENABLE=true`, `API_NODE_ENV=development`, `CREATORHUB_SHOW_ACCOUNTS=true`,
`AUTH_ORIGIN=http://127.0.0.1:8080`, `AUTH_TERMS_VERSION` y `AUTH_TERMS_URL`
con un documento de términos aplicable. Usa `AUTH_SMTP_URL=smtp://mailpit:1025` y un
`AUTH_MAIL_FROM` de prueba (por ejemplo, con un dominio reservado `.test`).
Ejecuta `docker compose --profile mail-test up -d --build`; la bandeja de Mailpit
se limita a `127.0.0.1:8025`. No uses Mailpit ni estas opciones de desarrollo en producción.

El flujo requiere verificar el correo antes de elegir contraseña y registrar la aceptación
de los términos. La URL de verificación lleva un fragmento para no enviar el token
en la navegación GET. Introduce credenciales SMTP reales exclusivamente mediante
secretos del alojamiento. Se requiere HTTPS y SMTP autenticado fuera de desarrollo.

## Compra de contenido de prueba
Con el perfil de correo de pruebas y cuentas habilitadas, añade
`DEVELOPMENT_PAYMENT_MODE=sandbox` en un entorno de desarrollo. Un creador
activo puede crear un borrador PPV de texto y publicarlo en el catálogo
`/sandbox`; un segundo usuario ficticio puede probar el desbloqueo. El precio
lo fija el creador en CLP o USD; el servidor lee el valor persistente, no un
precio del navegador. No hay tarjetas ni dinero real. Un entorno de producción
no registra estas rutas aunque se intente seleccionar sandbox.
