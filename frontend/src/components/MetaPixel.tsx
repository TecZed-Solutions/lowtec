"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { rastrear, salvarOrigem } from "@/lib/meta-pixel";

export default function MetaPixel() {
  const caminho = usePathname();

  useEffect(() => {
    salvarOrigem();
  }, []);

  useEffect(() => {
    if (caminho === "/") rastrear("PageView", {}, { unico: true });
  }, [caminho]);

  return null;
}
