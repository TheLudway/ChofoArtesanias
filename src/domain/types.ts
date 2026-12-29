export type CategoriaId =
  | "aretes-tejidos"
  | "gorros-tejidos"
  | "bufandas-tejidas";

export type ColeccionId =
  | "edicion-navidena"
  | "naturaleza"
  | "frutas"
  | "mix-encantador";

export type Tecnica =
  | "Croché"
  | "Miyuki"
  | "Porcelanicrón"
  | "Pintura y modelado artesanal";

export interface CategoriaMeta {
  id: CategoriaId;
  nombre: string;
  descripcion: string;
}

export interface ColeccionMeta {
  id: ColeccionId;
  nombre: string;
  lema: string;
}

export interface Variante {
  id: string;
  nombre: string;
  precioCop: number;
}

export interface Producto {
  id: string;
  slug: string;
  nombre: string;
  categoria: CategoriaId;
  coleccion?: ColeccionId;
  tecnica: Tecnica;
  descripcion: string;
  materiales?: string;
  precioCop: number | null;
  variantes?: Variante[];
  imagenes: string[];
  ogImage: string;
  personalizable: boolean;
  destacado?: boolean;
}

export interface DisenoPorEncargo {
  id: string;
  nombre: string;
  categoria: CategoriaId;
  coleccion: ColeccionId;
  precioCop: number;
  tecnica: Tecnica;
}

export interface CreacionPersonalizadaItem {
  id: string;
  titulo: string;
  descripcion: string;
  tecnica: Tecnica;
  imagenes: string[];
}

export interface CatalogData {
  categorias: CategoriaMeta[];
  colecciones: ColeccionMeta[];
  productos: Producto[];
  disenosPorEncargo: DisenoPorEncargo[];
  creacionesPersonalizadas: CreacionPersonalizadaItem[];
}

export interface AppConfig {
  siteUrl: string;
  whatsappNumber: string;
  whatsappSecondaryNumber: string;
  instagramHandle: string;
  catalogPdfUrl: string;
  googleSiteVerification?: string;
}

export interface BolsaItem {
  key: string;
  productoId: string;
  nombre: string;
  varianteNombre?: string;
  precioCop: number | null;
  cantidad: number;
  nota?: string;
  imagen?: string;
}
