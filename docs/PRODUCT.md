# Skillora — Product Requirements Document
Version 1.0 • Spécification de référence • MVP hackathon et vision cible

## 1. Vision et principes
**Le talent crée de l’impact. L’impact révèle le talent.** Skillora est une marketplace internationale de prestations professionnelles solidaires : les associations obtiennent des compétences, les professionnels offrent des prestations courtes et construisent une expérience vérifiable, les entreprises et particuliers financent des missions rémunérées. Le produit n'est ni un portail de bénévolat généraliste ni une plateforme de mise à disposition de salariés. La différenciation recherchée combine catalogue de services façon Fiverr, besoins associatifs, financement ciblé et portfolio d’impact vérifié. Cette différenciation et la volonté de payer restent à valider commercialement.

### Objectifs
- Association : réduire les obstacles financiers à la réalisation de projets et obtenir des livrables utilisables.
- Professionnel, notamment junior : contribuer librement, acquérir une expérience réelle, développer son portfolio et accéder à des missions rémunérées.
- Entreprise : financer des résultats concrets, documenter son engagement, découvrir des talents consentants et recruter.
- Particulier : soutenir un besoin précis sans obligation de créer un profil professionnel complet.
- Plateforme : revenus récurrents B2B et professionnels, frais de coordination transparents et programmes sponsorisés ultérieurs.

### Périmètre et priorités
P0 = indispensable pour la démonstration ; P1 = après P0 si temps disponible ; P2 = production/évolution. Aucun bouton inactif présenté comme fonctionnel. Les fonctionnalités non réalisées sont masquées ou explicitement annoncées. P0 : authentification, trois rôles, profils, catalogue, publication des besoins et services, candidatures/demandes, sélection, collaboration, livraison, validation, portfolio, financement et abonnement simulés mais persistants, permissions serveur, déploiement. P1 : projets multi-besoins, notifications enrichies, messagerie, recherche avancée, opportunités entreprise, exports. P2 : paiements réels, programmes sponsorisés, internationalisation complète, vérification documentaire avancée, gestion multi-membres. Hors périmètre : mécénat de salariés, intercontrat, matériel, bénévolat généraliste, IA obligatoire.

## 2. Identité, comptes et autorisations
### AUTH-01 — Compte commun (P0)
Champs : identifiant UUID, prénom, nom, email normalisé unique, mot de passe géré par bibliothèque d’authentification (jamais stocké en clair), rôle principal PROFESSIONAL/ASSOCIATION/COMPANY, langue, fuseau horaire, pays, avatar facultatif, date de création, date de mise à jour, état email vérifié, état actif/suspendu/supprimé, version des CGU et date d’acceptation, préférences de notification. Téléphone facultatif privé ; aucune date de naissance ni adresse personnelle obligatoire. Un utilisateur individuel peut donner financièrement sans compléter ses compétences. Le rôle est choisi à l’inscription et ne peut pas être modifié via un champ client arbitraire. Les organisations sont des entités séparées de leurs représentants. MVP : un administrateur par organisation ; cible : membres et invitations. Administrateur plateforme distinct, non sélectionnable à l’inscription.

Inscription : validation des champs, consentement CGU distinct des communications marketing, email de vérification, onboarding adapté au rôle, redirection vers dashboard. Connexion, déconnexion, récupération du mot de passe avec jeton expirant à usage unique, invalidation des sessions après changement sensible, modification de profil, changement d’email avec nouvelle vérification, export et suppression du compte. Erreurs de connexion génériques pour limiter l’énumération des comptes. Limiter les tentatives. Si email transactionnel indisponible en démo, documenter le mode local et ne pas prétendre qu’il est envoyé. Les comptes seed sont fictifs.

