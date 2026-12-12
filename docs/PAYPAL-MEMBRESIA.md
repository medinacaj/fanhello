# Membresía mensual del sitio con PayPal

El beneficiario es el titular del sitio. No hay cobros por creador, comisiones de marketplace ni retiros. Solo está habilitada la conexión al entorno de pruebas de PayPal, no a producción.

## Prueba con cuenta del propietario

1. En PayPal Developer, usar una aplicación y una cuenta Business **Sandbox**, crear un producto y activar un plan mensual fijo con un solo ciclo regular indefinido, sin prueba ni costo de alta. Para la prueba, crear el plan de 20,00 USD al mes. El servidor comprueba el importe y la moneda contra `PAYPAL_EXPECTED_AMOUNT` y `PAYPAL_EXPECTED_CURRENCY` al mostrar, iniciar o reanudar el pago. No acepta precios del navegador.
2. Aplicar la migración `202612120008_paypal_membership` en la base aislada de pruebas. Habilitar el registro con correo en esa instancia; no emplear la base de la demo.
3. En el API de desarrollo, configurar `PAYPAL_MEMBERSHIP_MODE=sandbox`, `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET` y `PAYPAL_PLAN_ID` en el gestor de secretos o entorno local privado. Usar un origen de retorno permitido por PayPal. No guardar credenciales en Git, frontend o tickets.
4. Crear una cuenta de CreatorHub, confirmar su correo e iniciar sesión. En `/membresia`, revisar precio y pulsar «Continuar a PayPal Sandbox». Autorizar con una cuenta compradora de pruebas y regresar a CreatorHub. Verificar en PayPal y en CreatorHub. Repetir con dos usuarios, expiración y cancelación.

El backend consulta el estado en PayPal usando el identificador ligado a la sesión, no el que llegue en el retorno del navegador. Un intento por usuario aplica una clave estable de idempotencia para reintentos; un intento no recuperado tras tres horas requiere revisión manual. Un estado ACTIVE **no acredita un cargo ni concede contenido**. Los estados terminales no generan automáticamente otra suscripción.

## Lo que falta para producción

- Ejecutar una suscripción real en el entorno Sandbox de PayPal con credenciales y plan del propietario; las pruebas de contrato locales usan respuestas ficticias claramente aisladas.
- Validar notificaciones con firma, registrar de manera idempotente cobros y renovaciones, reembolsos/contracargos, y derivar los accesos de los períodos efectivamente cobrados. Añadir cancelación y recuperación de intentos con conciliación.
- Verificar que el modelo, el contenido y la jurisdicción se ajustan a las reglas vigentes de PayPal y que la cuenta Business permite suscripciones. PayPal no permite usar su servicio para suscripciones a contenido digital sexualmente explícito; no usarlo si ese es el producto.
- Autorizar precio, moneda, términos, privacidad, política de cancelaciones y remitente de correo. Preparar la base comercial y ejecutar la lista de `REGISTRO-PRODUCCION.md`.
