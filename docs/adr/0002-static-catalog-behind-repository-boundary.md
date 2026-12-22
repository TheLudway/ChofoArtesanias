# Catálogo estático detrás de una frontera `CatalogRepository`

En v1 los datos del catálogo viven en un módulo tipado dentro del repositorio y se exponen mediante la interfaz `CatalogRepository` y el endpoint HTTP/JSON `GET /api/catalog`, manteniendo un único contenedor Bun sin base de datos ni panel de administración.

Dejar este contrato HTTP/JSON explícito desde el inicio permite migrar en el futuro hacia un servicio auxiliar en **Python** (por ejemplo, FastAPI con base de datos, panel administrativo y procesamiento de imágenes) como servicio hermano en `docker-compose.yml`, sin necesidad de reescribir la interfaz en React.
