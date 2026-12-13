# Agence Funéraire de Dakar

Site vitrine mobile first (Next.js 15, Tailwind CSS v4), déployé sur Netlify (formulaire de demande via Netlify Forms). Ancienne version encore en ligne sur Vercel pendant la migration.

## Lancer en local
```bash
npm install
npm run dev
```

## Où modifier quoi
- Coordonnées, formules, étapes du guide, FAQ : `src/lib/site.ts`
- Logo du site : `public/logo.svg` et `public/logo-blanc.svg` (sources dans le dossier « logo/final » du projet)
- Favicon (icône de l'onglet et des résultats Google) : voir la section « Favicon » plus bas
- Couleurs et polices : `src/app/globals.css` (bloc `@theme`)
- URL de production (SEO, sitemap) : `site.url` dans `src/lib/site.ts`

## Favicon
Next.js génère lui-même les balises `<link rel="icon">` à partir des fichiers placés dans `src/app/` (aucun code à écrire) :
- `favicon.ico` : 48, 32 et 16 px (le 48 px en premier). Google exige une favicon carrée d'au moins 48 x 48 px (idéalement un multiple de 48).
- `icon1.png` : 192 x 192 px, version la plus nette pour Google et Android.
- `icon2.svg` : version vectorielle pour les navigateurs récents.
- `apple-icon.png` : 180 x 180 px pour l'écran d'accueil iPhone.

Pour changer le logo, garder ces noms et ces tailles. Les PNG et l'ICO se régénèrent à partir de `icon2.svg` (rendu à 16, 32, 48 et 192 px). Ne pas bloquer ces fichiers dans `src/app/robots.ts`.

## Pages
Accueil, Formules (`/services`), Démarches, Diaspora, Demande de prise en charge (envoi via Netlify Forms, déclaré dans `public/__forms.html`, ou WhatsApp), Contact + FAQ.

## Hébergement Netlify
- Production : https://agencefunerairedakar.com (domaine Cloudflare, DNS only : A @ 75.2.60.5, CNAME www vers agencefunerairedakar.netlify.app ; adresse technique https://agencefunerairedakar.netlify.app) (déploiement auto à chaque push sur `main`, aperçu automatique pour chaque PR).
- Formulaire `demande-devis` : déclaré dans `public/__forms.html` (à mettre à jour si on ajoute un champ). Détection des formulaires activée dans Project configuration > Forms.
- Réception des demandes : Netlify > Forms > Form notifications > e-mail vers agencefunerairedakar@gmail.com. Les demandes sont aussi consultables dans l'onglet Forms.
