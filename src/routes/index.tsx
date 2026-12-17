import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ to: "/funil" });
  },
  head: () => ({
    meta: [
      { title: "DashGerencial | Gestão Comercial" },
      { name: "description", content: "Inteligência comercial para acompanhar oportunidades, negociações e resultados." },
      { property: "og:title", content: "DashGerencial | Gestão Comercial" },
      { property: "og:description", content: "Inteligência comercial para acompanhar oportunidades, negociações e resultados." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});
