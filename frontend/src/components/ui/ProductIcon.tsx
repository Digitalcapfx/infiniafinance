import {
  Baby, Briefcase, Building2, CalendarDays, GraduationCap, Home, Landmark, Leaf, Lock, PiggyBank, Store, Wallet, Wrench,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  piggy: PiggyBank, calendar: CalendarDays, lock: Lock, child: Baby, school: GraduationCap, store: Store,
  briefcase: Briefcase, building: Building2, leaf: Leaf, tools: Wrench, home: Home, bank: Landmark, wallet: Wallet,
};

export default function ProductIcon({ name, size = 26 }: { name: string; size?: number }) {
  const Icon = ICONS[name] ?? Wallet;
  return (
    <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-infinia-cyan-soft text-infinia-blue">
      <Icon size={size} aria-hidden />
    </span>
  );
}
