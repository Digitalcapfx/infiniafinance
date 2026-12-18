export default function SectionTitle({
  eyebrow,
  title,
  intro,
  center = false,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  center?: boolean;
}) {
  return (
    <div className={`mb-10 max-w-3xl ${center ? "mx-auto text-center" : ""}`}>
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      <h2 className="text-2xl leading-snug sm:text-3xl">{title}</h2>
      <div className={`filet mt-4 ${center ? "mx-auto" : ""}`} aria-hidden />
      {intro && <p className="mt-5 text-base leading-relaxed text-infinia-anthracite">{intro}</p>}
    </div>
  );
}