### PROF-01 — Profil professionnel (P0)
Prénom/nom publics selon préférence, titre professionnel, bio (1000 caractères), catégorie métier principale, catégories secondaires selon plan, compétences structurées, niveau junior/intermédiaire/senior autodéclaré, langues et niveaux, pays/ville facultative, disponibilité (heures/semaine, dates), remote/hybride/présentiel, causes préférées, liens portfolio/GitHub/LinkedIn facultatifs, expérience et formation facultatives, visibilité du profil et consentement au contact recruteur. Email et téléphone privés. Le profil incomplet peut naviguer et financer ; publication et candidature nécessitent email vérifié, titre, catégorie et compétences pertinentes. Ne pas confondre catégorie métier et cause sociale. Proposition configurable : Free 1 catégorie métier, Premium 3 ; Free 10 compétences, Premium 30 ; causes préférées jusqu’à 5 pour tous. Un développeur peut sélectionner frontend/backend dans sa catégorie sans acheter un abonnement. Les catégories structurent les offres, sans interdire arbitrairement une candidature pertinente hors catégorie. Au downgrade, demander de choisir la catégorie active ; conserver les historiques et missions existantes.

### ORG-01 — Association (P0)
Représentant : champs communs, fonction et autorité déclarée. Organisation : nom officiel, nom public, description, logo, pays, ville, adresse administrative privée si nécessaire, site, email de contact, téléphone facultatif, identifiant légal adapté au pays (RNA/SIREN si applicable), causes, bénéficiaires décrits sans données identifiantes, zone d’intervention, taille facultative, statut de vérification pending/verified/rejected, documents privés en production. Profil public : mission, causes, besoins, projets, résultats, partenaires autorisés. Publication soumise à vérification (administrateur ou associations seed vérifiées). Rejet motivé et possibilité de correction. Ne pas présenter une vérification fictive comme contrôle légal réel.

### ORG-02 — Entreprise (P0)
Représentant : champs communs, poste. Organisation : raison sociale, nom commercial, secteur, taille facultative, pays, ville, identifiant légal si applicable, site, logo, description, causes soutenues, email professionnel, contact facturation privé, statut de vérification. Profil public : engagements, financements confirmés, résultats, partenaires consentants. Financement autorisé après contrôles adaptés ; recrutement et contact soumis au plan et au consentement du talent. Pas de mise à disposition de salariés.

### RBAC-01 — Matrice d’accès
Visiteur : lire les pages publiques, consulter les projets à financer et contribuer via parcours invité en cible (P0 compte requis si nécessaire). Professionnel : gérer son profil/services/candidatures, livrer ses propres collaborations, financer. Association : gérer uniquement ses besoins/projets, recevoir des services, sélectionner, valider. Entreprise : financer, consulter les profils publics, fonctionnalités commerciales selon plan. Admin : modérer/vérifier/suspendre avec journal d’audit. Les contrôles de propriété, rôle, plan, état et consentement sont effectués sur chaque opération serveur, y compris accès direct par URL/API. Refuser par défaut ; aucune confiance dans les identifiants ou prix transmis par le client.

## 3. Taxonomies et catalogue public
### CAT-01 (P0)
Catégories métier initiales : développement web/mobile, design graphique/UX, communication/marketing, rédaction/traduction, data/IT, gestion/administration, finance/comptabilité, formation, autres (modéré). Compétences rattachées à une catégorie ; tags contrôlés, synonymes ultérieurs. Causes : éducation, santé, handicap/accessibilité, environnement, précarité, inclusion, culture, solidarité internationale, autres. Les métiers réglementés nécessitent des contrôles spécifiques avant ouverture en production.

### CAT-02 (P0)
Navigation publique : accueil, missions, prestations offertes, talents, associations, tarifs, connexion/inscription. Un seul catalogue de missions et une seule URL canonique par mission. Filtres : catégorie, compétence, cause, pays, remote, durée, type, statut, recherche texte ; tri récent/pertinence ; pagination serveur, états vide/chargement/erreur, filtres réinitialisables et URL partageable. Cartes : titre, association, catégorie, durée, localisation, statut, rémunération ou budget prévisionnel, progression de collecte si applicable. Détail : description, objectif, livrables, compétences, dates, modalités, association, état, actions autorisées. Les informations de collecte sont publiques pour permettre les dons ; la vue carrière anticipée, les filtres dédiés et alertes de futures missions sont Premium. Ne pas prétendre cacher une page publique aux utilisateurs gratuits. Aucun accès anticipé aux candidatures.

