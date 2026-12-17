import { getCookie, setCookie } from "./cookies";

export type Lang = "ka" | "en";

export function getSavedLang(): Lang {
  const saved = getCookie("tbilisi_lang");
  return saved === "ka" ? "ka" : "en";
}

export function saveLang(lang: Lang) {
  setCookie("tbilisi_lang", lang, 365);
}

export const translations = {
  ka: {
    // Auth Page
    hubTitle: "Tbilisi Citizen Hub",
    hubSubtitle: "მოქალაქეთა ციფრული პორტალი",
    systemActive: "სისტემა აქტიურია • 24/7",
    heroBadge: "ერთად შევცვალოთ ქალაქის გარემო უკეთესობისკენ",
    heroTitle1: "დააფიქსირე პრობლემა,",
    heroTitleHighlight: "აკონტროლე შედეგი",
    heroTitle2: "რეალურ დროში.",
    heroDesc:
      "შემოუერთდი თბილისის მოქალაქეთა პლატფორმას. გაიარე სწრაფი რეგისტრაცია, მონიშნე ინფრასტრუქტურული ხარვეზები უბნების მიხედვით, მიეცი ხმა პრიორიტეტულ საკითხებს და მიიღე განახლებები შესრულების სტატუსზე.",
    feat1Title: "11+ უბანი",
    feat1Desc: "ზუსტი ფილტრაცია თბილისის ყველა რაიონის მიხედვით",
    feat2Title: "ხმის მიცემა",
    feat2Desc: "მხარი დაუჭირე მნიშვნელოვან განცხადებებს ერთი კლიკით",
    feat3Title: "ლაივ სტატუსი",
    feat3Desc: "თვალი ადევნე განხილვისა და მოგვარების პროცესს",
    regHeading: "რეგისტრაცია",
    loginHeading: "ავტორიზაცია",
    regSub: "შეავსე მონაცემები პორტალზე შესასვლელად",
    loginSub: "შეიყვანე შენი ელ-ფოსტა და პაროლი",
    newAccountTab: "ახალი ანგარიში",
    loginTab: "შესვლა",
    fullNameLabel: "სახელი და გვარი",
    fullNamePlaceholder: "შეიყვანეთ სახელი და გვარი",
    emailLabel: "ელ-ფოსტა",
    passwordLabel: "პაროლი",
    passwordPlaceholder: "მინიმუმ 6 სიმბოლო",
    showPass: "ჩვენება",
    hidePass: "დამალვა",
    loadingText: "იტვირთება...",
    regSubmitBtn: "რეგისტრაცია და პორტალზე შესვლა",
    loginSubmitBtn: "შესვლა პორტალზე",
    genericError: "დაფიქსირდა შეცდომა",
    serverError: "სერვერთან დაკავშირება ვერ მოხერხდა",

    // Cookie Banner
    cookieTitle: "ჩვენ ვიყენებთ Cookie-ფაილებს",
    cookieDesc:
      "პორტალის გამართული მუშაობისთვის, ავტორიზაციის სესიის შესანახად და თქვენი უბნის ფილტრების დასამახსოვრებლად ვიყენებთ Cookie-ფაილებს.",
    hideSettings: "პარამეტრების დამალვა",
    settings: "პარამეტრები",
    necessaryOnly: "მხოლოდ აუცილებელი",
    acceptAll: "ყველას მიღება",
    necessaryTitle: "აუცილებელი",
    alwaysOn: "ყოველთვის ჩართული",
    necessaryDesc: "საჭიროა ავტორიზაციის ტოკენისა და უსაფრთხოებისთვის.",
    functionalTitle: "ფუნქციური",
    functionalDesc: "იმახსოვრებს თქვენს არჩეულ უბანს და პორტალის პარამეტრებს.",
    analyticsTitle: "ანალიტიკური",
    analyticsDesc: "გვეხმარება პორტალის მუშაობისა და სისწრაფის გაუმჯობესებაში.",
    saveChoice: "არჩევანის შენახვა",
  },
  en: {
    // Auth Page
    hubTitle: "Tbilisi Citizen Hub",
    hubSubtitle: "Digital Citizen Portal",
    systemActive: "System Online • 24/7",
    heroBadge: "Together let's improve our city environment",
    heroTitle1: "Report an issue,",
    heroTitleHighlight: "track the result",
    heroTitle2: "in real time.",
    heroDesc:
      "Join Tbilisi's citizen platform. Register in seconds, report infrastructure issues by district, upvote priority requests, and receive live status updates.",
    feat1Title: "11+ Districts",
    feat1Desc: "Accurate filtering across all districts of Tbilisi",
    feat2Title: "Upvoting",
    feat2Desc: "Support important reports with a single click",
    feat3Title: "Live Status",
    feat3Desc: "Follow the review and resolution progress",
    regHeading: "Create Account",
    loginHeading: "Sign In",
    regSub: "Fill in your details to enter the portal",
    loginSub: "Enter your email and password",
    newAccountTab: "Register",
    loginTab: "Sign In",
    fullNameLabel: "Full Name",
    fullNamePlaceholder: "Enter your full name",
    emailLabel: "Email Address",
    passwordLabel: "Password",
    passwordPlaceholder: "Minimum 6 characters",
    showPass: "Show",
    hidePass: "Hide",
    loadingText: "Loading...",
    regSubmitBtn: "Register & Enter Portal",
    loginSubmitBtn: "Sign In to Portal",
    genericError: "An error occurred",
    serverError: "Could not connect to the server",

    // Cookie Banner
    cookieTitle: "We use Cookies",
    cookieDesc:
      "We use cookies to ensure smooth portal operation, keep your login session active, and remember your district filters.",
    hideSettings: "Hide Settings",
    settings: "Settings",
    necessaryOnly: "Necessary Only",
    acceptAll: "Accept All",
    necessaryTitle: "Necessary",
    alwaysOn: "Always Active",
    necessaryDesc: "Required for authentication tokens and security.",
    functionalTitle: "Functional",
    functionalDesc: "Remembers your selected district and portal preferences.",
    analyticsTitle: "Analytics",
    analyticsDesc: "Helps us improve portal performance and speed.",
    saveChoice: "Save Preferences",
  },
} as const;

