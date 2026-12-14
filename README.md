# Cartas de Navidad

Un árbol de Navidad familiar para el juego del Amigo Secreto. Cada integrante cuelga una carta cerrada con lo que le gustaría recibir, y toda la familia puede abrirlas.

**Sitio:** https://cartas-de-navidad.pages.dev

> **Importante:** la aplicación no tiene cuentas ni contraseñas. Cualquier persona con el enlace puede leer, escribir, **modificar y eliminar cualquier carta**, y lo eliminado no se recupera desde la aplicación. Comparte el enlace solo con la familia y no escribas datos privados (direcciones, teléfonos, documentos).

## Qué hace

- Escribir, leer, editar y eliminar cartas.
- Las cartas cuelgan cerradas del árbol, con el nombre de su autor. Al tocarlas, el sobre se abre y sale el papel.
- Seis diseños para elegir al escribir: Clásica dorada, Bosque encantado, Nochebuena, Pergamino mágico, Sueño de Navidad e Invierno brillante.
- Al publicar, la carta se dobla, se sella y vuela hasta su rama.
- El árbol crece con las cartas; los sobres y los nombres no se encogen.
- El borrador (texto y diseño) se guarda en el celular hasta colgar la carta.
- Si la conexión falla, reintentar no duplica la carta.
- Respeta la preferencia de menos movimiento del dispositivo.

## Cómo está hecho

```
GitHub ──► Cloudflare Pages (React, Vite, TypeScript, Tailwind)
                    │
                    ▼
           Cloudflare Worker (API REST) ──► Cloudflare D1 (SQLite)
```

| Carpeta     | Contenido                                  |
| ----------- | ------------------------------------------ |
| `frontend/` | Interfaz web                               |
| `worker/`   | API, migraciones de D1 y prueba de la API  |

### API

| Método | Ruta               | Acción                           |
| ------ | ------------------ | -------------------------------- |
| GET    | `/api/health`      | Comprueba el Worker y D1         |
| GET    | `/api/letters`     | Lista las cartas                 |
| POST   | `/api/letters`     | Crea una carta                   |
| GET    | `/api/letters/:id` | Consulta una carta               |
| PUT    | `/api/letters/:id` | Modifica nombre y contenido      |
| DELETE | `/api/letters/:id` | Elimina una carta                |

El cuerpo de POST y PUT es `{ "participant_name": "...", "content": "...", "design_variant": "..." }`. Límites: 60 y 5000 caracteres.

`design_variant` admite `classic-gold`, `enchanted-forest`, `christmas-eve`, `magical-parchment`, `christmas-dream` y `winter-sparkle`. Los cinco diseños de la primera versión se traducen al leer (`LEGACY_DESIGNS` en `worker/src/services/letters.ts`), sin modificar las filas guardadas.

POST acepta también un `id` (UUID) creado por el navegador: repetir el envío con el mismo `id` actualiza esa carta en lugar de crear otra.

## Ejecutar en tu computador

Necesitas Node.js 22 o superior. Abre dos terminales.

API (http://localhost:8787):

```bash
cd worker
npm install
npm run db:migrate:local
npm run dev
```

Interfaz (http://localhost:5173):

```bash
cd frontend
npm install
npm run dev
```

La base local está separada de la publicada: puedes probar sin tocar las cartas reales.

Con la API encendida, `npm run test:api` (en `worker/`) recorre todas las operaciones y borra lo que crea.

## Configuración

| Variable          | Dónde                      | Para qué                                              |
| ----------------- | -------------------------- | ----------------------------------------------------- |
| `VITE_API_URL`    | `frontend/.env.production` | Dirección del Worker. En desarrollo usa el puerto 8787 |
| `ALLOWED_ORIGINS` | `worker/wrangler.jsonc`    | Sitios que pueden usar la API desde el navegador (CORS) |
| `DB`              | `worker/wrangler.jsonc`    | Binding de la base de datos D1                        |

Ninguna es secreta.

## Publicar una versión nueva

**Interfaz:** se publica sola. Cloudflare Pages está conectado a este repositorio y compila `frontend/` con cada `git push` a `main`.

Para eso, la app de Cloudflare necesita permiso sobre este repositorio: en [github.com/settings/installations](https://github.com/settings/installations), abre **Cloudflare Workers and Pages → Configure → Repository access** y agrega `CartasDeNavidad`. Si la app no aparece, instálala desde [github.com/apps/cloudflare-workers-and-pages](https://github.com/apps/cloudflare-workers-and-pages).

**API:** se publica a mano, porque cambia poco. La primera vez inicia sesión con `npx wrangler login`.

```bash
cd worker
npm run deploy
```

**Base de datos:** para cambiar la tabla, agrega un archivo nuevo en `worker/migrations/` (por ejemplo `0002_descripcion.sql`) y aplícalo antes de publicar la API:

```bash
cd worker
npm run db:migrate:remote
```

Cada migración se aplica una sola vez. Publicar la interfaz o la API nunca reinicia ni borra las cartas.

### Copia de seguridad

```bash
cd worker
npx wrangler d1 export cartas-de-navidad --remote --output=../cartas.sql
```

El archivo contiene las cartas de la familia: no lo subas al repositorio.
