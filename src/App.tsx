import { useEffect, useState } from "react";
import { BolsaDrawer } from "./components/BolsaDrawer";
import { FloatingWhatsApp } from "./components/FloatingWhatsApp";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { ProductModal } from "./components/ProductModal";
import { CATALOG_DATA } from "./data/catalog";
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
import { RouterProvider, useRouter } from "./router";

const BOLSA_STORAGE_KEY = "chofo_bolsa_v1";

const DEFAULT_CONFIG: AppConfig = {
  whatsappNumber: "573197386632",
  whatsappSecondaryNumber: "573124557099",
  instagramHandle: "chofo_artesanias",
  catalogPdfUrl: "/catalogo.pdf",
};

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

function AppShell() {
  const { pathname } = useRouter();
  const [config, setConfig] = useState<AppConfig>(DEFAULT_CONFIG);
  const [catalog, setCatalog] = useState<CatalogData>(CATALOG_DATA);
  const [bolsa, setBolsa] = useState<BolsaItem[]>(() => loadStoredBolsa());
  const [bolsaOpen, setBolsaOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Producto | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    fetch("/api/config")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: AppConfig | null) => {
        if (active && data?.whatsappNumber) {
          setConfig(data);
        }
      })
      .catch(() => {
        // Keep safe defaults if config endpoint is temporarily unreachable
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
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(BOLSA_STORAGE_KEY, JSON.stringify(bolsa));
    } catch {
      // Ignore storage quota errors
    }
  }, [bolsa]);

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

    setBolsa((prev) => {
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

  function handleAddFromModal({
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
    setBolsa((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, cantidad: item.cantidad + delta } : item,
        )
        .filter((item) => item.cantidad > 0),
    );
  }

  function handleRemoveItem(key: string) {
    setBolsa((prev) => prev.filter((item) => item.key !== key));
  }

  function renderPage() {
    switch (pathname) {
      case "/":
        return (
          <HomePage
            catalog={catalog}
            config={config}
            onSelectProduct={setSelectedProduct}
          />
        );
      case "/catalogo":
        return (
          <CatalogPage
            catalog={catalog}
            onSelectProduct={setSelectedProduct}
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
      default:
        return <NotFoundPage />;
    }
  }

  const { totalUnits } = calculateBolsaSummary(bolsa);

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <Header
        bolsaCount={totalUnits}
        onOpenBolsa={() => setBolsaOpen(true)}
      />

      <main key={pathname} className="flex-1 animate-page-enter">
        {renderPage()}
      </main>

      <Footer config={config} />

      <ProductModal
        producto={selectedProduct}
        whatsappNumber={config.whatsappNumber}
        onClose={() => setSelectedProduct(null)}
        onAddToBolsa={handleAddFromModal}
      />

      <BolsaDrawer
        open={bolsaOpen}
        items={bolsa}
        whatsappNumber={config.whatsappNumber}
        onClose={() => setBolsaOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClear={() => setBolsa([])}
      />

      <FloatingWhatsApp
        whatsappNumber={config.whatsappNumber}
        hidden={bolsaOpen || selectedProduct !== null}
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

export function App() {
  return (
    <RouterProvider>
      <AppShell />
    </RouterProvider>
  );
}

export default App;
