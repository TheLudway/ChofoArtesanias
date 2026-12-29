# ChofoArtesanías

Sitio web y catálogo artesanal de **ChofoArtesanías** (*Detalles que nacen del corazón*), emprendimiento de mamá e hija (**Elsa** y **Sofía**). Construido con Bun, React 19 y Tailwind CSS v4, con pedidos asistidos por WhatsApp, pagos por **Nequi** y **Bre-B**, y despliegue dockerizado.

## Desarrollo local

```bash
bun install
bun dev
```

Abre `http://localhost:3000`.

## Verificación y build

```bash
bun check        # Revisión de tipos
bun test         # Pruebas unitarias y de rutas
bun run build    # Genera dist/ para producción
bun start        # Ejecuta el servidor de producción (src/prod-server.ts)
```

## Variables de entorno

Copia `.env.example` a `.env` si deseas personalizar la configuración:

| Variable | Por defecto | Descripción |
| --- | --- | --- |
| `PORT` | `3000` | Puerto HTTP del servidor |
| `SITE_URL` | `https://chofoartesanias.page` | Dominio canónico usado en canonical, sitemap, OG y `llms.txt` |
| `WHATSAPP_NUMBER` | `573197386632` | Número principal para botones de pedido |
| `WHATSAPP_SECONDARY_NUMBER` | `573124557099` | Número secundario en la sección de contacto |
| `GOOGLE_SITE_VERIFICATION` | *(vacío)* | Token opcional de Google Search Console |

## Despliegue con Docker

`docker-compose.yml` define dos perfiles separados (`dev` y `prod`) para evitar colisiones en el puerto `3000`.

**Desarrollo** (monta `src/` y `public/` como volúmenes y ejecuta `bun --hot`, así que los cambios se reflejan sin volver a construir la imagen):

```bash
docker compose --profile dev up
```

Solo necesitas `--build` cuando cambies dependencias (`package.json` / `bun.lock`) o el `Dockerfile`.

**Producción** (imagen optimizada `runner`, en segundo plano):

```bash
docker compose --profile prod up -d --build
```

El contenedor expone renderizado SSR por ruta (incluyendo `/catalogo/<slug>-<hash>` y `404` real), `GET /health`, `GET /api/config`, `GET /api/catalog`, `/robots.txt`, `/sitemap.xml`, `/llms.txt` y `/llms-full.txt`, además de las imágenes optimizadas desde `public/images/` y el catálogo descargable en `/catalogo.pdf` (`X-Robots-Tag: noindex, nofollow`).

## Preparación de imágenes (`media/` → `public/`)

Los archivos originales permanecen intactos en `media/` (ignorado por git). Para regenerar las imágenes optimizadas en `public/images/` y copiar el PDF catalogado:

```bash
python3 scripts/prepare-media.py
```

Requiere Python 3 con Pillow y `pdfimages` (poppler).

## Documentación de dominio

- `GLOSSARY.md` — Vocabulario canónico del dominio.
- `docs/adr/0001-whatsapp-assisted-ordering.md` — Pedidos asistidos por WhatsApp.
- `docs/adr/0002-static-catalog-behind-repository-boundary.md` — Frontera `CatalogRepository` y migración futura a un servicio auxiliar en Python.
- `docs/adr/0003-bun-ssr-for-seo-and-ai-search.md` — Renderizado SSR nativo con Bun y React 19 para SEO y búsqueda con IA.
