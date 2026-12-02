import localFont from "next/font/local";

// One variable file serves every weight the design uses (400 to 800); its Latin subset covers English and French.
// The variable name is the one tokens.css reads first in --font-sans.
export const outfit = localFont({
  src: "./fonts/outfit-latin-wght-normal.woff2",
  variable: "--font-outfit",
  weight: "100 900",
  display: "swap",
});
