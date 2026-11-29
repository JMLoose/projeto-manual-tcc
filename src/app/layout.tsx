import type { Metadata } from "next";
import "./globals.css";
import "./presentation.css";

export const metadata: Metadata = {
  title: "Manual de Máquinas | Gerador de documentação",
  description: "Aplicação de apoio ao preenchimento e à geração de manuais de operação e manutenção.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
