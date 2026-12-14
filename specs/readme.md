# Atelier Chêne & Fil - Idée de Projet

## Sources originales (référence, ne jamais modifier)

- Demande : ./specs/request.md
- Spec fournie : ./specs/original/spec.md
- Maquettes : ./mockups/home.webp

## Description

Site de démonstration pour un artisan menuisier fictif, « Atelier Chêne & Fil », atelier de menuiserie et d'agencement en bois massif situé à Nantes (France). Le site présente les réalisations passées de l'atelier (escaliers, cuisines, rangements, portes, mobilier, extérieur), explique la méthode de travail, et transforme les visiteurs en demandes de rendez-vous via un formulaire dédié. L'entreprise est fictive : chaque page affiche la mention « Site de démonstration — entreprise fictive », avec téléphone, email et adresse clairement fictifs. La maquette `home.webp` sert de référence visuelle pour la mise en page, la palette (crème, chêne, vert foncé) et l'ambiance.

## Technologies Requises

- Next.js 16 (App Router, Turbopack)
- React 19
- TypeScript
- Material UI 9 (isolé derrière une API neutre)
- next-intl 4 (i18n : français par défaut, anglais en seconde langue)
- Vitest (tests unitaires)
- Playwright (tests E2E)
- Storybook 10
- Node 24
- OpenRouter (assistant IA optionnel, lot 6)
- Netlify (déploiement, adaptateur OpenNext)

## Objectifs

- Créer un site vitrine bilingue (FR/EN) avec pages localisées : accueil, réalisations (liste + détail), savoir-faire, rendez-vous, mentions légales/confidentialité/cookies, 404.
- Implémenter un formulaire de demande de rendez-vous avec validation navigateur + serveur, honeypot anti-spam, limitation de débit, et mode démo (rien n'est envoyé ni stocké).
- Fournir 9 projets de démonstration couvrant toutes les catégories, en français et en anglais, avec images et textes alt.
- Respecter la maquette fournie (en-tête, hero pleine largeur, cartes projets, bloc rendez-vous, pied de page vert foncé) tout en appliquant les priorités textuelles de la spec (thème clair/sombre, contrastes WCAG AA, accessibilité).
- Produire un SEO complet (hreflang, canonical, sitemap, données structurées HomeAndConstructionBusiness/BreadcrumbList/CreativeWork, Open Graph) tout en servant du noindex sur le déploiement de démo.
- Construire par lots (1 à 6), chaque lot étant vérifiable indépendamment.
