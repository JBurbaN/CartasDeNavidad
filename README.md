# Cartas de Navidad

Un buzón navideño familiar para el juego del Amigo Secreto. Cada integrante escribe una carta con lo que le gustaría recibir, y toda la familia puede leerlas.

**Sitio:** https://cartas-de-navidad.pages.dev

> **Importante:** la aplicación no tiene cuentas ni contraseñas. Cualquier persona con el enlace puede leer, escribir, **modificar y eliminar cualquier carta**, y lo eliminado no se recupera desde la aplicación. Comparte el enlace solo con la familia y no escribas datos privados (direcciones, teléfonos, documentos).

## Qué hace

- Escribir, leer, editar y eliminar cartas.
- Cinco diseños de carta, asignados automáticamente para que el buzón se mantenga variado.
- Las cartas crecen con el texto: nada se recorta.
- Cada integrante que escribe enciende una luz de la guirnalda.
- El borrador de una carta nueva se guarda en el celular hasta enviarla.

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

El cuerpo de POST y PUT es `{ "participant_name": "...", "content": "..." }`. Límites: 60 y 5000 caracteres.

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
