import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-infinia py-28 text-center">
      <p className="font-display text-6xl text-infinia-cyan">404</p>
      <h1 className="mt-6 text-2xl">Cette page est introuvable</h1>
      <div className="filet mx-auto mt-5" aria-hidden />
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/" className="btn-primary">Accueil</Link>
        <Link href="/contact" className="btn-outline">Nous contacter</Link>
      </div>
    </section>
  );
}
