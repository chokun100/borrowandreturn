import { Noto_Sans_Thai as FontSans } from "next/font/google";

export const fontSans = FontSans({
  subsets: ["thai", "latin"],
  variable: "--font-sans",
});
