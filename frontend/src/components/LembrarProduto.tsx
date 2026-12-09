"use client";

import { useEffect } from "react";

import { lembrarProduto } from "@/lib/produto-recente";

// Marca a página como sendo de um produto. Vai na landing e no checkout de cada
// produto, para o ConfirmarEmail saber para qual checkout levar a pessoa.
export default function LembrarProduto({ slug }: { slug: string }) {
  useEffect(() => {
    lembrarProduto(slug);
  }, [slug]);

  return null;
}