export const DISTRICT_LABELS: Record<string, { ka: string; en: string }> = {
  "ყველა უბანი": { ka: "ყველა უბანი", en: "All Districts" },
  "ვაკე": { ka: "ვაკე", en: "Vake" },
  "საბურთალო": { ka: "საბურთალო", en: "Saburtalo" },
  "დიდი დიღომი": { ka: "დიდი დიღომი", en: "Didi Dighomi" },
  "გლდანი": { ka: "გლდანი", en: "Gldani" },
  "ნაძალადევი": { ka: "ნაძალადევი", en: "Nadzaladevi" },
  "ისანი": { ka: "ისანი", en: "Isani" },
  "სამგორი": { ka: "სამგორი", en: "Samgori" },
  "მთაწმინდა": { ka: "მთაწმინდა", en: "Mtatsminda" },
  "კრწანისი": { ka: "კრწანისი", en: "Krtsanisi" },
  "ჩუღურეთი": { ka: "ჩუღურეთი", en: "Chugureti" },
  "დიდუბე": { ka: "დიდუბე", en: "Didube" },
};

export const CATEGORY_LABELS: Record<string, { ka: string; en: string }> = {
  "საგზაო ინფრასტრუქტურა": {
    ka: "საგზაო ინფრასტრუქტურა",
    en: "Road Infrastructure",
  },
  "გარე განათება": { ka: "გარე განათება", en: "Street Lighting" },
  "წყალმომარაგება / სანიაღვრე": {
    ka: "წყალმომარაგება / სანიაღვრე",
    en: "Water Supply / Drainage",
  },
  "დასუფთავება / ნარჩენები": {
    ka: "დასუფთავება / ნარჩენები",
    en: "Cleaning / Waste",
  },
  "გამწვანება / სკვერები": {
    ka: "გამწვანება / სკვერები",
    en: "Greenery / Parks",
  },
  "საზოგადოებრივი ტრანსპორტი": {
    ka: "საზოგადოებრივი ტრანსპორტი",
    en: "Public Transport",
  },
  "სხვა": { ka: "სხვა", en: "Other" },
};