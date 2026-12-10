# 🏓 Roadmap du Projet - Isku

Ce document retrace la vision produit, les jalons de développement et les perspectives à long terme de l'application **Isku**.

---

## 🚀 Phase 1 : Cœur du Produit & Fondations (MVP Tennis de Table)

### 🥇 V1.0 — 100 % Tennis de Table (Focus Solo & Matchs)

> **Objectif** : Valider l'expérience utilisateur sur le sport de prédilection, garantir une prise en main fluide sur le terrain, favoriser le partage social et sécuriser la validation sur les Stores.

- [x] **Arbitrage & Suivi en direct** :
  - Comptage des points intuitif (optimisé pour usage à une main / bord de table).
  - Gestion des règles officielles (changements de service, manches, avantages).
- [x] **Historique & Fiches de matchs** :
  - Sauvegarde locale et cloud des rencontres.
  - Détail des sets, scores et durées.
- [x] **Statistiques Essentielles** :
  - Ratios victoires/défaites, séries, sets gagnés/perdus.
- [x] **Génération de visuels & Stories** :
  - Export d'images récapitulatives prêtes à partager sur les réseaux sociaux (Instagram Stories, WhatsApp).
- [x] **Conformité & Lancement Stores (Ajustements de validation)** :
  - [x] **Alerte Guideline Apple 3.1.1** : Enlever la demande de soutien vers lien externe, non autorisé par apple.
  - [x] Suivi de la validation des comptes Stores (gestion des testeurs Google Play / statut développeur).
  - [x] **Conformité Guideline Apple 5.1.1(v) & 2.1 (Suppression de compte in-app)** : Intégration du bouton et du flux de suppression définitive du compte directement dans l'application (profil/paramètres), avec modale de confirmation et purge associée côté auth/données.

---

### 🌐 V1.1 — Internationalisation, Rétention & "Mon Sac" (Quick Win Matériel)

> **Objectif** : Élargir l'audience, amorcer la collecte de données matérielles sans complexité algorithmique et enrichir la viralité des Stories.

- [x] **Authentification Sociale Native (Google & Apple)** :
  - Remplacement du flux OAuth web actuel par les flux natifs (Google One Tap / Credential Manager & Apple Authentication avec biométrie).
  - Réduction drastique de la friction à l'inscription/connexion.
  - Transition de l'environnement vers les Development Builds d'Expo (`expo-dev-client`) requise pour le SDK Google natif.
- [x] **Internationalisation (i18n)** :
  - Support natif de l'Anglais et du Français.
  - Architecture modulaire facilitant l'ajout ultérieur d'autres langues (Espagnol, Allemand, Italien).
