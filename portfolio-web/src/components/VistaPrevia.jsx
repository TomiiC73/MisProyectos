import { PreviewCard } from "@animate-ui/react/primitives/base-ui/preview-card";
import hechas from "../data/previews.json";

// Tarjeta con la vista previa de un link (Animate UI, "preview-card"), al pasar el mouse o llegar con
// el teclado. Las imágenes son capturas guardadas en public/previews: la variante "preview-link-card"
// se las pide a un servicio externo, que además no llega a las demos locales.
// imagen: nombre sin extensión; si no hay captura, la tarjeta muestra solo el texto.
// texto: lo que va al pie; por defecto, la dirección.
export default function VistaPrevia({ href, imagen, texto, className = "inline-block", children }) {
  const src = hechas.includes(imagen) ? `${import.meta.env.BASE_URL}previews/${imagen}.jpg` : null;
  const url = new URL(href, window.location.href);
  const externo = href.startsWith("#") ? {} : { target: "_blank", rel: "noopener noreferrer" };
  return (
    <PreviewCard.Root>
      <PreviewCard.Trigger delay={250} closeDelay={150} render={<span className={className} />}>
        {children}
      </PreviewCard.Trigger>
      <PreviewCard.Portal>
        <PreviewCard.Positioner side="top" sideOffset={8} collisionPadding={8} className="isolate z-[80]">
          <PreviewCard.Popup
            data-vista-previa
            render={<a href={href} {...externo} tabIndex={-1} aria-hidden="true" />}
            className="block w-80 origin-(--transform-origin) overflow-hidden rounded-lg border border-line-strong bg-raised shadow-[0_18px_40px_-16px_rgb(0_0_0/0.5)] outline-none"
          >
            {src && <img src={src} alt="" className="block aspect-[16/10] w-full object-cover object-top" />}
            <span className="block truncate px-3 py-2 font-mono text-[13px] text-fg/80">{texto ?? url.host + decodeURIComponent(url.pathname).replace(/\/$/, "")}</span>
          </PreviewCard.Popup>
        </PreviewCard.Positioner>
      </PreviewCard.Portal>
    </PreviewCard.Root>
  );
}
