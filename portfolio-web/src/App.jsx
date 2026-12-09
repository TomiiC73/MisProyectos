import { useLayoutEffect } from "react";
import NavBar from "./components/NavBar";
import Hero from "./components/Hero";
import About from "./components/About";
import Skills from "./components/Skills";
import Contact from "./components/Contact";
import TopTabs from "./components/TopTabs";
import Subte from "./components/subte/Subte";
import ProjectPage from "./components/ProjectPage";
import Footer from "./components/Footer";
import SmoothScroll from "./components/SmoothScroll";
import ScrollProgress from "./components/ScrollProgress";
import FondoDinamico from "./components/FondoDinamico";
import { useProjectsConfig } from "./lib/useProjectsConfig";
import { useRoute } from "./lib/useRoute";
import { useT } from "./lib/i18n";
import { profile } from "./data/profile";

export default function App() {
  const config = useProjectsConfig();
  const route = useRoute();
  const t = useT();

  // Cada vista empieza arriba. Un #ancla de la portada (contacto, inicio) lleva a su sección, y
  // "#/proyecto/<id>/demo" lleva directo a la demostración del proyecto.
  useLayoutEffect(() => {
    const ir = (id) =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          const el = id && document.getElementById(id);
          if (el) el.scrollIntoView();
          else window.scrollTo(0, 0);
        }),
      );
    if (route.page === "project" && route.demo) ir(`demo-${route.id}`);
    else if (route.page === "home" && route.anchor) ir(route.anchor);
    else window.scrollTo(0, 0);
  }, [route.page, route.id, route.anchor, route.demo]);

  return (
    <>
      <SmoothScroll />
      <FondoDinamico />
      <ScrollProgress />
      <NavBar />
      <div data-behind-menu className={`lg:pl-16 ${route.page === "project" ? "" : "pt-14 lg:pt-0"}`}>
      {route.page !== "project" && <TopTabs page={route.page} />}
      {route.page === "project" ? (
        <ProjectPage id={route.id} config={config} />
      ) : route.page === "stack" ? (
        <main>
          <h1 className="sr-only">{t("Stack")} · {profile.name}</h1>
          <Skills />
        </main>
      ) : route.page === "proyectos" ? (
        <main>
          <h1 className="sr-only">{t("Proyectos")} · {profile.name}</h1>
          <Subte config={config} />
        </main>
      ) : (
        <main>
          <Hero />
          <About />
          <Contact />
        </main>
      )}
      <Footer />
      </div>
    </>
  );
}
