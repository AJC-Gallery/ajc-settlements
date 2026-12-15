import { LANGUAGE_SWITCH_PATH } from "../../../copy/language";
import { LANGUAGE_SWITCH_COPY } from "../../../copy/language-switch";
import { LOCALES, type Locale } from "@ajc/contracts";
import { LANGUAGE_NAMES, pickText } from "../../../copy/locales";
import styles from "./language-switch.module.css";

interface LanguageSwitchProps {
  readonly current: Locale;
  /** "pill" is the designed look. The signed-in placeholder keeps "plain" until the app is designed (D-005), because it loads no tokens. */
  readonly appearance?: "plain" | "pill";
}

// A plain form post, so it works without JavaScript.
export function LanguageSwitch({ current, appearance = "plain" }: LanguageSwitchProps) {
  const isPill = appearance === "pill";
  return (
    <form
      method="post"
      action={LANGUAGE_SWITCH_PATH}
      role="group"
      aria-label={pickText(LANGUAGE_SWITCH_COPY.label, current)}
      className={isPill ? styles.group : undefined}
    >
      {LOCALES.map((locale) => (
        <button
          key={locale}
          type="submit"
          name="locale"
          value={locale}
          lang={locale}
          aria-label={isPill ? LANGUAGE_NAMES[locale] : undefined}
          aria-current={locale === current ? "true" : undefined}
          className={isPill ? styles.option : undefined}
        >
          {isPill ? locale.toUpperCase() : LANGUAGE_NAMES[locale]}
        </button>
      ))}
    </form>
  );
}
