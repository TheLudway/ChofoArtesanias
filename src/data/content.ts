export interface FaqEntry {
  q: string;
  a: string;
}

export interface OrderStepEntry {
  number: string;
  title: string;
  body: string;
}

export interface FounderEntry {
  name: string;
  role: string;
  description: string;
  linkedinUrl?: string;
}

export const FOUNDERS: FounderEntry[] = [
  {
    name: "Sofía Ojeda",
    role: "Fundadora y creadora artesanal",
    description:
      "Ingeniera ambiental de la Universidad de Bogotá Jorge Tadeo Lozano, vinculada a proyectos de cartografía colaborativa, análisis espacial y monitoreo ambiental (OpenStreetMap Colombia / AC3).",
    linkedinUrl: "https://www.linkedin.com/in/chofojeda/",
  },
  {
    name: "Elsa",
    role: "Co-fundadora y maestra tejedora",
    description:
      "Contadora en el Consejo Superior de la Judicatura — Dirección Ejecutiva de Administración Judicial y maestra tejedora detrás de las prendas en croché y lana hipoalergénica.",
  },
];

export const FAQS: FaqEntry[] = [
  {
    q: "¿Qué métodos de pago aceptan?",
    a: "Recibimos pagos por Nequi y Bre-B. Al confirmar tu pedido por WhatsApp te compartimos los datos exactos junto con el valor del envío según tu destino.",
  },
  {
    q: "¿Cómo funciona el anticipo en Creaciones Personalizadas?",
    a: "Para iniciar la elaboración de Creaciones Personalizadas solicitamos un Anticipo del 50 %. El saldo restante, junto con el costo del envío, se cancela antes del despacho.",
  },
  {
    q: "¿Cómo realizan las entregas y envíos?",
    a: "Realizamos entregas locales mediante aplicaciones de domicilio y envíos nacionales a través de transportadoras, según la disponibilidad en tu ubicación. El envío es asumido por el cliente y se despacha una vez confirmado el pago total.",
  },
  {
    q: "¿Puedo personalizar colores y tamaños?",
    a: "Sí. Nuestros gorros, bufandas, aretes y Creaciones Personalizadas pueden adaptarse en color, tamaño y detalles según disponibilidad de materiales. Los precios publicados corresponden al diseño base.",
  },
  {
    q: "¿Cómo debo cuidar las prendas y aretes tejidos?",
    a: "Recomendamos lavar a mano con agua fría y jabón suave, sin retorcer, y secar a la sombra sobre una superficie plana para conservar la forma y la textura de la lana hipoalergénica.",
  },
];

export const ORDER_STEPS: OrderStepEntry[] = [
  {
    number: "01",
    title: "Elige tus productos",
    body: "Explora el catálogo y agrega lo que te guste a tu Bolsa de Pedido, indicando la Variante o una nota si deseas personalizar color o detalles.",
  },
  {
    number: "02",
    title: "Escríbenos por WhatsApp",
    body: "Envíanos el resumen de tu bolsa con un clic (o escríbenos por mensaje directo en Instagram @chofo_artesanias) para confirmar disponibilidad.",
  },
  {
    number: "03",
    title: "Confirma y paga por Nequi o Bre-B",
    body: "Te informamos el valor total con envío según tu ubicación. Aceptamos pagos por Nequi y Bre-B. Para Creaciones Personalizadas solicitamos un Anticipo del 50 %.",
  },
  {
    number: "04",
    title: "Recibe tu pedido",
    body: "Hacemos entregas locales mediante aplicaciones de domicilio y envíos nacionales por transportadoras, despachando una vez confirmado el pago total.",
  },
];
