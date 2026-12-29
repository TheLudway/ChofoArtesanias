import { useEffect, useState } from "react";
import { BolsaDrawer } from "./components/BolsaDrawer";
import { FloatingWhatsApp } from "./components/FloatingWhatsApp";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { CATALOG_DATA } from "./data/catalog";
import { matchRoute } from "./domain/router";
import { buildPageSeo } from "./domain/seo";
import type {
  AppConfig,
  BolsaItem,
  CatalogData,
  DisenoPorEncargo,
  Producto,
  Variante,
} from "./domain/types";
import { calculateBolsaSummary } from "./domain/whatsapp";
import { AboutPage } from "./pages/AboutPage";
import { CatalogPage } from "./pages/CatalogPage";
import { CustomCreationsPage } from "./pages/CustomCreationsPage";
import { FaqPage } from "./pages/FaqPage";
import { HomePage } from "./pages/HomePage";
import { HowToOrderPage } from "./pages/HowToOrderPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ProductPage } from "./pages/ProductPage";
import { RouterProvider, useRouter } from "./router";

const BOLSA_STORAGE_KEY = "chofo_bolsa_v1";

const DEFAULT_CONFIG: AppConfig = {
  siteUrl: "https://chofoartesanias.page",
  whatsappNumber: "573197386632",
  whatsappSecondaryNumber: "573124557099",
  instagramHandle: "chofo_artesanias",
  catalogPdfUrl: "/catalogo.pdf",
};

export interface AppProps {
  initialPath?: string;
  initialSearch?: string;
  initialCatalog?: CatalogData;
  initialConfig?: AppConfig;
}