- [x] **Brique Matériel "Mon Sac / Mon Setup" (Socle V1.1)** _(spécifications détaillées dans [GEAR_ROADMAP.md](file:///c:/Users/perne/Documents/isku/GEAR_ROADMAP.md))_ :
  - Modèle de données évolutif : Architecture modulaire `Sport -> Setup -> Components` (bois, revêtements CD/RV, épaisseurs, poids, statut actif/réserve/archivé).
  - **Écran "Mon Sac" & Signature Visuelle Isku** : Vue éclatée (exploded view) façon blueprint technique SVG, carrousel de navigation et diagnostic rapide (poids, âge, heures, usure déclarative).
  - **Association automatique aux matchs** : Sélection du setup lors de la préparation de match et historique immuable.
  - **Compteur automatique d'heures de jeu** : Cumul automatique alimenté par le chronomètre live (Mode Arbitre) ou la durée saisie (Mode Rapide).
- [x] **Statistiques & Historique Matériel (V1.2)** :
  - Métriques par setup : taux de victoire, sets gagnés, heures de jeu accumulées.
  - Timeline du matériel (journal de bord chronologique des changements de revêtements/bois).
  - Comparateur de setups (#01 vs #02).
- [x] **Chronométrage & Précision du Temps de Jeu (Modes Arbitre & Rapide)** :
  - **Chronomètre en direct (Mode Arbitre)** : Affichage et suivi du temps de match effectif en direct pendant l'arbitrage (avec gestion des pauses / temps morts et reprise).
  - **Saisie de la durée (Mode Rapide)** : Ajout d'un champ de saisie (input) du temps de jeu lors de l'enregistrement rapide d'un match (essentiel pour fiabiliser le cumul d'heures et le calcul d'usure du matériel).
- [x] **Suivi des Entraînements & Stats Profil v2** :
  - Ajout de séances ponctuelles (+ incrémentation auto des heures matériel) et planning récurrent hebdomadaire (Septembre → Juin) avec filet de sécurité in-app.
  - Statistiques de temps de jeu (chrono), sets gagnés, moyennes de sets V/D et filtre global par Setup dans le Profil.
- [x] **Viralité (Setup sur la Story)** :
  - **Setup sur la Story** : Incrustation automatique du matériel utilisé au bas de la Story partagée (style Strava).
- [x] **Système de Notifications** :
  - Notifications locales programmées (rappels d'entraînements hebdomadaires, match planifié).
  - Notifications de réengagement après inactivité.

### 👥 V1.2 — Réseau & Partenaires de Jeu (Social & Profils Connectés)

> **Objectif** : Activer l'effet de réseau en club, lier les joueurs entre eux et fluidifier la configuration des matchs grâce aux profils réels.

- [x] **Gestion des Profils & Système d'Amis** :
  - Recherche d'utilisateurs par pseudo.
  - Gestion des demandes d'amis (envoi, acceptation, annulation, refus, liste d'amis, pastille compteur in-app).
  - Consultation des profils amis : KPIs, face-à-face (H2H), setup actif ("Mon Sac") et bilan global.
- [x] **Sélection d'Amis dans la Préparation de Match** :
  - Sélecteur d'adversaire hybride (saisie libre pour joueur occasionnel OU sélection rapide parmi la liste d'amis / joueurs Isku).
  - Association du compte adverse à la rencontre (`match_participants.profile_id`) + raccourci « Lancer un match » depuis la fiche ami.
- [x] **Synchronisation & Partage de Résultats** :
  - Répercussion de la rencontre dans l'historique et les statistiques des deux joueurs.
  - Pastille compteur in-app pour les demandes d'amis en attente.
  - Mise à niveau des règles de sécurité des données (**Row Level Security - RLS** sur Supabase).
- [ ] **Sécurisation & Anti-abus des Matchs Partagés (V1.2.x)** :
  - **Anti-spam de création** : Bloquer la création d'un nouveau match avec un adversaire Isku tant qu'un match `planned` existe déjà entre les deux joueurs.
  - **Suppression locale par compte (`hidden_at`)** : Masquer un match partagé uniquement sur le compte du joueur qui le supprime (sans impact sur l'historique ni les statistiques de l'adversaire), avec suppression physique uniquement si le match est contre un invité ou masqué par les deux joueurs.
  - **Durcissement RLS** : Remplacer les policies `Lecture` (`true`) par des policies filtrées sécurisées via fonctions `SECURITY DEFINER` (sans récursion) et restreindre les actions d'édition aux droits réels.

---

## 🏸 Phase 2 : Expansion Multisports

### 🥈 V2.0 — Ouverture Complète aux Sports de Raquette

> **Objectif** : Adapter le moteur de score et les fiches matériel à l'ensemble des disciplines de raquette cibles.

- [ ] **Moteurs de score multi-sports** :
  - **Tennis** : Formats en jeux, sets, jeux décisifs (tie-break) et super tie-break.
  - **Padel** : Spécificités des sets, format punto de oro.
  - **Badminton** : Règles en 21 points, 2 sets gagnants.
  - **Squash** : Règles en 11 points direct.
  - **Pickleball** : Règles spécifiques de score et de service.
- [ ] **Extension du "Sac Virtuel" multi-sports** :
  - Modélisation du matériel selon le sport :
    - _Tennis / Badminton_ : Cadre, type de cordage, jauge, tension en kg (et conversion lbs).
    - _Padel / Pickleball_ : Modèle de pala/paddle, forme, type de mousse EVA / surface grit.
- [ ] Profil sportif adaptatif (sélection du sport par défaut, filtres par discipline).
- [ ] **Site Web & Référencement (Post-validation Stores)** :
  - Intégration des liens officiels et badges de téléchargement vers l'App Store et le Google Play Store sur [isku-app.fr](https://isku-app.fr).
  - QR Code dynamique de téléchargement direct pour les visiteurs sur ordinateur.
  - Configuration SEO : génération du `sitemap.xml`, `robots.txt` et soumission dans la Google Search Console pour indexation du domaine.
- [ ] **Conformité & Optimisations Android (Recommandations Google Play)** :
  - **Optimisation du code DEX / Obscurcissement (R8/ProGuard)** : Évaluer l'activation de ProGuard dans la configuration de build Android pour dépasser le seuil d'obscurcissement et réduire la taille du binaire.
  - **Affichage Bord à Bord (Edge-to-Edge)** : Anticiper la mise à jour des insets d'Android 15 via les futures versions d'Expo (échéance Google : février 2027).
  - **Compatibilité Grands Écrans & Pliables (Android 16)** : Réfléchir à l'adaptation de l'orientation ou au responsive sur tablettes/foldables si nécessaire.

---

## 🤖 Phase 3 : Intelligence Artificielle & Monétisation (SASU & Isku Pro)

### 🥉 V3.0 — Coach IA, Pass Diagnostic & Abonnement Pro

> **Objectif** : Activer le modèle de revenus (aligné avec la création de la SASU) en croisant les statistiques réelles, l'usure accumulée et les recommandations préventives.

- [ ] **Monétisation V1 & Modèle Hybride** :
  - **Pass "Diagnostic Matériel IA" (Achat unique / 5 € ou pack bilans)** :
    - Diagnostic ponctuel à la demande pour ajuster son setup (ex. changement de saison, reprise post-blessure, transition vers un nouveau matériel).
  - **Abonnement "Isku Pro" (29,99 € / an ou 3,99 € / mois)** :
    - Diagnostics et bilans IA illimités.
    - Suivi d'usure multi-raquettes et alertes proactives de perte de tension/adhérence.
    - Statistiques de match avancées corrélées au matériel utilisé ("Matériel vs Taux de victoire").
- [ ] **Alertes d'usure automatiques & Affiliation ciblée** :
  - Notification push proactive après un seuil d'heures de jeu calculé (ex. 18-20h pour un cordage tennis, 50-60h pour des plaques de ping).
  - Lien direct affilié vers le matériel recommandé ou la garniture de remplacement.
- [ ] **Coach IA Préventif & Biomécanique** :
  - Détection et prévention des douleurs articulaires (tennis elbow, tendinites d'épaule, avant-bras) avec recommandations d'assouplissement de tension ou de changement de mousse/cordage.
  - Analyse des ressentis post-match croisés avec les résultats et l'usure de l'équipement.
  - Clause de non-responsabilité médicale intégrée aux CGU.

---

## 🔮 Phase 4 : Vision Long Terme & Communauté (1 à 3 ans)

> _Fonctionnalités activées en fonction de la croissance, des retours et de la traction communautaire._

### 🎮 Gamification & Expérience "WoW"

- [ ] **Profil Gamifié (Façon RPG)** :
  - Système d'équipement virtuel, titres honorifiques, niveaux de joueur.
  - Badges de hauts faits (ex: _"Remontada"_ après avoir été mené 0-2, badge "Joueur Fondateur").
- [ ] **Système de Ranking ELO** :
  - Classement dynamique et équitable interne à Isku.
- [ ] **Matchmaking & Partenaires** :
  - Recherche de joueurs à proximité selon le niveau et les disponibilités.

### 📊 Analyse Pro, Social & Vidéo

- [ ] **Statistiques Avancées** :
  - Efficacité au service, longueur des échanges, gestion du momentum et des points clés.
- [ ] **Head-to-Head (Face-à-Face)** :
  - Historique complet et analyse des confrontations directes contre un adversaire spécifique.
- [ ] **Fonctionnalités Sociales & Clubs** :
  - Création de clubs/équipes avec classements internes (Leaderboards).
  - Fil d'actualité pour suivre et féliciter ses partenaires d'entraînement.
- [ ] **Analyse Vidéo** :
  - Synchronisation vidéo avec les points enregistrés pour revoir les balles de break, coups gagnants et fautes directes.
- [ ] **Expansion Internationale** :
  - Traduction en Espagnol, Allemand et Italien.
  - Routage géolocalisé des partenaires d'affiliation selon le pays (Tennis-Point Europe, PadelNuestro, etc.).
