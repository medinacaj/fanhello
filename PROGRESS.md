# Progreso de FanHello
Corte: 2026-12-12 UTC. **En construcción. No es una release ni un despliegue comercial.**

| Requisito | Implementación | Evidencia | Estado |
|---|---|---|---|
| Referencias y licencia | Apache-2.0, NOTICE, docs/REFERENCES.md | 14 repositorios con SHA, decisión y límites del análisis | Investigación inicial verificada; auditoría exhaustiva pendiente |
| Monorepo, frontend y API | pnpm/Turbo, Next.js, Fastify, OpenAPI, feed de PostgreSQL | pnpm lint, typecheck, test y build; prueba de integración | Probado localmente |
| Datos y migración | PostgreSQL/Prisma, tres tablas iniciales, restricciones e índices; Driver SQL parametrizado en runtime | PostgreSQL 17.12, Prisma validate, dos ejecuciones de migrate deploy | Probado localmente; no todo el modelo |
| Visibilidad pública | Selección en SQL antes de limitar; política por objeto separada | Casos público, premium, programado, borrador, suspensión; unidad e integración | Feed público probado; acceso premium aún no expuesto |
| Cuentas y sesiones | Primitivas scrypt y tokens opacos, tabla sessions y repositorio de sesiones | tests/auth.test.mjs y tests/sessions.integration.mjs en PostgreSQL | Registro, verificación, recuperación SMTP, login/logout y persistencia probados localmente; historial de dispositivos y 2FA pendientes |
| Creadores, social y moderación | Estudio: solicitud, revisión por operador con rol, bitácora, borrador y publicación pública de texto | Integración y Chromium de extremo a extremo | Probado localmente; KYC, edición, multimedia y panel administrativo pendientes |
| Pagos y contabilidad | PPV de texto, precio de servidor, proveedor sandbox, compra idempotente y asientos balanceados | Chromium y PostgreSQL: compra, bloqueo previo, recarga y asentamiento exacto | Sandbox comprobado; no cobros ni retiros reales, suscripciones/reembolsos pendientes |
| Multimedia, chat, directos, notificaciones, analítica y PWA | No expuestos | Sin pruebas ejecutadas | Pendiente |
| Despliegue | Compose local con web, API, migrador, PostgreSQL y Caddy | Sin motor Docker en la sesión de verificación | Configurado, no verificado de extremo a extremo |
| Publicación y CI | Repositorio público fan-directo identificado. Workflow manual para no consumir minutos sin ejecutar la acción | Primer corte publicado en main (e1cf0d2); ninguna corrida de Actions confirmada | Código público en desarrollo; sin v1.0.0 ni URL de aplicación |

## Bloqueos y continuación
- Vercel requiere autorización del propietario. El despliegue de prueba también requiere una base separada, sin datos personales, y verificar disponibilidad de la API. No se contrata alojamiento ni se usa información de otro proyecto.
- Siguiente trabajo: añadir almacenamiento privado y transcodificación, con autorización por activo; ampliar sandbox a suscripciones y reembolsos sin alterar cobros reales. Implementar luego perfil/creadores y publicación antes del sandbox.
- No se escriben datos en bases de producción. El seed E2E se limita a una base desechable cuyo nombre termina en `_test`; los valores son ficticios.

## Evidencia de esta entrega
- `pnpm lint` y `pnpm typecheck`: 4 paquetes correctos; `pnpm build`: web y API correctas.
- `pnpm test`: 11 pruebas correctas. `pnpm test:integration`: 1 prueba en PostgreSQL 17.12; después de reiniciar PostgreSQL se conservó el registro público y el premium permaneció oculto.
- `scripts/test-web.sh`: Chromium 158 / Playwright, 390×844 oscuro y 1280×800 claro; feed real de la base, exclusión premium, primer foco por teclado y ancho sin desbordamiento. No es una auditoría WCAG completa.
- `pnpm audit --audit-level high`: sin vulnerabilidades conocidas en la consulta final. Antes fallaba por `effect` transitivo de Prisma (GHSA-7589-6fvf-x4pw); fijado en 3.22.1 y se repitieron migración y pruebas. El resultado no certifica ausencia de vulnerabilidades.
- La descarga de Chromium de Playwright fue denegada en este entorno. Se ejecutó con Chromium alternativo verificado por integridad. No se ejecutaron Compose ni GitHub Actions.

- Sesiones: dos migraciones aplicadas y luego detectadas sin pendientes; 11 pruebas unitarias y 2 de integración correctas. El repositorio rechaza cuentas no verificadas o suspendidas, y revoca únicamente sesiones del titular. Se almacena el resumen del token, no el token.

- Verificación: tres migraciones y tres pruebas de integración correctas. El token almacenado es un resumen, expira en 15 minutos y solo una de dos confirmaciones concurrentes lo consume; emisión limitada por cuenta. No hay entrega de correo conectada a estas primitivas aún.

