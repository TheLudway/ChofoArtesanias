import type { CatalogData, Variante } from "../domain/types";

const VARIANTES_GORRO: Variante[] = [
  { id: "adulto", nombre: "Adulto", precioCop: 65000 },
  { id: "nino", nombre: "Niño", precioCop: 45000 },
  { id: "bebe", nombre: "Bebé", precioCop: 35000 },
];

export const CATALOG_DATA: CatalogData = {
  categorias: [
    {
      id: "aretes-tejidos",
      nombre: "Aretes Tejidos",
      descripcion:
        "Diseños ligeros hechos a mano en croché, inspirados en la naturaleza, frutas y temporadas especiales.",
    },
    {
      id: "gorros-tejidos",
      nombre: "Gorros Tejidos",
      descripcion:
        "Tejidos en lana hipoalergénica con personalización de color, tamaño y detalles.",
    },
    {
      id: "bufandas-tejidas",
      nombre: "Bufandas Tejidas",
      descripcion:
        "Elaboradas por encargo en el estilo y combinación de colores que prefieras.",
    },
  ],
  colecciones: [
    {
      id: "edicion-navidena",
      nombre: "Edición Navideña",
      lema: "Piezas cálidas y festivas tejidas para celebrar.",
    },
    {
      id: "naturaleza",
      nombre: "Naturaleza",
      lema: "Luce el esplendor de la naturaleza.",
    },
    {
      id: "frutas",
      nombre: "Frutas",
      lema: "¿Y si te antojas de una ensalada?",
    },
    {
      id: "mix-encantador",
      nombre: "Mix Encantador",
      lema: "Formas y combinaciones para uso diario.",
    },
  ],
  productos: [
    // Aretes Tejidos (6 con foto)
    {
      id: "aretes-papa-noel",
      nombre: "Aretes Papá Noel",
      categoria: "aretes-tejidos",
      coleccion: "edicion-navidena",
      tecnica: "Croché",
      descripcion:
        "Aretes colgantes en croché con carita de Papá Noel, barba texturizada y gorro con pompón.",
      materiales: "Hilo de croché, cuentas negras y gancho plateado.",
      precioCop: 45000,
      imagenes: ["/images/aretes-papa-noel.webp"],
      personalizable: true,
      destacado: true,
    },
    {
      id: "aretes-gorro-navideno",
      nombre: "Aretes Gorro Navideño",
      categoria: "aretes-tejidos",
      coleccion: "edicion-navidena",
      tecnica: "Croché",
      descripcion:
        "Mini gorros navideños tejidos en rojo y blanco, livianos y perfectos para diciembre.",
      materiales: "Hilo de croché y gancho dorado.",
      precioCop: 20000,
      imagenes: ["/images/aretes-gorro-navideno.webp"],
      personalizable: true,
    },
    {
      id: "aretes-muneco-nieve",
      nombre: "Aretes Muñeco de Nieve",
      categoria: "aretes-tejidos",
      coleccion: "edicion-navidena",
      tecnica: "Croché",
      descripcion:
        "Muñecos de nieve tejidos en volumen con sombrero negro, bufanda y detalles bordados.",
      materiales: "Hilo de croché, cuentas negras y gancho dorado.",
      precioCop: 20000,
      imagenes: ["/images/aretes-muneco-nieve.webp"],
      personalizable: true,
    },
    {
      id: "aretes-margarita",
      nombre: "Aretes Margarita",
      categoria: "aretes-tejidos",
      coleccion: "naturaleza",
      tecnica: "Croché",
      descripcion:
        "Flores margarita tejidas a mano en blanco con centro amarillo cálido.",
      materiales: "Hilo de croché y gancho plateado.",
      precioCop: 20000,
      imagenes: ["/images/aretes-margarita.webp"],
      personalizable: true,
      destacado: true,
    },
    {
      id: "aretes-monstera",
      nombre: "Aretes Monstera",
      categoria: "aretes-tejidos",
      coleccion: "naturaleza",
      tecnica: "Croché",
      descripcion:
        "Hojas de monstera caladas en hilo matizado verde oliva y crema con topo perlado.",
      materiales: "Hilo matizado de croché y topo dorado con perlas.",
      precioCop: 25000,
      imagenes: ["/images/aretes-monstera.webp"],
      personalizable: true,
      destacado: true,
    },
    {
      id: "aretes-colgantes-flor",
      nombre: "Colgantes de Flor",
      categoria: "aretes-tejidos",
      coleccion: "mix-encantador",
      tecnica: "Croché",
      descripcion:
        "Aretes colgantes con flor tejida en tono claro, centro oscuro y detalle de perla.",
      materiales: "Hilo de croché, cuentas negras, perla sintética y gancho plateado.",
      precioCop: 20000,
      imagenes: ["/images/aretes-colgantes-flor.webp"],
      personalizable: true,
    },

    // Gorros Tejidos (5 con foto)
    {
      id: "gorro-nutria-navideno",
      nombre: "Gorro Nutria Navideña",
      categoria: "gorros-tejidos",
      coleccion: "edicion-navidena",
      tecnica: "Croché",
      descripcion:
        "Gorro a rayas verdes con aplique artesanal de nutria en fieltro sosteniendo un mini gorro navideño. El valor base depende de la talla y el aplique se puede personalizar.",
      materiales: "Lana hipoalergénica y aplique artesanal en fieltro y croché.",
      precioCop: 65000,
      variantes: VARIANTES_GORRO,
      imagenes: [
        "/images/gorro-nutria-1.webp",
        "/images/gorro-nutria-2.webp",
        "/images/gorro-nutria-3.webp",
      ],
      personalizable: true,
      destacado: true,
    },
    {
      id: "gorro-zigzag-borde-rojo",
      nombre: "Gorro Zigzag Borde Rojo",
      categoria: "gorros-tejidos",
      coleccion: "edicion-navidena",
      tecnica: "Croché",
      descripcion:
        "Gorro acanalado con borde rojo y ondas en rojo, verde y blanco. Disponible para adulto, niño o bebé.",
      materiales: "Lana hipoalergénica.",
      precioCop: 65000,
      variantes: VARIANTES_GORRO,
      imagenes: [
        "/images/gorro-borde-rojo-1.webp",
        "/images/gorro-borde-rojo-2.webp",
      ],
      personalizable: true,
    },
    {
      id: "gorro-zigzag-borde-verde",
      nombre: "Gorro Zigzag Borde Verde",
      categoria: "gorros-tejidos",
      coleccion: "edicion-navidena",
      tecnica: "Croché",
      descripcion:
        "Versión con borde verde esmeralda y ondas navideñas en contraste.",
      materiales: "Lana hipoalergénica.",
      precioCop: 65000,
      variantes: VARIANTES_GORRO,
      imagenes: ["/images/gorro-borde-verde.webp"],
      personalizable: true,
    },
    {
      id: "gorro-franjas-crema",
      nombre: "Gorro Franjas Crema",
      categoria: "gorros-tejidos",
      coleccion: "edicion-navidena",
      tecnica: "Croché",
      descripcion:
        "Gorro de franjas amplias en verde bosque, rojo y verde esmeralda con puño grueso en tono crema.",
      materiales: "Lana hipoalergénica.",
      precioCop: 65000,
      variantes: VARIANTES_GORRO,
      imagenes: ["/images/gorro-franjas-crema.webp"],
      personalizable: true,
    },
    {
      id: "gorro-pompon-navideno",
      nombre: "Gorro con Pompón Navideño",
      categoria: "gorros-tejidos",
      coleccion: "edicion-navidena",
      tecnica: "Croché",
      descripcion:
        "Gorro matizado en rojo, verde y blanco rematado con pompón tejido a juego.",
      materiales: "Lana hipoalergénica matizada.",
      precioCop: 65000,
      variantes: VARIANTES_GORRO,
      imagenes: ["/images/gorro-pompon-navideno.webp"],
      personalizable: true,
    },

    // Bufandas Tejidas (1 por encargo con 4 fotos)
    {
      id: "bufanda-tejida-encargo",
      nombre: "Bufanda Tejida por Encargo",
      categoria: "bufandas-tejidas",
      tecnica: "Croché",
      descripcion:
        "Bufanda en punto calado con acabado festoneado en los extremos. Se elabora por encargo en el largo y combinación de colores que elijas; escríbenos para cotizarla.",
      materiales: "Lana suave matizada según disponibilidad de color.",
      precioCop: null,
      imagenes: [
        "/images/bufanda-pastel-1.webp",
        "/images/bufanda-pastel-2.webp",
        "/images/bufanda-pastel-3.webp",
        "/images/bufanda-pastel-4.webp",
      ],
      personalizable: true,
      destacado: true,
    },
  ],
  disenosPorEncargo: [
    // Edición Navideña
    {
      id: "encargo-flor-de-pascua",
      nombre: "Flor de Pascua",
      categoria: "aretes-tejidos",
      coleccion: "edicion-navidena",
      precioCop: 45000,
      tecnica: "Croché",
    },
    {
      id: "encargo-arbol-de-navidad",
      nombre: "Árbol de Navidad",
      categoria: "aretes-tejidos",
      coleccion: "edicion-navidena",
      precioCop: 20000,
      tecnica: "Croché",
    },
    {
      id: "encargo-baston-de-dulce",
      nombre: "Bastón de Dulce",
      categoria: "aretes-tejidos",
      coleccion: "edicion-navidena",
      precioCop: 20000,
      tecnica: "Croché",
    },
    // Naturaleza
    {
      id: "encargo-girasol",
      nombre: "Girasol",
      categoria: "aretes-tejidos",
      coleccion: "naturaleza",
      precioCop: 45000,
      tecnica: "Croché",
    },
    {
      id: "encargo-rosa",
      nombre: "Rosa",
      categoria: "aretes-tejidos",
      coleccion: "naturaleza",
      precioCop: 20000,
      tecnica: "Croché",
    },
    {
      id: "encargo-flor-sencilla",
      nombre: "Flor Sencilla",
      categoria: "aretes-tejidos",
      coleccion: "naturaleza",
      precioCop: 20000,
      tecnica: "Croché",
    },
    // Frutas
    {
      id: "encargo-uvas",
      nombre: "Uvas",
      categoria: "aretes-tejidos",
      coleccion: "frutas",
      precioCop: 20000,
      tecnica: "Croché",
    },
    {
      id: "encargo-pina",
      nombre: "Piña",
      categoria: "aretes-tejidos",
      coleccion: "frutas",
      precioCop: 20000,
      tecnica: "Croché",
    },
    {
      id: "encargo-aguacate",
      nombre: "Aguacate",
      categoria: "aretes-tejidos",
      coleccion: "frutas",
      precioCop: 20000,
      tecnica: "Croché",
    },
    {
      id: "encargo-sandia",
      nombre: "Sandía",
      categoria: "aretes-tejidos",
      coleccion: "frutas",
      precioCop: 20000,
      tecnica: "Croché",
    },
    {
      id: "encargo-fresa",
      nombre: "Fresa",
      categoria: "aretes-tejidos",
      coleccion: "frutas",
      precioCop: 20000,
      tecnica: "Croché",
    },
    {
      id: "encargo-cereza",
      nombre: "Cereza",
      categoria: "aretes-tejidos",
      coleccion: "frutas",
      precioCop: 20000,
      tecnica: "Croché",
    },
    // Mix Encantador
    {
      id: "encargo-sol-y-luna",
      nombre: "Sol y Luna",
      categoria: "aretes-tejidos",
      coleccion: "mix-encantador",
      precioCop: 20000,
      tecnica: "Croché",
    },
    {
      id: "encargo-topitos-geometricos",
      nombre: "Topitos Geométricos",
      categoria: "aretes-tejidos",
      coleccion: "mix-encantador",
      precioCop: 20000,
      tecnica: "Croché",
    },
    {
      id: "encargo-topitos-de-flor",
      nombre: "Topitos de Flor",
      categoria: "aretes-tejidos",
      coleccion: "mix-encantador",
      precioCop: 20000,
      tecnica: "Croché",
    },
  ],
  creacionesPersonalizadas: [
    {
      id: "alcancias-aviones-fac",
      titulo: "Alcancías temáticas de aviación",
      descripcion:
        "Alcancías intervenidas y pintadas a mano inspiradas en aeronaves colombianas (Kfir y turbohélice con nariz de tiburón).",
      tecnica: "Pintura y modelado artesanal",
      imagenes: ["/images/custom-aviones-fac-1.webp"],
    },
    {
      id: "alcancia-transporte-fac",
      titulo: "Avión de transporte FAC 1683",
      descripcion:
        "Encargo personalizado con alas modeladas, hélice detallada y acabados pintados a mano sobre alcancía artesanal.",
      tecnica: "Pintura y modelado artesanal",
      imagenes: ["/images/custom-aviones-fac-2.webp"],
    },
    {
      id: "detalle-aplique-nutria",
      titulo: "Apliques y detalles a medida en tejido",
      descripcion:
        "Adaptamos gorros, bufandas y aretes con figuras en fieltro o croché, colores especiales y tamaños según tu idea.",
      tecnica: "Croché",
      imagenes: ["/images/gorro-nutria-2.webp"],
    },
  ],
};
