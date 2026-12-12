# Arquitectura
CreatorHub es una aplicación de membresías de creadores desarrollada desde cero. No se importa un clon. El producto usa un monorepo pnpm/Turbo, Next.js (App Router) y Fastify con TypeScript. Fastify separa el API del frontend, expone esquemas REST y permite probar el contrato sin abrir puertos. PostgreSQL/Prisma es la fuente de verdad; las colas y los objetos son subsistemas independientes.

## Límites de confianza
- Cliente → proxy → web/API. El navegador no decide roles, acceso a contenido ni estado de pago. Las escrituras deben usar sesión del servidor y defensa CSRF.
- API → PostgreSQL. Las reglas de audiencia consideran estado activo, coincidencia con el objeto, titularidad, suspensión y bloqueo. Las consultas de listado deben aplicar estos filtros antes de paginar, no solo en detalle.
- API/worker → objetos privados. No se incorporan enlaces permanentes de descarga ni se almacenan datos privados en la PWA. La ingestión debe estar separada del acceso a contenido listo.
- Proveedor → webhook firmado → deduplicación → transacción de negocio y libro contable. El proveedor debe aprobar jurisdicción y categoría. Sin una integración aprobada, el sistema no acepta pagos ni retiros reales.
- Documentos de identidad y verificaciones son datos sensibles, separados del perfil. No almacenar documentos reales en fixtures ni habilitar categorías reguladas antes de la revisión legal y operativa.
