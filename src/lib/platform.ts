import { LangCode } from '../types/sat';

/** True in the build made for the MathKAA platform (`bun run build:mathkaa`). */
export const IS_PLATFORM = import.meta.env.MODE === 'mathkaa';

export type Theme = 'light' | 'dark';

const isLang = (v: unknown): v is LangCode => v === 'kaa' || v === 'uz' || v === 'ru';
const isTheme = (v: unknown): v is Theme => v === 'light' || v === 'dark';

function stored(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function initialLang(): LangCode {
  const fromShell = new URLSearchParams(window.location.search).get('lang');
  return [fromShell, stored('vm_lang'), stored('kaasat_lang')].find(isLang) ?? 'kaa';
}

export function initialTheme(): Theme {
  const fromShell = new URLSearchParams(window.location.search).get('theme');
  return [fromShell, stored('vm_theme')].find(isTheme) ?? 'light';
}

/** The MathKAA shell owns the language and theme, so there they are only received, never saved. */
export function savePreference(key: string, value: string) {
  if (IS_PLATFORM) return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage is blocked: the choice lasts until the page closes.
  }
}

export function listenToShell(onLang: (l: LangCode) => void, onTheme: (t: Theme) => void) {
  const onMessage = (event: MessageEvent) => {
    if (event.source !== window.parent || event.origin !== window.location.origin) return;
    const data = event.data;
    if (data?.type === 'setLang' && isLang(data.lang)) onLang(data.lang);
    if (data?.type === 'setTheme' && isTheme(data.theme)) onTheme(data.theme);
  };
  window.addEventListener('message', onMessage);
  return () => window.removeEventListener('message', onMessage);
}
