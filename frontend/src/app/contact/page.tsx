import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import ContactForm from "@/components/forms/ContactForm";
import PageHero from "@/components/ui/PageHero";
import SocialLinks from "@/components/layout/SocialLinks";
import { getAgencies, getSettings } from "@/lib/api";

export const metadata: Metadata = { title: "Contact", description: "Contactez Infinia Finance SA : téléphone, WhatsApp, e-mail ou formulaire." };

export default async function ContactPage() {
  const [settings, agencies] = await Promise.all([getSettings(), getAgencies()]);
  const wa = settings?.whatsapp?.replace(/\D/g, "");
  return (
    <>
      <PageHero eyebrow="Contact" title="Une question ? Parlons-en" crumbs={[{ label: "Contact" }]} />
      <section className="container-infinia grid gap-10 py-16 lg:grid-cols-3">
        <div className="space-y-4">
          {[
            { icon: Phone, l: "Téléphone", v: settings?.phone, href: `tel:${settings?.phone?.replace(/\s/g, "")}` },
            { icon: MessageCircle, l: "WhatsApp", v: settings?.whatsapp, href: wa ? `https://wa.me/${wa}` : undefined },
            { icon: Mail, l: "E-mail", v: settings?.email, href: `mailto:${settings?.email}` },
            { icon: MapPin, l: "Siège", v: settings?.address },
          ].filter((c) => c.v).map(({ icon: Icon, l, v, href }) => (
            <div key={l} className="card flex items-center gap-4 p-5">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-infinia-cyan-soft text-infinia-blue"><Icon size={20} aria-hidden /></span>
              <div><p className="text-xs uppercase tracking-widest text-slate-500">{l}</p>
                {href ? <a href={href} className="font-semibold text-infinia-blue hover:text-infinia-orange">{v}</a> : <p className="font-semibold">{v}</p>}</div>
            </div>
          ))}
          <div className="card p-5">
            <p className="text-xs uppercase tracking-widest text-slate-500">Suivez-nous</p>
            <SocialLinks settings={settings} withLabels className="mt-3" />
          </div>
          <Link href="/faq" className="btn-outline w-full">Consulter la FAQ</Link>
        </div>
        <div className="lg:col-span-2"><ContactForm agencies={agencies} /></div>
      </section>
    </>
  );
}
