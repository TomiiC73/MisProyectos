import {
  ArrowRight,
  Calendar,
  Car,
  ChevronDown,
  CircleCheck,
  CircleHelp,
  Clock,
  FileText,
  MapPin,
  Pencil,
  Plane,
  Search,
  Tag,
  User,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { HTMLAttributes } from "react";

const ICONOS = {
  pin: MapPin,
  calendario: Calendar,
  reloj: Clock,
  auto: Car,
  buscar: Search,
  flecha: ArrowRight,
  chevron: ChevronDown,
  persona: User,
  editar: Pencil,
  etiqueta: Tag,
  avion: Plane,
  documento: FileText,
  ayuda: CircleHelp,
  ok: CircleCheck,
  rayo: Zap,
} satisfies Record<string, LucideIcon>;

export type NombreIcono = keyof typeof ICONOS;

export function Icono({
  nombre,
  tamano = 20,
  className = "",
}: { nombre: NombreIcono; tamano?: number } & HTMLAttributes<HTMLSpanElement>) {
  const Dibujo = ICONOS[nombre];
  return <Dibujo size={tamano} strokeWidth={1.9} aria-hidden="true" className={`icono-generado ${className}`} />;
}

export function Logo({ alto = 36, sobreAzul = false }: { alto?: number; sobreAzul?: boolean }) {
  return <img src={sobreAzul ? "/imagenes/logo-footer.png" : "/imagenes/logo.png"} alt="" height={alto} width={Math.round(alto * 1.5)} className="logo-app" />;
}
