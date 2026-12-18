import Image from "next/image";
import Link from "next/link";

/**
 * Logo officiel sur fond transparent (détouré depuis la charte).
 * Règle de la charte : toujours sur fond clair, jamais déformé ni recoloré.
 */
export default function Logo({ size = 64, priority = false }: { size?: number; priority?: boolean }) {
  return (
    <Link href="/" aria-label="Infinia Finance SA – accueil" className="inline-flex shrink-0">
      <Image
        src="/brand/logo-infinia.png"
        alt="Infinia Finance SA"
        width={Math.round(size * (852 / 762))}
        height={size}
        priority={priority}
        className="h-auto"
        style={{ width: Math.round(size * (852 / 762)) }}
      />
    </Link>
  );
}
