/**
 * Motif d'identité de la charte (couverture) : réseau de points et symbole infini orange sur fond bleu.
 * Décoratif. À poser dans un parent « relative overflow-hidden » portant la classe `fond-identite` ;
 * le contenu voisin doit être « relative » pour rester au-dessus.
 */
export default function Motif({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`motif-identite pointer-events-none absolute inset-y-0 right-0 ${className}`} />;
}
