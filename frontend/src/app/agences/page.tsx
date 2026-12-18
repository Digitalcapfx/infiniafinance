import { Clock, MapPin, Navigation, Phone } from "lucide-react";
import type { Metadata } from "next";

import EmptyState from "@/components/ui/EmptyState";
import PageHero from "@/components/ui/PageHero";
import { getAgencies } from "@/lib/api";

export const metadata: Metadata = { title: "Nos agences", description: "Annuaire et localisation des agences Infinia Finance SA au Cameroun." };

export default async function AgencesPage() {
  const agencies = await getAgencies();
  const cities = Array.from(new Set(agencies.map((a) => a.city)));
  return (
    <>
      <PageHero eyebrow="Réseau" title="Une agence près de votre marché" crumbs={[{ label: "À propos", href: "/a-propos" }, { label: "Agences" }]} />
      <section className="container-infinia py-16">
        {agencies.length === 0 && <EmptyState message="La liste des agences sera bientôt disponible." />}
        {cities.map((city) => (
          <div key={city} className="mb-12">
            <h2 className="mb-5 text-xl">{city}</h2>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {agencies.filter((a) => a.city === city).map((a) => (
                <div key={a.id} className="card flex flex-col p-6">
                  {a.is_head_office && <span className="mb-3 w-fit rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-infinia-orange">Siège</span>}
                  <h3 className="text-base">{a.name}</h3>
                  <ul className="mt-4 flex-1 space-y-2 text-sm text-infinia-anthracite">
                    <li className="flex gap-2"><MapPin size={16} className="mt-0.5 shrink-0 text-infinia-cyan" aria-hidden />{a.address}{a.district && `, ${a.district}`}</li>
                    <li className="flex gap-2"><Phone size={16} className="mt-0.5 shrink-0 text-infinia-cyan" aria-hidden /><a href={`tel:${a.phone.replace(/\s/g, "")}`} className="-my-2 inline-flex min-h-10 items-center hover:text-infinia-orange">{a.phone}</a></li>
                    <li className="flex gap-2"><Clock size={16} className="mt-0.5 shrink-0 text-infinia-cyan" aria-hidden />{a.opening_hours}</li>
                  </ul>
                  {a.latitude && a.longitude && (
                    <a target="_blank" rel="noopener noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${a.latitude},${a.longitude}`}
                      className="btn-outline mt-5 !py-2"><Navigation size={16} aria-hidden /> Itinéraire</a>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
