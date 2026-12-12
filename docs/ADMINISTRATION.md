# Administración del estudio

La aprobación permite publicar texto; no certifica identidad, edad ni consentimiento.
No se expone administración remota todavía. Los comandos son para un operador con acceso autorizado a PostgreSQL. Usa una cuenta de personal existente, verificada y distinta de la del creador. Concede el rol en la base correcta mediante una sesión administrativa usando parámetros, no concatenando valores:

```sql
INSERT INTO user_roles (user_id, role)
SELECT id, 'MODERATOR'::staff_role FROM users
WHERE email = $1 AND email_verified_at IS NOT NULL AND suspended_at IS NULL
ON CONFLICT DO NOTHING;
```

Con `DATABASE_URL` configurada para esa instancia:

```sh
pnpm --filter @creatorhub/api studio:review reviewer@example.test CREATOR_UUID ACTIVE
```

Sustituye la dirección ficticia y el UUID. Usa `SUSPENDED` para retirar temporalmente acceso de publicación y excluir las publicaciones públicas de ese perfil. No se permite la autorrevisión, ni cambiar dos veces al mismo estado; cada cambio aceptado queda registrado.
