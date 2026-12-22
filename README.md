# EasyRif

Plataforma para crear y administrar rifas, con un mÃ³dulo especializado para colegios. **Estado: Fase 3 / BUILD-010 (demostraciÃ³n funcional end-to-end).** No hay pagos reales ni sorteos oficiales con validez legal.

## Requisitos

- Node.js 20.19+ (probado con 24)
- npm

## InstalaciÃ³n y ejecuciÃ³n

```bash
npm install
cp .env.example .env.local   # DATABASE_URL, solo para trabajo con base de datos
npm run dev                  # http://localhost:3000
```

## Scripts

| Script | DescripciÃ³n |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` / `npm start` | CompilaciÃ³n y ejecuciÃ³n de producciÃ³n |
| `npm run lint` | ESLint |
| `npm run typecheck` | VerificaciÃ³n de tipos (`tsc --noEmit`) |
| `npm test` | Tests (Vitest) |
| `npm run check` | lint + typecheck + test |

## Rutas

- `/` pÃ¡gina inicial (en desarrollo)
- `/estado` estado del proyecto y quÃ© aÃºn no funciona
- `/registro`, `/iniciar-sesion` autenticaciÃ³n (Better Auth, usuarios y sesiones en PostgreSQL)
- `/panel` dashboard privado del organizador (requiere sesiÃ³n; `src/proxy.ts` filtra y el servidor valida)
- `/panel/rifas`, `/panel/rifas/nueva`, `/panel/rifas/[id]` administraciÃ³n de rifas (borrador, premios, numeraciÃ³n, publicaciÃ³n)
- `/r/[slug]` ficha pÃºblica informativa de una rifa publicada (sin compras)
- `/panel/rifas/[id]/talonarios`, `/panel/rifas/[id]/responsables` talonarios, avance y responsables (BUILD-008)
- `/panel/rifas/[id]/ventas`, `/panel/rifas/[id]/ventas/[orderId]` centro de ventas y detalle de operaciÃ³n (BUILD-010)
- `/panel/rifas/[id]/sorteos` simulaciÃ³n de sorteos (BUILD-009, sin validez)
- `/verificar/[codigo]` verificaciÃ³n pÃºblica de solo lectura para comprobantes QR (BUILD-007)
- `/v/[token]` portal del responsable de venta (enlace opaco, `noindex`)
- `/recuperar-contrasena`, `/restablecer-contrasena` recuperaciÃ³n de contraseÃ±a por correo
- `/api/auth/*` endpoints de Better Auth

## Estructura

```
src/
  app/          rutas (App Router), layout, estilos y tokens de diseÃ±o
  components/   ui/ (Button, Badge, Card, Container) y layout/ (header, footer)
  lib/          utilidades (cn, lectura de entorno)
  modules/      mÃ³dulos de dominio: auth, campaigns, drawings, numbered-products,
                orders, organizations, raffles, receipts, reservations,
                schools, storage (+ registry.ts)
tests/          tests unitarios
```

Es una Ãºnica aplicaciÃ³n modular. El nÃºcleo no depende de `schools`; este lo extiende.

## DiseÃ±o

Tokens en [src/app/globals.css](src/app/globals.css): azul profundo (`navy`), verde lima (`lime`), azul claro (`sky`) y blanco. El texto sobre verde lima usa azul oscuro para mantener el contraste. Mobile-first, con enlace de salto al contenido, foco visible y soporte de `prefers-reduced-motion`.

## Variables de entorno

Ver [.env.example](.env.example): `DATABASE_URL` (rol `easyrif_app`), `DATABASE_URL_MIGRATOR` (rol `easyrif_migrator`), `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `SELLER_TOKEN_SECRET` y `RECEIPT_VERIFICATION_SECRET` (con respaldo a `BETTER_AUTH_SECRET` en desarrollo/test). Solo servidor, nunca `NEXT_PUBLIC_*`. `.env.local` no se versiona; guÃ¡rdelo en UTF-8 **sin BOM**. Correo de recuperaciÃ³n de contraseÃ±a: `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` (opcionales; sin `SMTP_HOST` el enlace se registra en la consola del servidor).

## Base de datos (PostgreSQL 18 + Drizzle)

DecisiÃ³n: PostgreSQL independiente, sin plataformas BaaS. Modelo y seguridad: [docs/modelo-de-datos.md](docs/modelo-de-datos.md).
Desarrollo: PostgreSQL 18.6 en `localhost:5433`, base `easyrif_dev`, roles separados de migraciÃ³n y aplicaciÃ³n.

```bash
# 1) Una vez, con un superusuario local (pide las contraseÃ±as por psql, no se guardan):
psql -h localhost -p 5433 -U postgres -v migrator_pw=... -v app_pw=... -f scripts/db/01-crear-roles-y-base.sql
# 2) Copiar .env.example a .env.local y completar credenciales
npm run db:migrate     # aplica drizzle/*.sql con el rol migrador
npm run db:permisos    # permisos mÃ­nimos del rol de aplicaciÃ³n (scripts/db/02-permisos-app.sql)
npm run db:generate    # tras cambiar el esquema en src/platform/db/schema
```

`docker-compose.yml` (PostgreSQL 18) es una alternativa si dispone de Docker.

### VerificaciÃ³n real (PostgreSQL 18.6)

- Migraciones `0000`â€“`0016` aplicadas sobre `easyrif_dev` y verificadas con `REQUIRE_PG_TESTS=1 npm run check:ci`.
- `tests/pg/real-postgres.test.ts` (9 tests): versiÃ³n, triggers/FKs, atributos de roles, el rol de aplicaciÃ³n no puede ALTER/TRUNCATE/DDL ni modificar `audit_events`, unicidad y FKs compuestas, atomicidad, 10 pedidos simultÃ¡neos sobre un nÃºmero con un Ãºnico ganador, inmutabilidad y Ãºltimo propietario.
- `tests/pg/auth.test.ts` (6 tests): registro con hash Argon2id, organizaciÃ³n y propietario creados, duplicados, login/logout con sesiÃ³n en PostgreSQL, aislamiento entre organizaciones, aprovisionamiento idempotente, recuperaciÃ³n de contraseÃ±a (token de un solo uso, expiraciÃ³n, auditorÃ­a).
- Ambos se omiten sin `.env.local`; entonces no cuentan como verificaciÃ³n. Limpieza de residuos: `node --env-file=.env.local scripts/db/limpiar-datos-prueba.mjs`.
- `tests/db/*` usa PGlite (sin servidor).

## AutenticaciÃ³n

Better Auth + adaptador Drizzle, tablas `auth_*` en PostgreSQL. ContraseÃ±as con Argon2id (`@node-rs/argon2`), mÃ­nimo 12 caracteres. Cookie de sesiÃ³n HttpOnly, SameSite=Lax, Secure en producciÃ³n, 7 dÃ­as. Registro y login devuelven mensajes genÃ©ricos (no revelan si un correo existe). El registro crea la organizaciÃ³n individual y la membresÃ­a de propietario (en una transacciÃ³n; si faltara, el panel la reaprovisiona de forma idempotente). La organizaciÃ³n activa se elige solo entre las membresÃ­as activas del usuario; un `org` enviado por el cliente se valida y nunca se confÃ­a.

**RecuperaciÃ³n de contraseÃ±a:** `/recuperar-contrasena` envÃ­a un correo (Better Auth, tabla `auth_verifications`) con un enlace de un solo uso a `/restablecer-contrasena?token=...`, vÃ¡lido 30 minutos. La respuesta es siempre genÃ©rica (no revela si el correo existe) y el envÃ­o usa `src/platform/mail`: con `SMTP_HOST` configurado envÃ­a por SMTP (`nodemailer`); sin configurar (por defecto), registra el enlace en la consola del servidor en modo demostraciÃ³n. AuditorÃ­a `auth.password_reset_requested` y `auth.password_reset_completed`.

**LÃ­mites conocidos:** no hay verificaciÃ³n de correo (sin proveedor configurado por defecto). RLS sigue desactivada: el aislamiento lo aplica el servidor (`modules/organizations`) y las FKs compuestas; decidir antes de producciÃ³n. LÃ­mite de intentos (rate limit) en memoria: insuficiente para despliegues con varias instancias. El origen de las peticiones se valida contra `BETTER_AUTH_URL` (en desarrollo debe coincidir con el puerto usado).

## Rifas (BUILD-005)

CÃ³digo en `src/modules/raffles/` (`validation.ts` puro, `service.ts` con las reglas, `actions.ts` server actions, `forms.tsx` UI cliente).

- Ciclo: `draft` â†’ `published` (solo informativa; no habilita compras). Crear/editar/premios/numeraciÃ³n requieren `raffle:edit_draft` (editor, admin, propietario); publicar requiere `raffle:publish` (admin, propietario); **eliminar** requiere `raffle:delete` y **cancelar** requiere `raffle:cancel` (ambos admin, propietario).
- AutorizaciÃ³n por la organizaciÃ³n **dueÃ±a de la rifa** (nunca por el `org` del cliente); una rifa ajena responde como inexistente. Las mutaciones bloquean la fila (`FOR UPDATE`) y todas las consultas filtran por rifa y organizaciÃ³n.
- NÃºmeros: `INSERT â€¦ SELECT generate_series â€¦ ON CONFLICT DO NOTHING` en una transacciÃ³n; idempotente y seguro ante concurrencia. Ancho = dÃ­gitos de la cantidad (`001`â€¦`120`).
- Precio en unidad menor (entero, sin flotantes); CLP sin decimales, USD/EUR/ARS/PEN/COP/MXN con 2. Para publicar el precio debe ser > 0.
- Slug generado desde el tÃ­tulo (sufijo aleatorio si colisiona); inmutable tras crear.
- MigraciÃ³n `0004`: trigger `raffles_guard_publication` (tras publicar son inmutables slug, cantidad, precio y moneda; no vuelve a borrador; publicar exige premios y todos los nÃºmeros).
- **Eliminar (CRUD completo):** se permite en cualquier estado (borrador, publicada, canceladaâ€¦) siempre que **nunca haya tenido pedidos ni reservas** (ni de demostraciÃ³n); si los tiene, hay que cancelar en su lugar. En cascada se eliminan premios, nÃºmeros, talonarios e imÃ¡genes asociadas; se bloquea con un mensaje claro si tiene vendedores/responsables asignados (hay que revocarlos primero). La interfaz pide escribir el nombre exacto de la rifa para confirmar (zona de peligro en el detalle). AuditorÃ­a `raffle.deleted`.
- **Cancelar (migraciÃ³n `0014`, estado `cancelled`):** para una rifa `published` con pedidos/reservas que ya no se va a completar (p. ej. pasÃ³ la fecha del sorteo). Dejar de aceptar reservas (la ficha pÃºblica solo muestra rifas `published`) sin borrar nada: pedidos, participantes y nÃºmeros quedan intactos en el panel (`/panel/rifas/<id>/ventas`) para que el organizador gestione los reembolsos. Es irreversible hacia adelante (no existe "reactivar"). AuditorÃ­a `raffle.cancelled`.
- Cantidad mÃ¡xima de nÃºmeros: `RAFFLE_MAX_NUMBERS` (por defecto 10000, tope 100000).
- La fecha estimada del sorteo se guarda en `ends_at` (solo informativa).
- **No implementado:** pagos, ventas reales, sorteos, PDF, colegios.

## Reservas de demostraciÃ³n e imÃ¡genes (BUILD-006)

CÃ³digo en `src/modules/reservations/` y `src/modules/storage/`. Migraciones `0005` y `0006`.

- Ficha pÃºblica `/r/[slug]` con selector de nÃºmeros; reservar crea un **pedido demo** (`orders.is_demo`, `pending`) con `expires_at`. Los nÃºmeros pasan a `reserved` (nunca `sold`); un check en BD impide confirmar un pedido demo. No hay pagos ni compras reales.
- Atomicidad: transacciÃ³n con `FOR SHARE` sobre la rifa y `FOR UPDATE` de los nÃºmeros en orden. Idempotencia por clave hasheada (`request_key_hash`). Caducidad perezosa (`RESERVATION_TTL_MINUTES`, 10 por defecto); una reserva vencida cuenta como disponible. MÃ¡ximo por reserva: `RESERVATION_MAX_SELECTION` (10).
- Acceso a la reserva por token HMAC no adivinable (solo se guarda su hash); `/r/[slug]/reserva/[token]` permite liberarla.
- ImÃ¡genes de rifa y premios: solo en borrador; JPG/PNG/WebP â‰¤ 3 MB, validadas por firma, re-codificadas a WebP (sin EXIF) con sharp. Servidas por `/api/imagenes/[key]` (pÃºblicas si la rifa estÃ¡ publicada; borradores solo para miembros).
- **Limitaciones:** el almacenamiento local (`STORAGE_LOCAL_DIR`, `.storage/`) no sirve en hosting serverless; hace falta un proveedor de objetos. El rate limit es en memoria por instancia. Reservar en una rifa real retiene nÃºmeros hasta liberar o caducar.

## Comprobante PDF con QR (BUILD-007)

Solo modo demostraciÃ³n: no hay pagos ni ventas reales.

- En la pÃ¡gina de reserva, Â«Descargar comprobante de demostraciÃ³nÂ» â†’ `GET /api/comprobante/<token>` genera **un PDF por pedido** (A4, estilo entrada de cine, identidad EasyRif) con todos los nÃºmeros de la reserva y **un Ãºnico QR**. MÃ¡s de ~56 nÃºmeros continÃºan en pÃ¡ginas siguientes (mÃ¡x. 200). Cada pÃ¡gina lleva la leyenda Â«DEMOSTRACIÃ“N â€” SIN VALIDEZ DE COMPRA NI PARTICIPACIÃ“NÂ» y marca de agua.
- El QR abre `/verificar/<cÃ³digo>`, una pÃ¡gina pÃºblica de solo lectura con el estado (activa, vencida, liberada, no verificable), la referencia y los nÃºmeros. No muestra contacto del comprador, ids internos ni el token de la reserva; estÃ¡ marcada `noindex`.
- Seguridad: el cÃ³digo de verificaciÃ³n es un HMAC derivado del id del pedido (solo se guarda su SHA-256), separado del token de acceso; no permite liberar ni consultar la reserva. Rutas con rate limit (en memoria, por instancia), respuestas 404 genÃ©ricas, `Cache-Control: private, no-store`. La URL del QR sale de `NEXT_PUBLIC_APP_URL` (o `BETTER_AUTH_URL`), nunca del Host de la peticiÃ³n. Un trigger en PostgreSQL impide marcar como `sold` nÃºmeros de pedidos demo.
- PolÃ­tica: el PDF se regenera en cada descarga con datos persistidos y es idÃ©ntico byte a byte (fecha de emisiÃ³n fijada en la primera emisiÃ³n). No se actualiza solo; el estado vigente se consulta por el QR.
- LibrerÃ­as: `pdfkit` (PDF, mantenida, local) y `qrcode` (QR). En pruebas: `pdfjs-dist`, `@napi-rs/canvas` y `jsqr` para renderizar el PDF y decodificar el QR. RevisiÃ³n visual: `VISUAL_OUT=<carpeta> npx vitest run tests/visual-pdf.test.ts` genera PNG.
- V0.7.1: tipografÃ­a Noto Sans / Noto Sans Mono (SIL OFL 1.1, paquetes `@expo-google-fonts`, leÃ­das de `node_modules`, no copiadas al repositorio); acentos, Ã± y alfabetos latinos extendidos se representan correctamente. Etiqueta de fecha segÃºn estado: Â«VÃ¡lida hastaÂ» (activa), Â«VenciÃ³ elÂ» (vencida), Â«Fecha lÃ­mite originalÂ» (liberada), en formato `27 oct 2026, 13:10 UTC`. `NEXT_PUBLIC_APP_URL` se valida: en producciÃ³n es obligatoria, https y con host pÃºblico (se rechaza localhost/IP local; la ruta responde 503). Descargar varias veces el PDF no crea pedidos, nÃºmeros, participaciones ni cambia QR o estado (cubierto por tests contra PostgreSQL).
- Limitaciones: aparece el nombre de la organizaciÃ³n en el PDF; emoji y CJK no estÃ¡n en la fuente y se muestran como `?`.

## Talonarios foliados y colaborativos (BUILD-008)

Solo modo demostraciÃ³n: sin pagos, ventas ni sorteos.

- Al crear una rifa se elige numeraciÃ³n individual o **talonarios foliados** (p. ej. 10 Ã— 20 = 200 participaciones Ãºnicas `T-0007 / N-14`). Las rifas individuales (MIGUELITO, martin) no cambian.
- Talonarios exigen **fecha de cierre de ventas** y **fecha de sorteo** posterior (zona `APP_TIMEZONE`, por defecto `America/Santiago`). Tras el cierre no se aceptan reservas; el organizador puede extenderlo (auditado).
- **Responsables**: se asignan uno o varios folios, se pueden reasignar (historial conservado) y cada uno tiene un enlace propio `/v/<token>`. Rotar `BETTER_AUTH_SECRET` invalida esos enlaces. La ficha general `/r/<slug>` muestra todos los talonarios.
- Cada nÃºmero reservado lleva su propio participante (nombre y correo obligatorios) y el comprador confirma su autorizaciÃ³n. Los datos solo aparecen en el PDF privado y el panel; nunca en el QR ni en la verificaciÃ³n pÃºblica.
- Panel de avance en `/panel/rifas/<id>/responsables`. Detalle tÃ©cnico: `docs/modelo-de-datos.md`.

## Sorteos â€” solo simulaciÃ³n (BUILD-009)

Ruta privada `/panel/rifas/<id>/sorteos`. **Todo resultado es una simulaciÃ³n sin validez**; el sorteo oficial estÃ¡ bloqueado siempre (backend e interfaz) y no existe acciÃ³n para ejecutarlo.

- Dos etapas por premio: se sortea el folio con peso igual a sus participaciones elegibles restantes y luego el nÃºmero uniformemente dentro del folio; cada participaciÃ³n tiene asÃ­ probabilidad 1/N. Una extracciÃ³n independiente por premio; solo la participaciÃ³n ganadora se excluye (el talonario y la persona siguen participando).
- Aleatoriedad con `crypto.randomInt`. Cada ejecuciÃ³n guarda instantÃ¡nea, parÃ¡metros, pesos y digests SHA-256 (detectan alteraciones; no prueban aleatoriedad). Tablas `simulation_runs` y `simulation_draws` (inmutables, migraciÃ³n 0010), separadas de `drawings` y `winners`.
- Fuentes: configuraciÃ³n de la rifa (solo rifas por talonarios; no lee ventas, reservas ni compradores) o datos sintÃ©ticos (hasta 100.000 participaciones). Idempotente por clave; mÃ¡ximo 200 ejecuciones por rifa.
- Permisos: leer (`draws:read`, editor o superior), simular (`draws:simulate`, administrador o propietario). AuditorÃ­a `draw.simulated` y `draw.official_blocked`, sin datos personales.

## AÃºn pendiente

- Sorteo oficial, ventas reales y colegios (BUILD-010 en adelante).
- VerificaciÃ³n de correo, gestiÃ³n de miembros e invitaciones.
## Centro de ventas, importaciÃ³n Excel y Fase 3 (BUILD-010)

- **Centro de ventas (`/panel/rifas/[id]/ventas` y `/ventas/[orderId]`):** mÃ©tricas separadas entre operaciones DEMO y reales, filtros por folio/nÃºmero/responsable/estado/fechas, trazabilidad de auditorÃ­a y reemisiÃ³n de comprobante PDF.
- **ImportaciÃ³n Excel de responsables (migraciÃ³n `0011`):** carga `.xlsx` con vista previa, validaciÃ³n de formato (`email`, `phone`), detecciÃ³n de conflictos y asignaciÃ³n de folios.
- **SimulaciÃ³n de compra/pago DEMO (migraciÃ³n `0012`):** estado `simulated_sold` en `raffle_numbers` para practicar el flujo completo sin afectar ventas reales.
- **Fechas obligatorias en todas las modalidades (migraciones `0013` y `0015`):** `sales_closes_at` y `draw_at` requeridos al publicar tanto rifas individuales como de talonarios.
- **Integridad y UX (migraciÃ³n `0016` y Fase 3):** FKs e Ã­ndices adicionales en BD, trigger `BEFORE UPDATE` en `order_items`, subnavegaciÃ³n contextual accesible en `/panel/rifas/[id]/*` y diÃ¡logos modales accesibles (`role="dialog"`) en confirmaciones crÃ­ticas.

## AÃºn pendiente

- Sorteo oficial, ventas reales con pagos y mÃ³dulo de colegios (fase futura).
- VerificaciÃ³n de correo, gestiÃ³n avanzada de miembros e invitaciones y Row-Level Security (RLS) en PostgreSQL.
- Almacenamiento de objetos y rate limit distribuido para despliegues serverless o multi-instancia.