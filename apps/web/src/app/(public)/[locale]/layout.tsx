import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { LOCALES } from "@ajc/contracts";
import { isLocale, pickText } from "../../../copy/locales";
import { NAVIGATION_COPY } from "../../../copy/navigation";
import { SITE_COPY } from "../../../copy/site";
import { THEME_COPY } from "../../../copy/theme";
import { LanguageSwitch } from "../../../features/language";
import { NavigationList, publicNavigation } from "../../../features/navigation";
import { ThemeScript, ThemeSwitch } from "../../../features/theme";
import { outfit } from "../../../styles/fonts";
import "../../../styles/tokens.css";
import "../../../styles/base.css";

interface PublicLayoutProps {
  readonly children: ReactNode;
  readonly params: Promise<{ locale: string }>;
}

// Only the product's languages exist as a first segment; anything else is a 404 (D-003).
export const dynamicParams = false;

// Lets the browser paint the right form controls and scrollbars before the stylesheet arrives.
export const viewport: Viewport = { colorScheme: "light dark" };

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Pick<PublicLayoutProps, "params">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: pickText(SITE_COPY.name, locale), description: pickText(SITE_COPY.description, locale) };
}

export default async function PublicLayout({ children, params }: PublicLayoutProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale} className={outfit.variable} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>
        <header>
          <NavigationList items={publicNavigation(locale)} landmark={NAVIGATION_COPY.landmark} locale={locale} />
          <LanguageSwitch current={locale} appearance="pill" />
          <ThemeSwitch label={pickText(THEME_COPY.dark, locale)} />
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
