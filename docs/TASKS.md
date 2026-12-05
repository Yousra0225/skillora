# Skillora — tableau des tâches

Objectif : MVP fonctionnel et démontrable (hackathon 32 h, solo).
Statuts : TODO / DOING / BLOCKED / VERIFIED. VERIFIED exige une preuve réelle (commande, navigateur, BDD).
Référence métier : `docs/PRODUCT.md` (le PRD « PRODUCT_REQUIREMENTS.md » cité dans le prompt maître). Direction artistique : mode clair par défaut (papier blanc cassé, encre noire, accent rouge), décidé après le test en ligne du 2026-12-05.

## Bloquants
| ID | Bloquant | Action requise |
|---|---|---|
| B1 | ~~`DATABASE_URL` vide~~ : résolu le 2026-12-05 | — |
| B2 | URL de déploiement inconnue | Déploiement après vérification locale |

## P0 — parcours démontrables
| ID | Tâche | Statut | Critère d'acceptation | Preuve |
|---|---|---|---|---|
| T01 | Audit repo, typecheck, lint | VERIFIED | `tsc` et `eslint` à 0 erreur | `npm run typecheck`, `npm run lint` |
| T02 | Route Better Auth `/api/auth/[...all]` | VERIFIED | inscription et connexion par l'UI | |
| T03 | Design system clair, accent rouge (tokens, boutons, champs, statuts, cartes) | VERIFIED (captures 1440/390, 0 débordement) | contrastes AA calculés, rayon 4 px | |
| T04 | Schéma : prestations, demandes, abonnements, notifications, recommandations | VERIFIED (migrations 0000 et 0001 appliquées sur Neon) | migration générée et appliquée | |
| T05 | Connexion Neon + migrations | VERIFIED | `select 1` puis `db:migrate` OK | |
| T06 | Inscription / connexion par rôle, redirection `/espace` | TODO | AC01, AC02 | |
| T07 | Landing alimentée par la BDD | TODO | aucun chiffre codé en dur | |
| T08 | Catalogue missions : filtres, pagination, détail | TODO | AC04, AC15 | |
| T09 | Publication de mission (association) | TODO | brouillon + publication | |
| T10 | Candidature, acceptation, collaboration | TODO | AC06, AC10 | |
| T11 | Livrable, correction, validation, portfolio | TODO | AC07, AC08 | |
| T12 | Recommandation proposée puis approuvée | TODO | AC09 | |
| T13 | Financement simulé, idempotent, passage à `secured` | TODO | AC11, AC12, AC13 | |
| T14 | Prestations offertes, demande, acceptation | TODO | AC05 | |
| T15 | Abonnements simulés et quotas serveur | TODO | AC03, AC14 | |
| T16 | Notifications persistantes | TODO | lecture individuelle et globale | |
| T17 | Seed fictif reproductible, comptes de démo | VERIFIED (2e exécution : aucune modification) | `npm run db:seed` deux fois sans doublon | |
| T18 | Dashboards par rôle | TODO | indicateurs calculés en BDD | |
| T19 | Tests unitaires des règles et E2E des parcours A à F | VERIFIED en local (11 unitaires, 7 E2E Playwright) | | |
| T21 | Pages UI de toutes les fonctionnalités P0 | DOING (30 routes, `next build` OK, non testées avec BDD) | | | |
| T20 | Build + déploiement Vercel + smoke test | TODO | parcours réel sur l'URL déployée | |

## P1
Projets multi-besoins, messagerie, recherche avancée, opportunités entreprise, exports, vue carrière Premium avancée, alertes email.

## P2
Paiements réels, programmes sponsorisés, i18n complète, vérification documentaire, multi-membres.

## Décisions et hypothèses
- D1 : nom produit **Skillora** (comme le dépôt), centralisé dans `src/lib/brand.ts`. Les emails de démo gardent le domaine `demo.skilldonation.test` déjà présent en base.
- D2 : Prettier n'est pas ajouté. ESLint suffit et un reformatage global brouillerait les diffs.
- D3 : pas de shadcn/ui. Les composants maison en CSS restent légers et accessibles. Les icônes viennent de Lucide.
- D4 : un seul champ `name` (nom affiché). Prénom et nom séparés sont reportés en P1.
- D5 : email transactionnel absent, donc vérification d'email et réinitialisation de mot de passe désactivées. C'est indiqué dans l'UI.
- D6 : vérification des organisations simulée (`DEMO_AUTO_VERIFY=true`) et signalée comme telle.
- D8 : hors connexion, Missions / Prestations / Associations / Talents sont des pages de présentation (3 associations en aperçu) qui invitent à s'inscrire. L'annuaire des talents est réservé aux entreprises Connect/Impact ; les fiches talent restent lisibles par les associations (examen des candidatures). Photos Unsplash, crédits dans `public/images/CREDITS.md`.
- D7 : financement et abonnements simulés, marqués `is_simulated`, et la mention « Financement simulé — mode démonstration » est affichée.
