export interface AppRoute {
  path: string;
  ka: string;
  en: string;
  category: "core" | "explore" | "community" | "info";
  descriptionKa: string;
  descriptionEn: string;
}

export const DISTRICT_SLUGS: Record<string, string> = {
  vake: "ვაკე",
  saburtalo: "საბურთალო",
  "didi-dighomi": "დიდი დიღომი",
  gldani: "გლდანი",
  nadzaladevi: "ნაძალადევი",
  isani: "ისანი",
  samgori: "სამგორი",
  mtatsminda: "მთაწმინდა",
  krtsanisi: "კრწანისი",
  chughureti: "ჩუღურეთი",
  didube: "დიდუბე",
};

export const CATEGORY_SLUGS: Record<string, string> = {
  waste: "დასუფთავება / ნარჩენები",
  parks: "გამწვანება / სკვერები",
  roads: "საგზაო ინფრასტრუქტურა",
  lighting: "გარე განათება",
  water: "წყალმომარაგება / სანიაღვრე",
  transport: "საზოგადოებრივი ტრანსპორტი",
  other: "სხვა",
};

export const APP_ROUTES: AppRoute[] = [
  {
    path: "/home",
    ka: "მთავარი პორტალი",
    en: "Home Portal",
    category: "core",
    descriptionKa: "ყველა რეპორტი და ფილტრები",
    descriptionEn: "All reports and live filters",
  },
  {
    path: "/explore",
    ka: "ყველა სექციის კატალოგი",
    en: "Explore Hub",
    category: "explore",
    descriptionKa: "უბნები, კატეგორიები და სერვისები ერთად",
    descriptionEn: "Browse districts, categories, and services",
  },
  {
    path: "/districts/saburtalo",
    ka: "უბნების გვერდები",
    en: "District Pages",
    category: "explore",
    descriptionKa: "მაგ: /districts/vake/open",
    descriptionEn: "Example: /districts/vake/open",
  },
  {
    path: "/categories/roads",
    ka: "კატეგორიების ჰაბი",
    en: "Categories Hub",
    category: "explore",
    descriptionKa: "მაგ: /categories/lighting",
    descriptionEn: "Example: /categories/lighting",
  },
  {
    path: "/leaderboard",
    ka: "ლიდერბორდი",
    en: "Leaderboard",
    category: "community",
    descriptionKa: "ყველაზე აქტიური მოქალაქეები",
    descriptionEn: "Top contributing citizens",
  },
  {
    path: "/services",
    ka: "სასწრაფო და ცხელი ხაზები",
    en: "City Services",
    category: "info",
    descriptionKa: "თბილისის მუნიციპალური ნომრები",
    descriptionEn: "Tbilisi emergency and municipal lines",
  },
  {
    path: "/partners",
    ka: "პარტნიორობა და რეკლამა",
    en: "Partners & Ads",
    category: "info",
    descriptionKa: "ბიზნესის განთავსება პორტალზე",
    descriptionEn: "Sponsor a district or service",
  },
  {
    path: "/changelog",
    ka: "განახლებები",
    en: "Changelog",
    category: "info",
    descriptionKa: "პლატფორმის ახალი ფუნქციები",
    descriptionEn: "Latest platform releases",
  },
  {
    path: "/rules",
    ka: "წესები და მოდერაცია",
    en: "Community Rules",
    category: "info",
    descriptionKa: "ქცევის კოდექსი და უსაფრთხოება",
    descriptionEn: "Guidelines for safe reporting",
  },
  {
    path: "/help",
    ka: "დახმარება / FAQ",
    en: "Help Center",
    category: "info",
    descriptionKa: "ხშირად დასმული კითხვები",
    descriptionEn: "Frequently asked questions",
  },
];