## 4. Prestations offertes par les professionnels
### SVC-01 — Création (P0)
Champs : titre 5–100 caractères, catégorie autorisée par plan, compétences, description 50–5000 caractères, livrables explicites, exclusions, prérequis, durée estimée en heures/jours, délai de livraison, nombre de créneaux disponibles, fréquence facultative, modalités géographiques, causes préférées, valeur indicative facultative non fiscale, image facultative. Prix obligatoire zéro. Brouillon/publié/en pause/archivé ; aperçu avant publication. Limites initiales proposées : 3 offres actives Free, 10 Premium ; ne pas limiter les dons réalisés. Le propriétaire modifie ou archive sans altérer les conditions d’une collaboration déjà acceptée (snapshot).

### SVC-02 — Demande d’association (P0)
Association vérifiée consulte une offre, décrit son besoin, contexte, délai et pièces/liens facultatifs ; peut rattacher un projet en P1. Professionnel accepte/refuse avec message facultatif. États pending/accepted/declined/withdrawn/expired. Acceptation atomique réserve un créneau et crée une collaboration unique. Refus/retrait libère la demande ; annulation d’une collaboration libère le créneau selon disponibilité. Pas de double acceptation ni de demande par une organisation suspendue. Notification aux deux parties.

## 5. Missions et projets associatifs
### MIS-01 — Publication (P0)
Association vérifiée crée un besoin autonome ou lié à un projet. Champs : titre, résumé, contexte, cause, catégorie, compétences requises, niveau souhaité, livrables et critères de réussite, charge estimée, durée, date de début indicative, date limite de candidature, lieu/remote, nombre de postes (1 en P0), contact interne, pièces facultatives, visibilité, type gratuit ou rémunéré. Si rémunéré : budget en centimes, devise EUR en MVP, détail rémunération/frais, date limite de collecte, financement déjà acquis déclaré et vérifié si applicable. Durée et rémunération indépendantes ; gratuit généralement court, rémunéré généralement long. Aucune promesse de salaire tant que financement non sécurisé. Brouillon, aperçu, publication, modification, archivage ; modification substantielle après candidatures notifie les intéressés ; après financement verrouiller budget et conditions sauf procédure contrôlée.

### MIS-02 — États et transitions (P0)
Séparer lifecycle (draft, published, assigned, in_progress, submitted, revision_requested, completed, cancelled, archived) et funding_status (not_required, seeking, secured, failed, refunded). Application ouverte si published, date valide, poste disponible, et funding_status not_required ou secured. Trois catégories visibles dérivées : don de compétences, mission à financer, mission financée. Pas de duplication lors du financement. Une mission financée déjà attribuée reste consultable mais sans candidature. Le serveur recalcule les permissions à chaque transition. Annulation motivée, audit et notifications ; remboursement réel hors MVP.

### PRJ-01 — Projets (P1)
Projet = regroupement de besoins indépendants : titre, objectif, description, cause, zone, dates, bénéficiaires agrégés, association propriétaire. Création manuelle des besoins, publication individuelle, progression calculée sur besoins terminés, budget agrégé sans double comptage. Pas de collecte générale en P0 : financement affecté à une mission précise. Un programme sponsorisé multi-missions est P2.

## 6. Candidatures et collaborations
### APP-01 (P0)
Professionnel éligible soumet message de motivation, disponibilité, liens de réalisations facultatifs et accepte les conditions de la mission. Une candidature active par professionnel et mission (contrainte unique). États pending/accepted/rejected/withdrawn. Retrait avant sélection ; association propriétaire consulte, accepte ou refuse. Acceptation transactionnelle verrouille la mission, crée une collaboration, ferme les autres candidatures en P0 et notifie. Deux acceptations concurrentes ne peuvent pas attribuer le même poste. Aucun candidat ne peut postuler à une mission seeking même par API. Aucun classement payant automatique des candidats.

### COL-01 (P0)
Collaboration créée depuis candidature acceptée ou demande de service acceptée ; référence aux parties, source, snapshot des livrables, délais, statut, historique. Les deux parties voient le suivi ; démarrage, commentaire, dépôt de livrable (lien HTTPS ou fichier privé), version, date, description. Association peut demander une correction motivée ou valider ; professionnel peut resoumettre. Annulation motivée avec conservation de l’historique ; signalement admin. Paiements par jalons et contrats réels P2. Pas de modification silencieuse du livrable validé.

