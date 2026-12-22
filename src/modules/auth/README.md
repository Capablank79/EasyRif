# auth

Registro, inicio y cierre de sesión, y recuperación de contraseña con Better Auth sobre PostgreSQL (`src/platform/auth`).

- `validation.ts`: validación pura de formularios.
- `actions.ts`: Server Actions (mensajes genéricos que no revelan si un correo existe).
- `session.ts`: guardias de servidor (`requireUser`, `requireOrganizationContext`).
- `auth-form.tsx`: formularios de registro/login accesibles y responsive.
- `password-reset-forms.tsx`: formularios de `/recuperar-contrasena` y `/restablecer-contrasena`.

Recuperación de contraseña: Better Auth genera un token de un solo uso (tabla `auth_verifications`, 30 min) y
`src/platform/auth` arma el enlace a `/restablecer-contrasena?token=...`. El envío usa `src/platform/mail`
(`sendMail`): con `SMTP_HOST` configurado envía por SMTP; sin configurar, registra el enlace en la consola del
servidor (modo demostración). Auditoría: `auth.password_reset_requested` y `auth.password_reset_completed`.

Pendiente: verificación de correo (requiere decidir el proveedor).
