# Journal d'avancement

## 2026-12-05
- Audit : backend métier existant (missions, candidatures, collaborations, livrables, portfolio, financement simulé), qui est transactionnel, utilise des verrous de ligne et gère l'idempotence. Il n'y avait aucune page sauf la page par défaut de Next.
- `npx next typegen` corrige l'erreur `LayoutProps`. `npm run typecheck` et `npm run lint` donnent 0 erreur.
- Ajout de `lucide-react`.
- Bloquant : `DATABASE_URL` vide dans `.env.local`.

## 2026-12-05 (suite) — interrompu par la limite d'usage
Fait (compilé, `npm run typecheck` à 0 erreur, **rien testé contre la BDD**, car `DATABASE_URL` est vide) :
- Schéma étendu : prestations, demandes, abonnements, notifications, recommandations, collaboration à source exclusive. Migration `drizzle/0001_*.sql` générée, non appliquée.
- Couche métier : `src/server/services.ts`, `account.ts`, `shared.ts`, notifications et recommandation proposée dans `commands.ts`, plans centralisés dans `src/lib/plans.ts`.
- Server actions : `src/app/actions/{missions,services,account}.ts`.
- Design system dark noir/rouge (`globals.css`), composants UI, en-tête et menu mobile, pied de page.
- Pages : accueil, connexion, inscription, /missions et détail, /prestations et détail, /talents et détail, /associations, /organisations/[id], /tarifs, /legal, 404, erreur, /espace (vue d'ensemble), /espace/missions (liste, nouvelle, gestion), /espace/collaborations (liste, détail).

Reste : pages espace candidatures, prestations (liste et création), demandes, carriere, financements, abonnement, notifications, profil (la sidebar y pointe déjà, elles renvoient 404). Puis seed, `next build`, tests unitaires et E2E, déploiement.

## 2026-12-05 (reprise)
- Ajout des 8 pages manquantes de l'espace connecté : candidatures, prestations (liste et création), demandes, vue carrière, financements, abonnement, notifications, profil.
- `scripts/seed.ts` : jeu de données déterministe, fictif et non destructif. `docs/DEMO.md` liste les comptes.
- Vérifications réelles : `npm run typecheck` OK, `npm run lint` OK (1 warning hérité), `npm test` 11/11, `next build` OK (30 routes, compilé avec une URL de BDD factice, aucune connexion).
- Toujours bloqué : `DATABASE_URL` vide. Aucun parcours n'a été exécuté contre Neon et aucune page n'a été inspectée dans un navigateur.

## 2026-12-05 (base connectée)
- Connexion Neon vérifiée. Migrations 0000 et 0001 appliquées. Seed appliqué, puis relancé sans aucune modification.
- Contrôles de cohérence SQL : 0 mission financée dont le total diffère du budget, 0 collecte au-delà de son objectif.
- Smoke test HTTP : routes publiques en 200, `/espace` en 307 hors connexion, 404 sur une URL inconnue, mauvais mot de passe en 401. Les pages réservées à un autre rôle redirigent (307).
- Playwright : 7/7 E2E en local (A don de compétences, B prestation, C financement et dépassement refusé, C bis idempotence, D quota, downgrade et premium, E isolation entre comptes, F persistance).
- Corrections issues des tests : annonces `role="status"` quand une action remplace un formulaire par un état, débordement mobile de l'espace connecté (`min-w-0`). Plus aucun débordement de 320 à 1440 px.
- Problème ouvert : les E2E écrivent dans la base de démo (missions « [E2E] » visibles). Il faut une branche Neon de test ou un nettoyage.
- Pas encore fait : déploiement Vercel, audit axe et lecteur d'écran, rate limiting applicatif (hors Better Auth), README.
