import Brand from "./Brand";

// Monograma "TC" de la marca personal.
export default function Logo({ height = 26 }) {
  return <Brand variant="monograma" height={height} decorative />;
}