### REV-01 — Validation et portfolio (P0)
Validation par représentant autorisé uniquement ; transaction atomique : état completed, création unique d’une réalisation, attestation factuelle, notification. Portfolio : titre, association, dates, compétences, résumé, livrables publiables avec consentement, statut vérifié par association, heures déclarées et valeur indicative si renseignées. Ne pas qualifier une attestation de certification technique. Recommandation : brouillon généré depuis les faits (template déterministe suffisant), association peut éditer/approuver/refuser ; avis facultatif et authentique, jamais positif automatiquement. Free : preuve factuelle et historique ; Premium : recommandation détaillée, export et présentation avancée. Les avis approuvés restent stockés après downgrade ; accès selon plan et consentement. Les entreprises payantes voient les recommandations autorisées des profils Premium selon règle proposée ; aucun accès aux livrables privés. Droit de signaler/corriger un avis ; suppression contrôlée et audit. Une validation répétée ne crée pas de doublon.

## 7. Financement
### FIN-01 (P0 simulation, P2 réel)
Tout utilisateur individuel ou entreprise peut financer tout ou partie d’une mission seeking ; visiteur invité en cible. Montant positif, devise identique, plafond égal au restant, récapitulatif du montant affecté et frais séparés, choix visibilité publique/anonyme pour particulier. Entreprise : reconnaissance de contribution confirmée ; partenariat officiel et logo soumis à accord mutuel. Aucun avantage fiscal garanti. En MVP bouton explicite « Simuler le financement », aucun numéro bancaire, aucune collecte réelle. Enregistrer transaction avec idempotency key, financeur, mission, montant, frais, devise, état pending/confirmed/failed/refunded, date, mode simulation. Seuls confirmed comptent ; calcul en centimes côté serveur, transaction avec verrouillage ou isolation appropriée pour empêcher dépassement et doublons. À 100 % du budget sécurisé, passage atomique à secured, ouverture des candidatures si autres conditions satisfaites, notifications. Un financement partiel ne débloque rien. Une promesse ne compte pas comme fonds sécurisés. Afficher collecte, reste, historique et échéance. Si date expirée sans objectif, fermer collecte et marquer failed ; politique de remboursement à définir avant argent réel. Aucun changement de montant après confirmation sans opération compensatrice auditée.

### FIN-02 — Production (P2)
Prestataire de paiement réglementé adapté aux pays et flux ; vérifier KYC/KYB, bénéficiaires, fiscalité, contrats, statut du prestataire, frais, conservation des fonds, remboursement, chargebacks, sanctions et lutte antifraude selon obligations applicables. Ne pas détenir des fonds pour autrui sans cadre approprié. Webhooks signés et idempotents, rapprochement comptable, séparation financement/rémunération/revenu plateforme. Financement déjà acquis par association : preuve et validation avant secured. Les reçus fiscaux relèvent des organismes habilités et des conditions légales. Pas de déploiement de paiement réel avant validation juridique.

## 8. Abonnements et modèle économique
Tarifs et quotas ci-dessous = hypothèses configurables, non validées par marché. Les associations restent gratuites. Aucun frais sur prestation offerte. Pas de priorité de candidature payante. Les fonctionnalités non implémentées ne sont pas vendues comme disponibles.

| Professionnel | Free | Premium 4,99 €/mois |
|---|---|---|
| Catégories métier | 1 | 3 |
| Compétences | 10 | 30 |
| Offres actives | 3 | 10 |
| Candidatures gratuites/financées | illimitées raisonnables | idem |
| Financement de missions | oui | oui |
| Portfolio factuel | oui | oui |
| Vue carrière futures missions et alertes | non | oui |
| Recommandations détaillées/export | non | oui |
| Statistiques et suivi avancé | non | oui (P1) |

| Entreprise | Discover 0 € | Connect 14,99 €/mois | Impact 39,99 €/mois |
|---|---|---|---|
| Profils publics, projets, financement | oui | oui | oui |
| Historique, reconnaissance, partenaires consentants | oui | oui | oui |
| Recherche avancée, favoris talents | non | oui | oui |
| Recommandations autorisées | non | oui | oui |
| Nouveaux contacts/mois | 0 | 20 | 100 |
| Offres d’emploi actives | 0 | 3 | 10 |
| Gestionnaires | 1 | 2 | 5 |
| Rapports exportables, programmes sponsorisés | non | non | oui |
| Frais coordination proposés | 5 % | 3 % | 1 % |

