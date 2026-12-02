import { Mail, Phone } from "lucide-react";

export type Contact = {
  label: string;
  icon: React.ElementType;
  value: string;
  href?: string;
};

export const CONTACTS: Record<string, Contact> = {
  EMAIL: {
    label: "Email",
    icon: Mail,
    value: "lowtec.suporte@gmail.com",
  },
  PHONE: {
    label: "Telefone",
    icon: Phone,
    value: "(35) 99715-0703",
    href: "https://wa.me/5535997150703",
  },
};
