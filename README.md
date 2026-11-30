# Agence Funéraire de Dakar

Site vitrine mobile first (Next.js 15, Tailwind CSS v4), déployé sur Netlify (formulaire de demande via Netlify Forms). Ancienne version encore en ligne sur Vercel pendant la migration.

## Lancer en local
```bash
npm install
npm run dev
```

## Où modifier quoi
- Coordonnées, formules, étapes du guide, FAQ : `src/lib/site.ts`
- Logo (provisoire) : remplacer `public/logo.svg` et `src/app/icon.svg` par le logo final
- Couleurs et polices : `src/app/globals.css` (bloc `@theme`)
- URL de production (SEO, sitemap) : `site.url` dans `src/lib/site.ts`

## Pages
Accueil, Formules (`/services`), Démarches, Diaspora, Demande de prise en charge (envoi via Netlify Forms, déclaré dans `public/__forms.html`, ou WhatsApp), Contact + FAQ.

## Hébergement Netlify
- Production : https://agencefunerairedakar.com (domaine Cloudflare, DNS only : A @ 75.2.60.5, CNAME www vers agencefunerairedakar.netlify.app ; adresse technique https://agencefunerairedakar.netlify.app) (déploiement auto à chaque push sur `main`, aperçu automatique pour chaque PR).
- Formulaire `demande-devis` : déclaré dans `public/__forms.html` (à mettre à jour si on ajoute un champ). Détection des formulaires activée dans Project configuration > Forms.
- Réception des demandes : Netlify > Forms > Form notifications > e-mail vers agencefunerairedakar@gmail.com. Les demandes sont aussi consultables dans l'onglet Forms.
