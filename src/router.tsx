import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from "react";
import { normalizePath } from "./domain/router";

interface RouterContextValue {
  pathname: string;
  search: string;
  hasNavigated: boolean;
  navigate: (to: string) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

interface RouterProviderProps {
  children: ReactNode;
  initialPath?: string;
  initialSearch?: string;
}

export function RouterProvider({
  children,
  initialPath,
  initialSearch,
}: RouterProviderProps) {
  const [locationState, setLocationState] = useState(() => ({
    pathname: normalizePath(
      initialPath ??
        (typeof window !== "undefined" ? window.location.pathname : "/"),
    ),
    search:
      initialSearch ??
      (typeof window !== "undefined" ? window.location.search : ""),
  }));

  const [hasNavigated, setHasNavigated] = useState(false);

  useEffect(() => {
    const handlePopState = () => {
      setHasNavigated(true);
      setLocationState({
        pathname: normalizePath(window.location.pathname),
        search: window.location.search,
      });
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    if (!hasNavigated) return;
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [locationState.pathname, hasNavigated]);

  const navigate = useCallback((to: string) => {
    const url = new URL(to, window.location.origin);
    const nextPathname = normalizePath(url.pathname);
    const nextSearch = url.search;
    const nextHref = `${nextPathname}${nextSearch}${url.hash}`;

    if (
      normalizePath(window.location.pathname) === nextPathname &&
      nextSearch === window.location.search
    ) {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    window.history.pushState(null, "", nextHref);
    setHasNavigated(true);
    setLocationState({ pathname: nextPathname, search: nextSearch });
  }, []);

  const value = useMemo<RouterContextValue>(
    () => ({
      pathname: locationState.pathname,
      search: locationState.search,
      hasNavigated,
      navigate,
    }),
    [locationState.pathname, locationState.search, hasNavigated, navigate],
  );

  return (
    <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
  );
}

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error("useRouter must be used inside RouterProvider");
  }
  return ctx;
}

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  to: string;
}

export function Link({ to, onClick, target, ...rest }: LinkProps) {
  const { navigate } = useRouter();

  function handleClick(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    if (e.defaultPrevented) return;
    if (target && target !== "_self") return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }
    if (/^(https?:|mailto:|tel:)/i.test(to)) return;

    e.preventDefault();
    navigate(to);
  }

  return <a href={to} target={target} onClick={handleClick} {...rest} />;
}
