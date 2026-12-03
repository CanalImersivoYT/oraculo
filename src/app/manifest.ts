import type { MetadataRoute } from "next";

// Permite instalar o Oráculo na tela inicial do celular, abrindo em tela cheia como um app.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Oráculo: lucro real do seu negócio de comida",
    short_name: "Oráculo",
    description: "Custo de cada lanche, preço certo por canal e lucro do mês.",
    start_url: "/painel",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#fafafa",
    theme_color: "#059669",
    lang: "pt-BR",
    icons: [
      { src: "/icone-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icone-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icone-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Novo pedido", url: "/pedidos", icons: [{ src: "/icone-192.png", sizes: "192x192" }] },
      { name: "Painel", url: "/painel", icons: [{ src: "/icone-192.png", sizes: "192x192" }] },
    ],
  };
}