- Cuentas: 4 migraciones aplicadas, 11 pruebas unitarias y 4 de integración correctas. Chromium móvil real: registro → recepción SMTP en un buzón exclusivamente de prueba → confirmación y términos → login → recarga → logout. El modo de cuentas está apagado por defecto. No se enviaron correos externos ni se configuró producción.

- Recuperación: 5 migraciones aplicadas, 11 pruebas unitarias, 5 integraciones y prueba Chromium con SMTP local correctas. El cambio de contraseña consume el código y revoca todas las sesiones en una transacción. Un login con el hash anterior no puede crear una sesión después del cambio.

- Estudio: seis migraciones, 11 pruebas unitarias y 6 de integración. Chromium móvil verificó solicitud, rechazo de publicación sin aprobación, revisión autorizada por CLI, borrador oculto y publicación visible en el feed. La aprobación para publicar no representa verificación de identidad o edad.

- Sandbox PPV: 7 migraciones, 13 pruebas unitarias y 7 integraciones. Pruebas de concurrencia, inmutabilidad, rechazo de asiento descuadrado y acceso solo por compra. Chromium móvil verificó catálogo separado, publicación PPV propia, compra ficticia y desbloqueo después de recargar. Las rutas no se registran en producción.

- Vista para Vercel: Next y Fastify funcionan bajo el mismo origen con PostgreSQL real. Validé 3 escenarios del adaptador, dos ejecuciones idempotentes del aprovisionamiento, respuesta de portada y feed con dos publicaciones ficticias, readiness y ausencia de cuenta/pagos en la vista. También pasaron Chromium y los flujos de cuenta, estudio y sandbox al arrancar el API independiente. El despliegue remoto requiere una base PostgreSQL exclusiva conectada.

- Portada ilustrada: hero lila con ilustración original WebP (~34 kB), navegación al feed y tarjetas editoriales. Conserva la visibilidad pública y el aviso de demo sin habilitar cuentas/pagos. Build de Next, typecheck, lint y 16 pruebas unitarias correctos. Chromium 158 con API fixture local verificó cuatro anchos (320, 390, 768, 1440), claro y oscuro, carga de imagen, primer foco, salto a publicaciones y estados vacío/error/recuperación. No equivale a auditoría WCAG ni a una release de la plataforma.

- Descubrimiento navegable: Inicio muestra primero publicaciones y sustituye la mascota por un retrato UGC generado y rotulado como ficticio. `/explorar` busca publicaciones; `/explorar/:creador` muestra el archivo público. Búsqueda literal filtrada en PostgreSQL antes del límite, sin datos privados ni estado de cuenta. Pasaron 17 pruebas unitarias, integración en PostgreSQL 17.9, lint/typecheck/build y Chromium entre 320 y 1440 px, con búsqueda, sin resultados, navegación al creador y 404. La demo no incluye mensajes, seguimiento, suscripciones ni recomendaciones personalizadas; registro y cobros permanecen apagados.

- Registro y alta de creadores: entrada directa `/registro`, navegación de cuenta y estudio, bloqueo explícito contra cuentas en la bandera o base de la demo. 18 pruebas unitarias, 7 integraciones PostgreSQL y Chromium móvil: alta desde «Soy creador», correo SMTP de prueba, términos, contraseña, recuperación, sesión, solicitud, aprobación autorizada y publicación. No se ha habilitado el registro público: falta definir origen y remitente oficiales, conectar correo real, aislar la base comercial y verificar controles operativos. Los pasos están en `docs/REGISTRO-PRODUCCION.md`.

- Alcance simplificado: una membresía mensual del sitio, sin pagos a creadores. `/membresia`, plan mensual validado del lado servidor, pagador autenticado, persistencia del intento, redirección a PayPal Sandbox y consulta de estado ligada a la cuenta. El entorno publicado no activa cobros. Pasaron 20 pruebas unitarias, 8 de integración con PostgreSQL 17.9, ocho migraciones, lint/typecheck y build. No se probó contra una cuenta real de PayPal Sandbox; faltan credenciales/plan del propietario, conciliación y permisos derivados de cobros. Siguiente: ejecutar prueba del proveedor y conectar eventos autenticados; ver `docs/PAYPAL-MEMBRESIA.md`.

- Precio de prueba: 20,00 USD mensuales. El backend rechaza importe o moneda distintos en el plan asociado de PayPal Sandbox antes de abrir el pago. Verificado con el adaptador de prueba y 20 pruebas unitarias; no se configuró la cuenta PayPal del propietario ni se activaron cobros.

