import { StrictMode } from "react";
import { createRoot, hydrateRoot, type Root } from "react-dom/client";
import { App } from "./App";
import type { AppConfig, CatalogData } from "./domain/types";
import "./index.css";

interface InitialSsrState {
  config?: AppConfig;
  catalog?: CatalogData;
}

function readInitialState(): InitialSsrState {
  const scriptEl = document.getElementById("__CHOFO_STATE__");
  if (!scriptEl?.textContent) return {};
  try {
    return JSON.parse(scriptEl.textContent) as InitialSsrState;
  } catch {
    return {};
  }
}

const elem = document.getElementById("root")!;
const initialState = readInitialState();
const app = (
  <StrictMode>
    <App
      initialCatalog={initialState.catalog}
      initialConfig={initialState.config}
    />
  </StrictMode>
);

type HotData = { root?: Root };

if (import.meta.hot) {
  const data = import.meta.hot.data as HotData;
  data.root ??= createRoot(elem);
  data.root.render(app);
} else if (elem.hasChildNodes()) {
  hydrateRoot(elem, app);
} else {
  createRoot(elem).render(app);
}
