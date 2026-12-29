import { useState } from "react";
import { ROUTES } from "../domain/router";
import { Link, useRouter } from "../router";
import { BagIcon, CloseIcon, MenuIcon } from "./Icons";

interface HeaderProps {
  bolsaCount: number;
  onOpenBolsa: () => void;
}

function isNavRouteActive(routePath: string, pathname: string): boolean {
  return (
    pathname === routePath ||
    (routePath === "/catalogo" && pathname.startsWith("/catalogo/"))
  );
}

export function Header({ bolsaCount, onOpenBolsa }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useRouter();

  return (
    <header className="sticky top-0 z-40 bg-canvas border-b border-hairline">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="flex items-center gap-2.5 shrink-0"
          aria-label="ChofoArtesanías — Inicio"
        >
          <img
            src="/images/favicon.png"
            alt=""
            className="w-9 h-9 object-contain"
          />
          <span className="font-serif text-[23px] sm:text-[26px] font-semibold tracking-tight text-chestnut leading-none">
            ChofoArtesanías
          </span>
        </Link>

        <nav
          className="hidden lg:flex items-center gap-6"
          aria-label="Navegación principal"
        >
          {ROUTES.map((route) => {
            const isActive = isNavRouteActive(route.path, pathname);
            return (
              <Link
                key={route.path}
                to={route.path}
                aria-current={isActive ? "page" : undefined}
                className={`text-sm py-1 border-b transition-colors ${
                  isActive
                    ? "text-chestnut border-chestnut font-medium"
                    : "text-ink-muted border-transparent hover:text-ink"
                }`}
              >
                {route.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onOpenBolsa}
            className="inline-flex items-center gap-2 px-3.5 py-2 border border-hairline-strong bg-paper hover:bg-linen text-ink text-sm transition-colors cursor-pointer"
            aria-label={`Abrir Bolsa de Pedido (${bolsaCount} productos)`}
          >
            <BagIcon className="w-4 h-4 text-olive" />
            <span className="hidden sm:inline">Bolsa</span>
            <span
              className="tabular-nums text-xs font-medium px-1.5 py-0.5 bg-linen text-ink"
              aria-hidden="true"
            >
              {bolsaCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center p-2 border border-hairline text-ink hover:bg-linen transition-colors cursor-pointer"
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? (
              <CloseIcon className="w-5 h-5" />
            ) : (
              <MenuIcon className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          className="lg:hidden border-t border-hairline bg-paper animate-fade-up"
          style={{ animationDuration: "200ms" }}
          aria-label="Navegación móvil"
        >
          <div className="max-w-6xl mx-auto px-5 py-4 flex flex-col divide-y divide-hairline">
            {ROUTES.map((route) => {
              const isActive = isNavRouteActive(route.path, pathname);
              return (
                <Link
                  key={route.path}
                  to={route.path}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={`py-3 text-base transition-colors ${
                    isActive
                      ? "text-chestnut font-medium"
                      : "text-ink hover:text-chestnut"
                  }`}
                >
                  {route.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
