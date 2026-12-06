import { useLayoutEffect, useRef } from "react";
import NavBar from "./components/NavBar";
import Hero from "./components/Hero";
import About from "./components/About";
import Skills from "./components/Skills";
import Contact from "./components/Contact";
import ProjectIndex from "./components/ProjectIndex";
import ProjectPage from "./components/ProjectPage";
import Footer from "./components/Footer";
import SmoothScroll from "./components/SmoothScroll";
import ScrollProgress from "./components/ScrollProgress";
import { projects } from "./projects";
import { useProjectsConfig } from "./lib/useProjectsConfig";
import { useRoute } from "./lib/useRoute";

export default function App() {
  const config = useProjectsConfig();
  const route = useRoute();
  const last = useRef(null);

  // Al abrir un proyecto, arriba de todo. Al volver a la portada (o al abrirla
  // con un #ancla), ir a la sección pedida.
  useLayoutEffect(() => {
    const cameFromProject = last.current === "project";
    const firstLoad = last.current === null;
    if (route.page === "project") {
      window.scrollTo(0, 0);
    } else if (cameFromProject || (firstLoad && route.anchor)) {
      requestAnimationFrame(() => {
        const el = route.anchor && document.getElementById(route.anchor);
        if (el) el.scrollIntoView();
        else window.scrollTo(0, 0);
      });
    }
    last.current = route.page;
  }, [route.page, route.id, route.anchor]);

  return (
    <>
      <SmoothScroll />
      <ScrollProgress />
      <NavBar />
      <div data-behind-menu className="lg:pl-16">
      {route.page === "project" ? (
        <ProjectPage id={route.id} config={config} />
      ) : (
        <main>
          <Hero projectCount={projects.length} />
          <About />
          <Skills />
          <Contact />
          <ProjectIndex />
        </main>
      )}
      <Footer />
      </div>
    </>
  );
}