Les contacts et offres d’emploi sont P1/P2, pas nécessaires au parcours P0. Financement illimité en nombre pour tous les plans, sous contrôles antifraude. Particulier : contribution facultative aux frais de plateforme en cible. Programmes sponsorisés sur devis P2. Les frais réels doivent couvrir coûts de paiement/support/coordination ; tarifs non garantis.

### SUB-01 (P0)
Plans et droits centralisés, subscription avec plan, état, début/fin, renouvellement, mode simulation. Changement de plan via écran explicite de démonstration, journalisé ; production via événement de paiement vérifié, jamais par simple requête client. Downgrade : conserver données et collaborations, bloquer nouvelles créations au-delà du quota, choisir éléments actifs, aucun effacement. Quotas calculés côté serveur et résistants aux accès concurrents. Les limites de contact sont par période mensuelle définie et par nouveau talent distinct. Tests de contournement API. Pas de prélèvement réel.

## 9. Espaces et navigation
Professionnel : dashboard (missions actives, prestations livrées, candidatures, notifications), profil, mes prestations, explorer, candidatures, collaborations, portfolio, opportunités (P1), paramètres/plan. Association : dashboard (besoins, candidats, collaborations, financement), profil organisation, besoins, projets (P1), catalogue services, demandes, livraisons à valider, partenaires, paramètres. Entreprise : dashboard (montants confirmés, missions financées, associations distinctes, résultats), profil, explorer missions, talents, favoris/contact (P1), financements, rapports (P1), opportunités (P1), plan. Admin : vérification, modération, signalements, audit (interface minimale P0). Tous les indicateurs calculés depuis la BDD, pas de nombres décoratifs. Public : landing, catalogues, détails, profils, tarifs, aide/CGU/confidentialité, auth, 404/403.

### NOT-01 / MSG-01
P0 notifications persistantes : candidature, acceptation/refus, demande, livraison, correction, validation, financement sécurisé, changement de plan. Lecture individuelle/toutes, lien vers objet autorisé, déduplication. P1 messagerie asynchrone par collaboration, participants uniquement, texte échappé, signalement, pagination ; pas de chat temps réel obligatoire. Préférences email et in-app distinctes, notifications transactionnelles nécessaires séparées du marketing.

## 10. Architecture et données
Proposition : Next.js App Router, TypeScript strict, React, Tailwind, composants accessibles personnalisés, Neon PostgreSQL, Drizzle ORM, Better Auth, Zod, Vercel, stockage privé compatible Blob, Playwright. Monolithe modulaire ; séparer UI, services métier, accès données, auth/policies, validation. Server Actions ou API avec contrôles identiques. Aucun secret client. Versions stables épinglées et lockfile. Environnements dev/test/production distincts, migrations versionnées, seed idempotent, .env.example sans secrets. Ne pas utiliser une base mémoire comme source de vérité.

### Modèle logique (PK UUID, timestamps UTC, FK explicites)
| Entité | Champs/relations principaux |
|---|---|
| users / auth tables | identité, email unique, sessions, vérifications |
| professional_profiles | user_id unique, titre, bio, disponibilité, visibilité |
| organizations | type association/company, identité, vérification |
| organization_members | org_id, user_id, rôle, unique paire |
| categories / skills / causes | slug unique, libellé, actif, catégorie parent |
| profile_categories / profile_skills / profile_causes | FK, unique paire |
| service_offers | professional_id, catégorie, contenu, capacité, statut |
| service_requests | offer_id, association_id, contenu, statut |
| projects | association_id, objectif, dates, statut |
| missions | association_id, project_id nullable, contenu, budget_minor, currency, lifecycle, funding_status |
| mission_skills | mission_id, skill_id, unique paire |
| applications | mission_id, professional_id, message, statut, unique paire |
| collaborations | source mission/application ou service_request, parties, snapshot, statut |
| deliverables | collaboration_id, version, lien/storage_key, auteur, statut |
| portfolio_entries | collaboration_id unique, professional_id, faits, visibilité |
| recommendations | collaboration_id unique, texte, approbation, visibilité |
| fundings | mission_id, donor_user_id ou company_id, montant, frais, état, idempotency_key unique |
| partnerships | company_id, association_id, état consentement |
| plans / subscriptions | droits, quotas, prix, titulaire, période, état |
| favorites / watches | user_id, cible, unique paire |
| notifications | user_id, type, objet, read_at, clé déduplication |
| messages (P1) | collaboration_id, sender_id, contenu, date |
| job_opportunities (P1) | company_id, titre, contenu, état |
| audit_events | acteur, action, cible, date, métadonnées minimisées |

