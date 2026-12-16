export interface CookiePreferences {
  necessary: boolean;
  analytics: boolean;
  functional: boolean;
  consentedAt: string;
}

export function setCookie(name: string, value: string, days = 30) {
  if (typeof document === "undefined") return;
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax${secure}`;
}

export function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split("=")[1]) : null;
}

export function deleteCookie(name: string) {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax`;
}

export function getCookiePreferences(): CookiePreferences | null {
  const raw = getCookie("tbilisi_cookie_consent");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveCookiePreferences(prefs: Omit<CookiePreferences, "consentedAt">) {
  const data: CookiePreferences = {
    ...prefs,
    necessary: true,
    consentedAt: new Date().toISOString(),
  };
  setCookie("tbilisi_cookie_consent", JSON.stringify(data), 180);
  return data;
}