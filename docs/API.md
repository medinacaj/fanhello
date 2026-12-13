# Contrato HTTP actual

El proxy sirve el frontend en / y Fastify en /api/*, mismo origen. GET /api/openapi.json devuelve el documento OpenAPI.

| Ruta | Resultado |
|---|---|
| GET /api/health/live | 200 si el proceso responde |
| GET /api/health/ready | 200 si la base y el esquema inicial están disponibles, 503 si no |
| GET /api/feed?limit=20 | Publicaciones públicas de creadores activos (1–50, por defecto 20); 400 con límite inválido, 503 si la consulta no puede completarse |

El feed no devuelve correos, hashes, activos, borradores, programados, posts premium ni registros de creadores suspendidos. Admite `q` (hasta 80 caracteres, coincidencia literal sin distinguir mayúsculas en título, texto o usuario) y `creator` (usuario exacto, 3–32 caracteres a-z, 0–9 o guion bajo). Ambos filtros se aplican antes del límite y siempre dentro de la visibilidad pública.

La página `/explorar` permite buscar con un formulario GET. `GET /api/creators/:handle` devuelve exclusivamente usuario, nombre público y biografía de un creador activo cuyo titular no está suspendido; devuelve 404 si no existe o si los perfiles están ocultos por la presentación restringida. `/explorar/:creador` también muestra perfiles activos sin publicaciones. El catálogo editorial virtual se mantiene separado en `/creadores`.

## Cuentas opcionales
Cuando la integración de cuentas está habilitada, `GET /api/auth/config` publica la
versión y enlace de los términos; `POST /api/auth/register` solicita el correo de
verificación; `POST /api/auth/verify` consume el token y fija contraseña y términos.
`POST /api/auth/login` establece una cookie HttpOnly; `GET /api/auth/session`
devuelve la cuenta propia; `POST /api/auth/logout` revoca la sesión actual.
La autenticación y los límites son de una instancia; para varios nodos se requiere
un limitador compartido y una política operativa de reintento de correo.

`POST /api/auth/forgot` inicia la recuperación con una respuesta genérica;
`POST /api/auth/reset` consume un enlace válido, cambia la contraseña y revoca
las sesiones existentes. Ambos rechazan orígenes ajenos y limitan los intentos.

## Estudio
`GET /api/auth/studio` devuelve perfil y publicaciones propios.
`POST /api/auth/studio/profile` solicita un perfil; `POST /api/auth/studio/posts`
guarda un borrador público de texto; `POST /api/auth/studio/posts/:id/publish` lo
publica si la cuenta es titular y el perfil está activo. Un perfil rechazado puede corregirse y volver a enviar su solicitud sin hacerse visible.

`POST /api/auth/studio/profile/edit` modifica exclusivamente nombre público y biografía del titular activo y verificado; exige sesión y origen permitido, conserva el handle y no cambia roles ni aprobación.

## Revisión de creadores
`GET /api/auth/moderation/creators` muestra hasta 50 perfiles pendientes sin correos ni datos de cuenta. `POST /api/auth/moderation/creators/:id/review` recibe `decision` (`ACTIVE` o `REJECTED`), `reason` (obligatorio para rechazar) y la `version` de la solicitud obtenida de la cola. Ambas rutas requieren una sesión verificada y rol de moderación, administración o superadministración. El servidor impide la autorrevisión y responde 409 ante una solicitud modificada o ya resuelta. Cada revisión exitosa escribe una entrada en la bitácora. La interfaz es `/moderacion`; también se conserva la CLI para operaciones de personal.

## Sandbox PPV
Disponible solamente en development/test con activación explícita.
`POST /api/auth/studio/paid-posts` guarda un borrador PPV con moneda e importe
en unidades mínimas. Tras publicarlo, `GET /api/auth/sandbox/posts` lista precio
y título sin cuerpo. `POST /api/auth/sandbox/posts/:id/buy` usa el precio del
servidor, y los reintentos devuelven la misma compra. `GET /api/auth/sandbox/posts/:id/content`
solo responde con el texto si la cuenta activa compró esa publicación.