- Moderación web: la cuenta del personal abre `/moderacion`, revisa solicitudes sin ver correos y guarda aprobaciones o rechazos motivados en una bitácora. El creador puede corregir y reenviar; una pestaña del revisor con una versión anterior no puede decidir sobre la nueva. Chromium móvil/escritorio verificó rol, rechazo, corrección, aprobación y publicación; 21 pruebas unitarias, 8 integraciones en PostgreSQL, 10 migraciones, lint, typecheck y build pasaron. No se desplegó ni se habilitaron pagos. Siguiente: perfiles públicos editables y almacenamiento privado de multimedia con autorización por activo; sigue pendiente la moderación de publicaciones y verificación de identidad.

## 2026-12-12 — Identidad RealFans
- Repositorio canónico `medinacaj/realfans`, Vercel `realfans` (mismo ID de proyecto). En esta rama se actualizan marca de cabecera, pie y metadatos globales, README y arquitectura. Se mantienen identificadores internos `@creatorhub/*`, variables CREATORHUB_* y nombres de base para preservar compatibilidad.
- Vercel devuelve una compilación histórica READY de Fan Directo, sin Git source ni proyecto enlazado en el contexto de Git. El dominio plural exacto pertenece a otro equipo; no se puede reclamar. No se crea otro proyecto ni se desactiva protección.
- Pruebas de este cambio no ejecutadas; revisar PR y ejecutar CI/build antes de integrar. Pendiente conectar GitHub desde ajustes Git del proyecto existente, revisar referencias no cubiertas por búsqueda, retirar alias sobrantes y verificar despliegue con base aislada.

- Verificación posterior: PR #1 fusionado en `main` (merge SHA `d1106e191f67badc082a878b18703ca68a090f4b`). Vercel Preview `dpl_3fNp2guX4NkMCTFuCEZHVc1sLYfH` (https://realfans-qywmbub7b-medinacaj.vercel.app), SHA probado `b8db4d167429f2eb0e0684181b0c31fa005714a6`, READY. Build API/Next/TypeScript correcto, lockfile verificado; GET /, /explorar, /explorar/estudio_ficticio y /api/health/ready: 200. Marca y aviso de datos ficticios comprobados en HTML; noindex, registro y pagos desactivados. PR sin conflictos; revisión nominal y smoke suficientes para integrar solo este cambio. Sin corridas de GitHub Actions ni suites completas; no constituye release comercial. El despliegue explícito desde GitHub funciona, pero no la conexión automática (no aparece proyecto enlazado). Pendiente conectar Git desde ajustes Vercel, resolver dominio plural (ocupado por otro equipo), eliminar alias de selección y verificar producción antes de promover. No se modificaron datos ni protecciones.

## 2026-12-12 — FanHello
- Repositorio original renombrado a `medinacaj/fanhello`; mismo ID. Proyecto original Vercel renombrado a `fanhello`; dominio `fanhello.vercel.app` verificado y asignado. Cambios de cabecera, pie, título y documentación, preservando identificadores técnicos. Rama `fix/fanhello-brand`; pendiente build/preview y verificación de dominio servido, no habilitar pagos ni registro. Conexión Git automática y retirada de alias anteriores requieren comprobación.

- PR #2 fusionado sin conflictos (merge SHA `648e4dc4d68d9f7969e8b31d412fb2cde7d4f5a1`). Preview Vercel `dpl_Gu17UGPKkw9wEbNWCsFtLWis9YGh` READY, SHA probado `dc55445ec517bf0172b4dabd73c9c8acf59ae29a`. Build correcto; GET /, /explorar, /explorar/estudio_ficticio y /api/health/ready devolvieron HTTP 200; HTML FanHello, datos ficticios y noindex comprobados. Alias canónico `fanhello.vercel.app` reasignado al preview comprobado del mismo proyecto (anterior dpl_FmnLBDeks1FebmJJ5sys2PyYsVqX), verificado HTTP 200 con marca FanHello y aviso de prueba mediante acceso autorizado. No equivale a verificación anónima ni a release comercial; no se modificaron permisos, base ni cobros. GitHub Actions sin ejecuciones; suites integrales no ejecutadas. Mantener los nombres internos técnicos; pendiente conexión Git automática, limpieza de dominios alternativos y validación marcaria INAPI. Siguiente tarea de producto: perfiles editables y multimedia privada, conforme al progreso anterior.

## Perfiles públicos editables — rama feat/creator-profiles
- Implementación inicial: lectura de perfil público activo, visualización de nombre/biografía incluso sin publicaciones, edición de esos campos por el titular activo y verificado. El handle permanece fijo; no hay subida de archivos ni nuevos permisos. Sin migraciones nuevas; usa campos existentes.
- Se agregan pruebas API y de integración PostgreSQL, pendientes de ejecución. No desplegado ni fusionado. Siguiente: comprobar CI y luego almacenamiento privado con autorización por activo.
