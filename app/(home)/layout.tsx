import { DM_Serif_Display, Hanken_Grotesk, IBM_Plex_Mono } from "next/font/google";
import "./home.css";

/* Brand fonts (Brand book Edition 02): DM Serif Display for headlines,
   Hanken Grotesk for body, IBM Plex Mono for small labels. */
const serif = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--f-serif",
  display: "swap",
});
const sans = Hanken_Grotesk({ subsets: ["latin"], variable: "--f-sans", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--f-mono", display: "swap" });

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${serif.variable} ${sans.variable} ${mono.variable}`}>{children}</div>;
}
