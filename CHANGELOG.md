# Cambios
## Sin publicar
- «CreatorHub»: arquitectura y revisión de referencias.
- API de salud, esquema inicial PostgreSQL y lectura de publicaciones públicas.
- Persistencia de sesiones y revocación por titular, sin exponer rutas de login todavía.
- Tokens de verificación con caducidad y consumo atómico; no expuestos al público.
- Registro con comprobación de correo, ingreso, cierre y aceptación versionada; deshabilitados por defecto.
- Recuperación de contraseña con correo, token de un solo uso y revocación de sesiones.
- Estudio: revisión por roles, bitácora y publicación de borradores públicos de texto.
- PPV de texto en sandbox, compra idempotente y contabilidad de doble partida de prueba.
- Adaptador de despliegue Vercel con API bajo el mismo origen y aprovisionamiento de vista de prueba aislada.
