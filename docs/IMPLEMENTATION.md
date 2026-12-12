# Plan incremental de implementación

1. Referencias, licencia y límites de confianza; decisión y matriz.
2. Monorepo, versiones fijadas, API de salud y web; DB con migración reproducible y prueba de persistencia.
3. Cuentas, cookies, revocación, verificación, recuperación y permisos por objeto.
4. Perfiles, onboarding, verificación y administración auditada.
5. Publicaciones y objetos privados; habilitar formatos individualmente solo después de probar su flujo.
6. Sandbox de pagos, transacciones, idempotencia, acceso y libro de doble partida.
7. Mensajes, permisos por conversación, eventos y notificaciones.
8. HLS/OBS y descubrimiento, sin publicación de manifiestos privados.
9. Paneles y analítica de datos reales.
10. Moderación, apelaciones, auditoría y controles de administración.
11. Accesibilidad, seguridad defensiva, recuperación y E2E.
12. Documentación, revisión de historial y publicación verificadas. Solo etiquetar v1.0.0 con criterios completos.

Cada fase conserva evidencia en PROGRESS.md. Las reglas se prueban con casos positivos y negativos; antes de habilitar cada ruta, se prueba por API y navegador cuando corresponda.
