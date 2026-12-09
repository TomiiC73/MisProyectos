import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import en from "../i18n/en";
import pt from "../i18n/pt";

// Idiomas del sitio. El español es el original: sus textos son las claves de los diccionarios,
// así que `t("texto en español")` devuelve ese mismo texto en español y su traducción en los demás.
// Si a un texto le falta traducción se muestra el original (nunca queda vacío).
export const LANGS = [
  { code: "es", label: "ES", name: "Español" },
  { code: "en", label: "EN", name: "English" },
  { code: "pt", label: "PT", name: "Português" },
];

const DICCIONARIOS = { es: {}, en, pt };
const KEY = "lang";

// Primera visita: el idioma del navegador si está disponible; cualquier otro, inglés.
function inicial() {
  try {
    const guardado = localStorage.getItem(KEY);
    if (DICCIONARIOS[guardado]) return guardado;
  } catch {}
  const nav = String(navigator.languages?.[0] ?? navigator.language ?? "es").slice(0, 2).toLowerCase();
  return DICCIONARIOS[nav] ? nav : "en";
}

const llenar = (texto, vars) => (vars ? texto.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m)) : texto);

const Ctx = createContext({ lang: "es", setLang: () => {}, t: (s, v) => llenar(s, v) });

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(inicial);

  const t = useCallback(
    (texto, vars) => {
      if (typeof texto !== "string" || lang === "es") return llenar(texto, vars);
      const dic = DICCIONARIOS[lang];
      const hallado = dic[texto];
      if (hallado === undefined && import.meta.env.DEV) (window.__faltan ??= {})[texto] = true;
      return llenar(hallado ?? texto, vars);
    },
    [lang],
  );

  const setLang = useCallback((code) => {
    if (!DICCIONARIOS[code]) return;
    try {
      localStorage.setItem(KEY, code);
    } catch {}
    setLangState(code);
  }, []);

  // <html lang>, título y descripción de la pestaña acompañan al idioma.
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t("Tomás Carrió · Portafolio");
    document.querySelector('meta[name="description"]')?.setAttribute("content", t("Portafolio de Tomás Ezequiel Carrió: backend, DevSecOps, ciberseguridad e IA aplicada."));
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", t("Backend, DevSecOps, ciberseguridad e IA aplicada."));
  }, [lang, t]);

  const valor = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);
export const useT = () => useContext(Ctx).t;