function loadStoredBolsa(): BolsaItem[] {
  try {
    const raw = localStorage.getItem(BOLSA_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as BolsaItem[];
  } catch {
    return [];
  }
}

function saveStoredBolsa(items: BolsaItem[]) {
  try {
    localStorage.setItem(BOLSA_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

function upsertMetaTag(name: string, content: string) {
  let el = document.querySelector(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute("name", name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function syncClientHeadTags(
  pathname: string,
  catalog: CatalogData,
  config: AppConfig,
) {
  const match = matchRoute(pathname, catalog.productos);
  const seo = buildPageSeo(match, catalog, config);
  document.title = seo.title;

  upsertMetaTag("description", seo.description);
  upsertMetaTag("robots", seo.robots);

  const existingCanonical = document.querySelector('link[rel="canonical"]');
  if (seo.canonicalUrl) {
    if (existingCanonical) {
      existingCanonical.setAttribute("href", seo.canonicalUrl);
    } else {
      const link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      link.setAttribute("href", seo.canonicalUrl);
      document.head.appendChild(link);
    }
  } else if (existingCanonical) {
    existingCanonical.remove();
  }
}

function AppShell({
  initialCatalog,
  initialConfig,
}: Pick<AppProps, "initialCatalog" | "initialConfig">) {
  const { pathname, hasNavigated } = useRouter();
  const [config, setConfig] = useState<AppConfig>(
    initialConfig ?? DEFAULT_CONFIG,
  );
  const [catalog, setCatalog] = useState<CatalogData>(
    initialCatalog ?? CATALOG_DATA,
  );
  // Start empty during SSR and first client render to avoid hydration mismatch.
  const [bolsa, setBolsa] = useState<BolsaItem[]>([]);
  const [bolsaOpen, setBolsaOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setBolsa(loadStoredBolsa());
  }, []);

  function updateBolsa(updater: (prev: BolsaItem[]) => BolsaItem[]) {
    setBolsa((prev) => {
      const next = updater(prev);
      saveStoredBolsa(next);
      return next;
    });
  }

  useEffect(() => {
    // Only fetch on client if not already seeded from SSR initial state.
    if (initialConfig && initialCatalog) return;
    let active = true;

    fetch("/api/config")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: AppConfig | null) => {
        if (active && data?.whatsappNumber) {
          setConfig(data);
        }
      })
      .catch(() => {
        // Keep defaults if config endpoint is temporarily unreachable
      });

    fetch("/api/catalog")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: CatalogData | null) => {
        if (active && data?.productos) {
          setCatalog(data);
        }
      })
      .catch(() => {
        // Keep bundled catalog snapshot as fallback
      });

    return () => {
      active = false;
    };
  }, [initialCatalog, initialConfig]);

  useEffect(() => {
    syncClientHeadTags(pathname, catalog, config);
  }, [pathname, catalog, config]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function addItem(newItem: Omit<BolsaItem, "key">) {
    const cleanNote = newItem.nota?.trim() || undefined;
    const key = [
      newItem.productoId,
      newItem.varianteNombre ?? "",
      cleanNote ?? "",
    ].join("::");

    updateBolsa((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, cantidad: item.cantidad + newItem.cantidad }
            : item,
        );
      }
      return [...prev, { ...newItem, nota: cleanNote, key }];
    });

    setToast(`Agregado: ${newItem.nombre}`);
  }

  function handleAddFromProductPage({
    producto,
    variante,
    cantidad,
    nota,
  }: {
    producto: Producto;
    variante?: Variante;
    cantidad: number;
    nota?: string;
  }) {
    addItem({
      productoId: producto.id,
      nombre: producto.nombre,
      varianteNombre: variante?.nombre,
      precioCop: variante ? variante.precioCop : producto.precioCop,
      cantidad,
      nota,
      imagen: producto.imagenes[0],
    });
  }

  function handleQuickAddProduct(producto: Producto) {
    addItem({
      productoId: producto.id,
      nombre: producto.nombre,
      precioCop: producto.precioCop,
      cantidad: 1,
      imagen: producto.imagenes[0],
    });
  }

  function handleAddDisenoEncargo(diseno: DisenoPorEncargo) {
    addItem({
      productoId: diseno.id,
      nombre: `Aretes ${diseno.nombre}`,
      precioCop: diseno.precioCop,
      cantidad: 1,
    });
  }

  function handleUpdateQty(key: string, delta: number) {
    updateBolsa((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, cantidad: item.cantidad + delta } : item,
        )
        .filter((item) => item.cantidad > 0),
    );
  }

  function handleRemoveItem(key: string) {
    updateBolsa((prev) => prev.filter((item) => item.key !== key));
  }

  const routeMatch = matchRoute(pathname, catalog.productos);

  function renderPage() {
    if (routeMatch.type === "product") {
      return (
        <ProductPage
          producto={routeMatch.producto}
          catalog={catalog}
          whatsappNumber={config.whatsappNumber}
          onAddToBolsa={handleAddFromProductPage}
        />
      );
    }

    if (routeMatch.type === "not-found") {
      return <NotFoundPage />;
    }

    switch (routeMatch.route.path) {
      case "/":
        return <HomePage catalog={catalog} config={config} />;
      case "/catalogo":
        return (
          <CatalogPage
            catalog={catalog}
            onQuickAddProduct={handleQuickAddProduct}
            onAddDisenoEncargo={handleAddDisenoEncargo}
          />
        );
      case "/personalizadas":
        return (
          <CustomCreationsPage
            items={catalog.creacionesPersonalizadas}
            whatsappNumber={config.whatsappNumber}
          />
        );
      case "/como-pedir":
        return <HowToOrderPage />;
      case "/nosotras":
        return <AboutPage config={config} />;
      case "/preguntas":
        return <FaqPage whatsappNumber={config.whatsappNumber} />;
    }
  }

  const { totalUnits } = calculateBolsaSummary(bolsa);

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <Header
        bolsaCount={totalUnits}
        onOpenBolsa={() => setBolsaOpen(true)}
      />

      <main
        key={pathname}
        className={`flex-1 ${hasNavigated ? "animate-page-enter" : ""}`}
      >
        {renderPage()}
      </main>

      <Footer config={config} />

      <BolsaDrawer
        open={bolsaOpen}
        items={bolsa}
        whatsappNumber={config.whatsappNumber}
        onClose={() => setBolsaOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClear={() => updateBolsa(() => [])}
      />

      <FloatingWhatsApp
        whatsappNumber={config.whatsappNumber}
        hidden={bolsaOpen}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-5 z-40 px-4 py-2.5 bg-ink text-paper text-sm border border-ink flex items-center gap-3 animate-toast-in"
        >
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => {
              setToast(null);
              setBolsaOpen(true);
            }}
            className="underline underline-offset-2 text-xs text-canvas hover:text-paper cursor-pointer"
          >
            Ver bolsa
          </button>
        </div>
      )}
    </div>
  );
}

export function App({
  initialPath,
  initialSearch,
  initialCatalog,
  initialConfig,
}: AppProps = {}) {
  return (
    <RouterProvider initialPath={initialPath} initialSearch={initialSearch}>
      <AppShell
        initialCatalog={initialCatalog}
        initialConfig={initialConfig}
      />
    </RouterProvider>
  );
}

export default App;
