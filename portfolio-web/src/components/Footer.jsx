import { profile } from "../data/profile";
import Brand from "./Brand";

export default function Footer() {
  return (
    <footer className="border-t border-line py-8">
      <div className="wrap label flex flex-col items-start justify-between gap-3 text-fg/45 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-3">
          <Brand variant="wordmark" height={34} className="opacity-80" />
          <p>© {new Date().getFullYear()} {profile.name}</p>
        </div>
        <p>React · Tailwind · framer-motion · Lenis</p>
      </div>
    </footer>
  );
}
