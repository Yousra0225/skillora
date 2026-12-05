# Démonstration

Toutes les données de démo sont **fictives** : les noms de personnes contiennent « Démo- » et ceux des organisations « (fictif) ». Les financements et abonnements sont **simulés** : aucun paiement réel n'a lieu.

## Préparer la base
```bash
npm run db:migrate   # applique drizzle/0000 et 0001 sur Neon
npm run db:seed      # non destructif : s'arrête si le compte de référence existe déjà
```

## Comptes (mot de passe commun : `demo-skilldonation-2026`)
| Rôle | Email | Particularité |
|---|---|---|
| Association | asso@demo.skilldonation.test | vérifiée (simulation), missions publiées, livrables à valider |
| Professionnel Free | pro@demo.skilldonation.test | plan Free, quotas visibles |
| Professionnel Premium | premium@demo.skilldonation.test | plan Premium, vue carrière |
| Entreprise Discover | entreprise@demo.skilldonation.test | financement, frais de 5 % |
| Autres | pro2…pro19, asso1…asso7, entreprise1…entreprise4 @demo.skilldonation.test | entreprise1 a le plan Connect, entreprise2 le plan Impact |

Contenu du dataset : 20 professionnels, 8 associations, 5 entreprises, 25 prestations, 30 missions. Parmi les missions : 12 dons de compétences, 8 en collecte partielle et 10 financées à 100 %. On y trouve aussi des candidatures en attente, des collaborations en cours, livrées ou validées, des portfolios et des recommandations approuvées ou à relire.

## Parcours conseillés (3 à 5 min)
1. **Financement** : connecté en entreprise, ouvrir une mission « À financer » puis « Compléter ». La mission passe en « Financée » et les candidatures s'ouvrent.
2. **Don de compétences** : connecté en association, publier un besoin. Connecté en pro, candidater. En association, accepter, ce qui crée la collaboration. En pro, déposer un lien. En association, valider. Le portfolio est enrichi et une recommandation est proposée.
3. **Prestation** : connecté en association, demander une prestation. En pro, Espace › Demandes reçues › Accepter.
4. **Quota** : connecté en pro Free, publier une 4e prestation, ce qui est refusé. Activer Premium (simulation), puis réessayer.

## Limites à annoncer honnêtement
- Pas d'email : la vérification d'email et la récupération de mot de passe ne sont pas disponibles.
- La vérification des associations est simulée (`DEMO_AUTO_VERIFY`).
- Contact recruteur, alertes email, exports et projets multi-besoins sont prévus et non implémentés.
- Les livrables sont des liens HTTPS : aucun fichier n'est téléversé.
