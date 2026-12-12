# Contrato HTTP actual

El proxy sirve el frontend en / y Fastify en /api/*, mismo origen. GET /api/openapi.json devuelve el documento OpenAPI.

| Ruta | Resultado |
|---|---|
| GET /api/health/live | 200 si el proceso responde |
| GET /api/health/ready | 200 si la base y el esquema inicial están disponibles, 503 si no |
| GET /api/feed?limit=20 | Publicaciones públicas de creadores activos (1–50, por defecto 20); 400 con límite inválido, 503 si la consulta no puede completarse |

El feed no devuelve correos, hashes, activos, borradores, programados, posts premium ni registros de creadores suspendidos. No hay API de escritura ni pago desplegable en este corte.
