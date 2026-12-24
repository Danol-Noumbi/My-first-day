# BirthWeather

Le ciel du jour de votre naissance, à partir de la date, de la ville et (si connue) de l'heure.

## Développement

```bash
npm install
npm run dev
```

Vérifications : `npx tsc --noEmit`, `npm run lint`, `npm run build`.

## Déploiement (Vercel)

1. Importer le dépôt dans Vercel (réglages Next.js par défaut).
2. Définir `NEXT_PUBLIC_SITE_URL` avec l'adresse publique, sans barre finale.
3. Déployer. Cette variable est lue à la construction : redéployer après tout changement.

Aucune clé secrète n'est nécessaire.

## Données

- Météo : [Open-Meteo](https://open-meteo.com) (CC BY 4.0), réanalyse ERA5. Une reconstitution par modèle, pas une mesure en station.
- Disponibilité : du 1er janvier 1940 à environ cinq jours avant aujourd'hui.
- Villes : GeoNames. Carte : NASA Blue Marble, Natural Earth.
- L'API gratuite d'Open-Meteo est réservée à un usage non commercial.

## Vie privée

La date, l'heure, les coordonnées et le fuseau sont envoyés à la route météo. Le texte saisi pour la ville est envoyé au géocodage d'Open-Meteo. Le prénom reste sur l'appareil.