Contraintes : montants non négatifs, devise explicite, source collaboration exclusive, un poste P0, états valides, FK et index sur recherche/ownership/statuts/dates, unicité des événements métier. Transactions pour sélection, validation, financement et quotas. Soft delete lorsque historique nécessaire ; suppression/anonymisation selon politique de conservation. Ne pas exposer les tables auth ni données privées via DTO publics. Pagination bornée (20 par défaut, max 100). Les statistiques dérivées sont calculées ou mises en cache avec invalidation.

## 11. Exigences non fonctionnelles et standards
Ces référentiels sont des objectifs de conception et de vérification, pas des certifications acquises : OWASP ASVS niveau 2 comme cible production, OWASP Top 10, WCAG 2.2 AA, RGPD et principes ISO/IEC 25010 de qualité logicielle. Vérifier les versions applicables et obligations locales avant production.

### SEC — Sécurité
- Authentification par bibliothèque éprouvée, hash adaptatif sécurisé, mots de passe longs (minimum proposé 12 caractères, maximum au moins 64), autoriser gestionnaires et collage, pas de rotation arbitraire. MFA administrateur en production. Cookies HttpOnly, Secure en HTTPS, SameSite adapté ; rotation/révocation de session ; protection CSRF des mutations.
- Autorisation serveur systématique, tests IDOR/BOLA entre comptes, séparation des données publiques/privées, aucune élévation de rôle via mass assignment. Validation Zod côté serveur, requêtes paramétrées, échappement des contenus, pas de HTML utilisateur brut. CSP, HSTS en production, protections clickjacking, referrer policy, CORS restrictif.
- Rate limiting distribué sur auth, candidatures, financement, messages et upload ; journaliser abus sans secrets. Limiter tailles des requêtes. Fichiers : liste MIME/extensions autorisées, taille max proposée 10 Mo, contrôle signature, noms aléatoires, accès signé et expirant, analyse malware avant production, pas d’exécution. P0 peut se limiter aux liens HTTPS validés sans récupération serveur pour réduire le risque SSRF.
- Secrets dans variables serveur, rotation si fuite, scan dépendances et secrets, mises à jour, pas de données réelles dans seed. Erreurs publiques sans stack trace, identifiant de corrélation. Audit des changements de plan, vérifications, financement, validation, suspension. Sauvegardes et restauration testées.

### PRIV — Confidentialité et conformité
Minimisation, finalités documentées, base légale adaptée à chaque traitement, consentement distinct pour marketing/visibilité/recrutement, retrait simple. Politique de confidentialité, registre de traitements, sous-traitants et transferts internationaux évalués, droits accès/rectification/export/effacement/opposition. Définir durées de conservation avant production (proposition : brouillons inactifs 12 mois, logs techniques 90 jours, obligations financières selon droit applicable). Ne jamais exposer identité des bénéficiaires vulnérables. Pas de profilage sensible ni discrimination dans recherche/recrutement. Cookies non essentiels soumis au consentement applicable. Suppression du compte révoque sessions et anonymise historique lorsque nécessaire. Données de démo clairement fictives. Procédure incident et notification réglementaire si applicable.

### A11Y — Accessibilité
Cible WCAG 2.2 AA : navigation clavier intégrale, focus visible et non masqué, lien d’évitement, landmarks, titres hiérarchisés, labels explicites, erreurs associées aux champs, annonces aria-live pour états asynchrones, contrastes 4,5:1 texte courant et 3:1 grands textes/composants selon critères, pas de statut uniquement par couleur, alternatives textuelles, zoom 200 %, reflow à 320 CSS px, cibles tactiles au moins 24 CSS px selon exceptions (viser 44), modales avec focus maîtrisé, respect reduced-motion. Tester clavier, lecteur d’écran et axe ; aucun résultat automatisé ne suffit à certifier conformité.

