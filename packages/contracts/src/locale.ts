/** The languages a person can choose (P-1 choice 16). The API stores one per person and writes emails in it. */
export const LOCALES = ["en", "fr"] as const;
export type Locale = (typeof LOCALES)[number];
