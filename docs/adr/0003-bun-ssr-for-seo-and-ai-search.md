# Renderizado en servidor (SSR) nativo con Bun y React 19 para SEO y búsqueda con IA

Para que los buscadores tradicionales, los rastreadores de IA (ChatGPT Search, Perplexity, Claude) y las vistas previas de WhatsApp/Instagram lean el contenido real sin ejecutar JavaScript, renderizamos el HTML inicial en el servidor con `renderToString` de React 19 dentro de `Bun.serve()` (`src/prod-server.ts`) e hidratamos en el cliente con `hydrateRoot`.

Elegimos esta vía en lugar de migrar a un meta-framework (Next.js o Astro) o mantener renderizado solo en cliente (CSR): conserva el stack liviano de Bun, la imagen Docker pequeña y el contrato `CatalogRepository`, a la vez que entrega HTML completo, metadatos Open Graph, JSON-LD por ruta y códigos HTTP `404` reales.