### UX — Qualité d’interface
Mobile-first 320–1440+ px, navigation mobile utilisable, tableaux transformés ou scroll local, aucune barre horizontale globale, formulaires en étapes si longs, sauvegarde brouillon, confirmation avant action destructive, retour visuel et protection double clic, états loading/empty/error/success, erreurs compréhensibles et possibilité de réessayer. Français initial, chaînes externalisables, dates/monnaies localisées, UTC en stockage, pas de texte métier codé dans images. Design original, sobre et chaleureux, cohérence des composants, pas de faux KPI ni faux témoignages présentés comme réels.

### PERF — Performance et capacité
Objectifs production à mesurer : LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1 au 75e percentile ; API lecture p95 ≤ 500 ms et mutation p95 ≤ 1 s hors services externes sur environnement défini. Images optimisées, lazy loading, pagination, index, éviter N+1, cache uniquement données compatibles avec confidentialité. Test initial proposé : 50 utilisateurs simultanés sur parcours principaux, sans corruption ni dépassement de financement. Documenter appareil, réseau et limites du test ; ne pas prétendre avoir atteint les objectifs sans mesures.

### REL — Fiabilité et exploitation
Transactions atomiques, idempotence, gestion des conflits, retries bornés, pas de double attribution/financement. Cible production disponibilité 99,9 % mensuelle, RPO 24 h et RTO 4 h à confirmer selon offre hébergeur ; sauvegardes automatiques et exercice de restauration. Logs structurés, métriques erreurs/latence, alertes, health check sans secrets, procédure rollback migrations et déploiement. MVP : déploiement HTTPS, smoke test après déploiement, logs et procédure de récupération documentée.

### MAINT — Maintenabilité
TypeScript strict, lint/format, modules métier testables, noms cohérents, composants réutilisables, éviter duplication des règles d’accès. CI : installation reproductible, lint, typecheck, tests, build, migrations testées. README avec démarrage, variables, seed, comptes démo, architecture et limites. Documentation des décisions (ADR), revue des changements sensibles, aucun TODO bloquant sur P0. Dépendances minimales et licences compatibles. Séparer données de test et production.

## 12. Contrats d’API et erreurs
Interfaces indicatives (Server Actions équivalentes acceptées) : GET /missions, GET /missions/:id, POST /missions, PATCH /missions/:id, POST /missions/:id/publish, POST /missions/:id/applications, POST /applications/:id/accept|reject|withdraw, POST /offers, POST /offers/:id/requests, POST /requests/:id/accept|reject, POST /collaborations/:id/deliverables, POST /collaborations/:id/validate|request-revision, POST /recommendations/:id/approve, POST /missions/:id/fundings/simulate, POST /subscriptions/simulate, GET /me/notifications. Chaque mutation vérifie session, rôle, ownership, état, plan, schéma, puis transaction et audit si nécessaire. Réponses structurées : code stable, message localisé, fieldErrors, correlationId ; 400 validation, 401 non connecté, 403 interdit, 404 objet absent/non visible, 409 conflit métier, 429 limite, 500 erreur générique. Pagination et tri allowlist. Ne jamais renvoyer les données privées d’un autre compte.

