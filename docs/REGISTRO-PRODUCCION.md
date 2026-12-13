# Registro comercial de FanHello

El visitante entra por `/registro` y elige usuario/fan o creador (`/registro?tipo=creador`); la intención de creador se transmite en la solicitud y el enlace de correo, y se conserva en el acceso posterior. No concede roles ni evita la aprobación del perfil. tras confirmar el correo, aceptar los términos y elegir contraseña usa `/ingresar`. La misma cuenta permite hacer la solicitud en `/creador`. La revisión autoriza publicación; no certifica identidad, edad ni consentimiento. El código de correo caduca y no llega en la URL al servidor. La demo no acepta cuentas, incluso si se activa su variable por error. Una base marcada como demo tampoco admite cuentas.

## Conectar una instancia real

1. Crear una base PostgreSQL exclusiva para la instancia comercial. Aplicar las migraciones y activar copias, restauración y alertas. No usar la base de la demo ni ejecutar su bootstrap.
2. Asociar el dominio oficial con HTTPS y configurar un remitente transaccional de ese dominio o subdominio en un proveedor autorizado. Validar SPF/DKIM y probar la recepción de confirmación y recuperación en buzones controlados antes de abrir el registro.
3. Publicar términos y privacidad revisados para la jurisdicción y el tipo de contenido. Configurar las variables del API `AUTH_ENABLE=true`, `AUTH_ORIGIN` (origen exacto), `AUTH_TERMS_VERSION`, `AUTH_TERMS_URL`, `AUTH_SMTP_URL` (secreto), `AUTH_MAIL_FROM`. En web, `CREATORHUB_SHOW_ACCOUNTS=true`. No configurar `CREATORHUB_PUBLIC_PREVIEW=true` ni `CREATORHUB_PREVIEW_BOOTSTRAP`.
4. Implantar protección de abuso compartida y alertas antes de exponer el registro en infraestructura distribuida. Los límites actuales de ruta son por instancia; en API embebida deben complementarse con controles del perímetro. Limitar el tráfico y verificar revocación y recuperación. El despliegue de prueba no es prueba de entrega de correo real.
5. Nombrar y autenticar al revisor. La cola de revisión se opera en `/moderacion` con rol autorizado y bitácora. La CLI también existe para operaciones de personal. No habilitar contenido regulado ni cobros hasta completar identidad/edad, consentimiento, moderación, privacidad y las aprobaciones de proveedor correspondientes. Mantener `DEVELOPMENT_PAYMENT_MODE=disabled`.

Rollback: cerrar el acceso al registro en el perímetro y desactivar los enlaces del frontend. Si es necesario apagar las rutas de cuenta completas, usar `AUTH_ENABLE=false`: también desactiva inicio de sesión y estudio; no borra los registros.
