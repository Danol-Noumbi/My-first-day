export interface Place {
  id: number;
  name: string;
  country: string;
  countryCode: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  /** Fuseau IANA, ex. "Africa/Douala". */
  timezone: string;
}

export interface BirthInput {
  /** Date civile locale, "YYYY-MM-DD". */
  date: string;
  /** Heure civile locale "HH:mm", ou null si inconnue. */
  time: string | null;
  place: Place;
}