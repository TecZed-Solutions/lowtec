import { CreditCard, LockKeyhole, Zap } from "lucide-react";

export const OFFER = {
  "voce-em-100-versoes": {
    badge: "100 prompts",
    checkoutHref: "/voce-em-100-versoes/checkout",
    includes: [
      "100 prompts prontos para copiar e colar",
      "5 categorias, do retrato para o LinkedIn a cenas impossíveis",
      "Funciona no ChatGPT, Gemini, Grok e outras IAs com foto",
      "Acesso imediato ao e-book após a compra",
    ],
  },
  "meu-ensaio-de-natal": {
    badge: "120 prompts",
    checkoutHref: "/meu-ensaio-de-natal/checkout",
    includes: [
      "120 prompts natalinos prontos para copiar e colar",
      "Ensaio de Natal com cara de estúdio, preservando o seu rosto",
      "Funciona no ChatGPT, Gemini, Grok e outras IAs com foto",
      "Acesso imediato ao e-book, a tempo do Natal",
    ],
  },
} as const;

export const TRUST = [
  { icon: LockKeyhole, label: "Compra segura" },
  { icon: Zap, label: "Acesso imediato" },
  { icon: CreditCard, label: "Pix ou cartão" },
] as const;
