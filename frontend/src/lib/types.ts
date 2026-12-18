export interface SiteSettings {
  slogan: string;
  hero_title: string;
  hero_subtitle: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  opening_hours: string;
  whatsapp_channel: string;
  facebook: string;
  tiktok: string;
  instagram: string;
  linkedin: string;
  legal_notice: string;
}

export interface KeyFigure {
  label: string;
  value: string;
}

interface BaseProduct {
  id: number;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  advantages: string[];
  target: string;
  icon: string;
  image: string | null;
}

export interface SavingsProduct extends BaseProduct {
  conditions: string;
  min_deposit: number;
  interest_rate: string;
  duration: string;
  withdrawals: string;
}

export interface CreditProduct extends BaseProduct {
  eligibility: string;
  min_amount: number;
  max_amount: number;
  min_duration: number;
  max_duration: number;
  interest_rate: string;
  fees_rate: string;
  guarantees: string;
  required_documents: string[];
}

export interface Article {
  title: string;
  slug: string;
  category: { name: string; slug: string };
  excerpt: string;
  cover: string | null;
  author_name: string;
  published_at: string;
  content?: string;
}

export interface Partner {
  id: number;
  name: string;
  kind: "transfert" | "institution" | "paiement";
  logo: string | null;
  url: string;
}

export interface Agency {
  id: number;
  name: string;
  city: string;
  district: string;
  address: string;
  phone: string;
  email: string;
  opening_hours: string;
  latitude: string | null;
  longitude: string | null;
  is_head_office: boolean;
}

export interface FAQItem {
  id: number;
  question: string;
  answer: string;
  topic: string;
  topic_label: string;
}

export interface HomeData {
  settings: SiteSettings;
  key_figures: KeyFigure[];
  savings: SavingsProduct[];
  credits: CreditProduct[];
  articles: Article[];
  partners: Partner[];
}

export interface Simulation {
  amount: number;
  duration: number;
  annual_rate: number;
  monthly_payment: number;
  total_interest: number;
  fees: number;
  total_cost: number;
  total_repaid: number;
  schedule: { mois: number; mensualite: number; interets: number; capital: number; restant_du: number }[];
  disclaimer: string;
}

export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  role: "client" | "agent" | "admin";
  client_number: string;
  date_joined: string;
}

export interface StatusStep {
  status: string;
  status_label: string;
  comment: string;
  created_at: string;
}

export interface MyRequest {
  reference: string;
  status: string;
  status_label: string;
  client_message: string;
  created_at: string;
  history: StatusStep[];
  product_name?: string;
  amount?: number;
  duration?: number;
  account_type?: string;
}

export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
