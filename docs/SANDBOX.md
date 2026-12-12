# Monetización simulada
El adaptador actual es exclusivamente local. No llama a redes de pagos, no
recibe tarjetas, no desembolsa y el endpoint no se registra en producción.
No debe reutilizarse para representar saldos reales.

La compra, el recibo y el asiento se escriben en una transacción PostgreSQL.
El bloqueo por publicación y la restricción comprador/publicación previenen
la duplicación. CLP y USD se computan en unidades menores con bigint. El asiento
debita la cuenta de compensación de prueba y acredita el neto del creador y
la comisión de prueba. Una restricción diferida exige que el asiento quede
balanceado al terminar la transacción; líneas y cifras ya asentadas no se editan.
El contenido no se incorpora al feed y solo se desbloquea para su comprador.

No hay todavía pasarela real, suscripciones, propinas, reembolsos, disputas,
retiros ni conciliación externa. La activación comercial requiere proveedor
contractualmente autorizado, verificación pertinente y validación contable.
