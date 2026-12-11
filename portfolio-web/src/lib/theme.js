// Tema claro/oscuro. El estado vive en la clase "dark" de <html> (la fija un
// script en index.html antes de pintar) y se recuerda en localStorage.
import { useSyncExternalStore } from "react";

const KEY = "theme";
let timer;

export function getTheme() {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export function setTheme(theme) {
  const root = document.documentElement;
  root.classList.add("theme-anim"); // fundido de colores (ver index.css)
  root.classList.toggle("dark", theme === "dark");
  try {
    localStorage.setItem(KEY, theme);
  } catch {}
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#121110" : "#f6f2e9");
  clearTimeout(timer);
  timer = setTimeout(() => root.classList.remove("theme-anim"), 750);
  window.dispatchEvent(new Event("themechange"));
}

const escuchar = (avisar) => {
  window.addEventListener("themechange", avisar);
  return () => window.removeEventListener("themechange", avisar);
};
export const useTheme = () => useSyncExternalStore(escuchar, getTheme);