## 13. Critères d’acceptation et tests
| ID | Scénario vérifiable |
|---|---|
| AC01 | Inscription de chaque rôle, profil persisté, redirection adaptée, reconnexion correcte. |
| AC02 | Email dupliqué et données invalides rejetés ; utilisateur A ne modifie pas B. |
| AC03 | Free ne peut ajouter une deuxième catégorie ; Premium peut en ajouter trois mais pas quatre, y compris via API. |
| AC04 | Association vérifiée publie un besoin gratuit visible dans le catalogue après actualisation. |
| AC05 | Professionnel publie une offre ; association demande ; acceptation crée une seule collaboration et réserve capacité. |
| AC06 | Candidature gratuite enregistrée ; association accepte ; deuxième acceptation concurrente rejetée. |
| AC07 | Un tiers ne peut consulter un livrable privé ni valider la mission. |
| AC08 | Dépôt, demande de correction, nouveau dépôt et validation fonctionnent ; portfolio créé une seule fois. |
| AC09 | Recommandation non approuvée invisible ; accès Premium et consentement contrôlés serveur. |
| AC10 | Mission seeking publique mais candidature refusée même via requête directe. |
| AC11 | Financement partiel simulé persiste ; candidatures restent fermées. |
| AC12 | Financement total confirmé simulé ouvre candidatures pour Free et Premium, sans nouvelle mission. |
| AC13 | Double requête de financement idempotente ; deux financeurs concurrents ne dépassent pas objectif. |
| AC14 | Entreprise Free finance mais ne peut utiliser contact recruteur réservé ; downgrade conserve historique. |
| AC15 | Recherche, filtres, pagination et états vides fonctionnent avec données réelles de la BDD. |
| AC16 | Navigation clavier, formulaires et responsive testés à 320, 390, 768, 1440 px. |
| AC17 | Aucun secret exposé, aucun paiement réel, aucune statistique fictive hors seed identifié. |
| AC18 | Build production, migrations sur base vierge, seed, smoke test URL déployée réussissent. |

Tests unitaires : calcul des droits, transitions, montants, quotas, portfolio. Intégration PostgreSQL : contraintes, transactions, concurrence, ownership. E2E Playwright : parcours professionnel/association, financement/entreprise, permissions, erreurs. Accessibilité : axe et manuel. CI bloque sur tests P0, typecheck et build. Rapport de tests indique réussites, échecs et non exécutés. Objectif indicatif couverture 80 % des modules métier critiques, pas un substitut aux scénarios.

## 14. Démonstration et livraison
Seed : au moins 3 associations fictives vérifiées, 6 professionnels de catégories variées dont Free/Premium, 2 entreprises, 6 services, 9 missions réparties entre trois catégories, une collaboration terminée et une collecte partielle. Comptes démo documentés sans réutiliser de vrais secrets. Démo : association publie un besoin, professionnel candidate, association accepte, professionnel livre, association valide, portfolio apparaît ; entreprise découvre talent et finance le restant d’une mission, statut change, professionnel Free candidate. Montrer actualisation et persistance. Ne pas dépendre d’un service IA externe. Préparer données de secours et script de remise à zéro réservé à environnement démo.

Ordre de réalisation : fondations/auth/BDD → catalogue et profils → publication et candidatures → collaboration/validation/portfolio → financement/permissions → design polish/tests/déploiement. Si temps limité, retirer messagerie, exports, projets et recrutement avancé avant de sacrifier les parcours P0. Definition of Done : critères P0 vérifiés, pas de bouton trompeur, migration reproductible, déploiement accessible, documentation et limites explicites.

## 15. Mesure du succès et risques
Indicateurs : taux de besoins pourvus, délai médian de sélection, taux de missions terminées, taux de validation, professionnels actifs récurrents, financement sécurisé/objectif, entreprises financeuses récurrentes, conversion Premium, revenu récurrent et marge après coûts. Ne pas assimiler valeur estimée des dons au chiffre d’affaires ni aux résultats sociaux mesurés. Risques : démarrage marketplace, qualité des livrables, abus de travail gratuit, disponibilité juniors, confidentialité, financement insuffisant, concurrence, coûts de coordination, réglementation internationale. Réduire via périmètre court, livrables clairs, vérification, modération, pilotes locaux, entretiens entreprises/associations, validation des prix et politique de litiges.

## 16. Décisions ouvertes
Nom/marque/domaines à vérifier ; prix et quotas proposés ; modalités exactes de visibilité des recommandations ; financement invité en MVP ou P2 ; règles de collecte expirée et remboursements ; fiscalité et contrats par pays ; prestataire de paiement ; vérification légale ; coûts et rentabilité ; SLA réels. La gratuité de consultation des projets pour les donateurs impose de réserver au Premium la vue carrière anticipée plutôt que de prétendre rendre secrète une offre publique. Aucun standard n’est déclaré certifié et aucune fonctionnalité n’est déclarée implémentée par ce PRD.
