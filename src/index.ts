import { serve } from "bun";
import path from "node:path";
import index from "./index.html";
import { createServerRoutes, servePublicFile } from "./server/routes";

const publicDir = path.join(process.cwd(), "public");
const port = Number(process.env.PORT ?? 3000);

const server = serve({
  hostname: "0.0.0.0",
  port,
  routes: {
    ...createServerRoutes(),

    "/catalogo.pdf": {
      GET() {
        return servePublicFile(
          publicDir,
          "catalogo.pdf",
          "public, max-age=3600",
          { "X-Robots-Tag": "noindex, nofollow" },
        );
      },
    },

    "/images/*": {
      GET(req) {
        const pathname = new URL(req.url).pathname;
        return servePublicFile(publicDir, pathname.replace(/^\/+/, ""));
      },
    },

    // Serve index.html for all unmatched routes.
    "/*": index,
  },

  development: process.env.NODE_ENV !== "production" && {
    hmr: true,
    console: true,
  },
});

console.log(`ChofoArtesanías server running at ${server.url}`);
