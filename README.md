# CreatorHub
Plataforma autohospedable de membresías para creadores, en construcción en fan-directo. El estado actual no es una release ni un servicio desplegado. Consulta [PROGRESS.md](PROGRESS.md).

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
No ofrece pagos ni retiros reales, registro público, KYC ni contenido regulado todavía. Proxy HTTPS, cuentas de servicio con privilegios separados, políticas de retención, restauración validada y revisión jurídica/proveedores son requisitos previos a producción.

Código original bajo Apache-2.0. [Arquitectura](docs/ARCHITECTURE.md) · [Referencias](docs/REFERENCES.md) · [Seguridad](SECURITY.md).
