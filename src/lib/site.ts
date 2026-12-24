/** Adresse publique du site, reprise sur la carte et dans les liens partagés. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://myfirstday-three.vercel.app/"
).replace(/\/+$/, "");

export const SITE_HOST = SITE_URL.replace(/^https?:\/\//, "");