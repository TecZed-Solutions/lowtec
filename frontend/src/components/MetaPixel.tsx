"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { rastrear, salvarOrigem } from "@/lib/meta-pixel";

// `landings` vem do layout (servidor), a partir do config dos produtos: assim o
// config não entra no JavaScript de todas as páginas.
export default function MetaPixel({ landings }: { landings: string[] }) {
  const caminho = usePathname();

  useEffect(() => {
    salvarOrigem();
  }, []);

  useEffect(() => {
    if (landings.includes(caminho)) {
      rastrear("PageView", {}, { unico: true });
    }
  }, [caminho, landings]);

  return null;
}
