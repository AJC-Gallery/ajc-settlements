import { THEME_SCRIPT } from "../theme";

// A server component on purpose: the script is plain text in the page, and React never runs or re-renders it.
export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />;
}
