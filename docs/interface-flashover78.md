# Interface Flashover78

La page publique `/` utilise désormais `src/pages/FlashoverLanding.tsx`. Elle reprend la grille éditoriale et les espacements de la référence avec les contenus de l’application : Brûlage, Calendrier, Covoiturage, Ressources et Tableau de bord. Aucun témoignage, chiffre d’adoption, offre commerciale ou lien externe Firecrawl n’est affiché. Les cinq modules et les réponses utiles sont centralisés dans `src/content/flashover.ts`.

## Identité et composants

- Logo existant : `LOGO_PATHS.default`, dans `public/images/`.
- Couleurs : variables CSS de Flashover78, dont l’orange brûlé `--primary` et les surfaces claires/sombres. Aucune police ou image distante ajoutée.
- Navigation : `Link` et constantes `APP_ROUTES` existantes ; les liens des modules restent soumis aux protections habituelles.
- FAQ : éléments HTML `details` / `summary`, utilisables au clavier.
- `Home.tsx` : nouvelle présentation des cinq accès, choix mobile/PC conservé dans le stockage existant et synthèse des sessions/covoiturages conservée. La synthèse est aussi visible en mode mobile.
- `AuthLayout.tsx` : présentation commune de la connexion et de la récupération de compte ; formulaires, validations et gestion des sessions conservés.

Les sections Firecrawl précédemment importées ne sont plus référencées par les routes actives. Leurs fichiers restent disponibles comme références. Les services, règles d’accès et travaux locaux déjà présents n’ont pas été modifiés par cette adaptation. L’extension visuelle des pages métier est décrite ci-dessous.

## Vérification

Build TypeScript/Vite, lint et contrôle des espaces dans le diff réussis. Revue 21st exécutée : cinq remarques informatives, sur des couleurs de contraste et un libellé de repérage en capitales. La recherche du catalogue nécessite une connexion ; l’implémentation réutilise les composants et les sources déjà disponibles.

Contrôle visuel de l’accueil public, du menu mobile et de l’accueil connecté à 390 px et en vue bureau. Les deux modes d’affichage de l’accueil connecté s’activent. Largeur de document publique : 390 px pour un écran de 390 px ; aucun lien HTTP externe ni texte Firecrawl dans ce rendu.

L’accueil connecté a été observé avec le mode de développement et les données de démonstration déjà configurés localement. La connexion réelle a été contrôlée visuellement sur l’aperçu compilé : une navigation sans session vers `/app/brulage` redirige vers `/login`. Aucun identifiant n’a été saisi ; aucun enregistrement métier n’a été créé.

Aucune suite de tests exécutée. Les enregistrements, exports PDF, parcours MFA, services distants et tous les formulaires métier n’ont pas été rejoués de bout en bout. Aucune publication ni modification distante.


## Extension : calendrier, brûlage, covoiturage, ressources, tableau de bord

Les cinq modules et leurs sous-pages partagent désormais `src/components/WorkspaceStyles.css`. `Layout` sélectionne le module à partir de la route et ajoute `data-f78-module` : l’accueil et l’authentification ne reçoivent pas ces styles. L’extension au compte et aux paramètres est décrite plus bas. Le repère de module, les séparateurs, les panneaux, les boutons, les filtres et les métriques reprennent l’identité de l’accueil. Les variables de surface et de couleur restent celles du mode clair/sombre du projet.

- **Calendrier** : habillage du composant `react-calendar`, sélection et repères des dates, vues mois/semaine/jour et filtres conservés. Le champ de recherche reçoit un nom accessible ; les contrôles conservent un focus visible.
- **Brûlage** : les cinq boutons existants deviennent des panneaux avec descriptifs. Les destinations et le choix de fonction médicale gardent leurs gestionnaires et leurs conditions. La fenêtre médicale dispose d’un fond assombri explicite.
- **Covoiturage** : offres et demandes gardent leurs formulaires ; filtres et statistiques sont regroupés visuellement. Les filtres à bascule exposent leur état via `aria-pressed`.
- **Ressources** : métriques documentaires, filtres et fiches harmonisés. Catégories, tags, échéances, favoris et actions hors ligne conservés.
- **Tableau de bord** : indicateurs alignés et sections de suivi harmonisées. Chargement, actualisation, navigation et calculs restent ceux du composant existant.

Les sous-pages de documents et les formulaires des modules reçoivent aussi les styles communs, sans changement de leur logique. Les confirmations rendues hors du layout par portail conservent leurs styles et comportements propres.

### Vérification de cette extension

Build TypeScript/Vite, lint et `git diff --check` réussis. Revue 21st : aucune erreur ou alerte restante, onze remarques informatives sur des libellés de repérage en capitales et des tailles existantes de navigation mobile. Recherche du catalogue indisponible sans connexion ; aucune génération hébergée ni dépendance ajoutée.

Contrôle visuel des cinq pages en vue bureau et à 390 px : largeur de document de 390 px pour chaque module, sans débordement horizontal constaté. Navigation et barre mobile conservées. Activation des trois vues du calendrier, ouverture puis fermeture des deux formulaires de covoiturage, bascule du filtre de favoris, actualisation du tableau de bord, fenêtre de fonction médicale et sélection du mode grille des documents TDL / FO observées. La main courante a été ouverte sans saisie ni enregistrement. Aucun message d’erreur navigateur observé lors de ce contrôle.

Ces contrôles utilisent le mode de développement et les données de démonstration déjà configurés localement. Le rendu sombre n’a pas été vérifié visuellement ; ses couleurs utilisent les variables existantes. Aucune suite de tests exécutée, aucune soumission de formulaire, aucune validation de trajet, aucun changement de qualification, aucun ajout/retrait hors ligne et aucun export PDF déclenchés. Les parcours réels complets restent à valider. Aucun déploiement.


## Extension : Mon compte, Paramètres et Administration

Le périmètre de `WorkspaceStyles.css` inclut désormais les huit espaces. Dans `Layout`, la route d’administration est identifiée avant la route parente des paramètres ; cela ne change ni les routes, ni leurs gardes. Les repères de navigation sont numérotés sur huit espaces.

- **Mon compte** : identité, informations personnelles, formulaires email/mot de passe et actions du compte harmonisés ; formulaires côte à côte sur grand écran et empilés sur mobile. Les quatre historiques conservent leurs données et boutons.
- **Paramètres** : panneaux de compte, accès administrateur, interrupteur de thème et informations de version harmonisés. La visibilité du lien administrateur reste conditionnée à `user.isAdmin`. Année de pied de page calculée depuis la date courante.
- **Administration** : accueil à quatre accès, pages Utilisateurs, Comptes enregistrés, Destinataires des formulaires et Journal de sécurité harmonisés. Les listes, onglets, champs et tableaux restent ceux des composants existants. Le tableau du journal défile horizontalement dans son panneau sur petit écran.

`AccountForms`, les historiques, `ProtectedRoute`, les contrôles MFA, les services et les politiques de données n’ont pas été modifiés par cette extension. Les changements apportés à leurs fichiers lors de travaux précédents sont conservés. Les gestionnaires d’invitation, de rôle, de qualification, de suppression, de destinataires, de modification d’identifiants et de déconnexion sont inchangés.

### Vérification de cette extension

Build TypeScript/Vite, lint et contrôle des espaces du diff réussis. Revue 21st : six remarques informatives sur des libellés existants en capitales, aucune erreur ni alerte. Recherche du catalogue indisponible sans connexion ; aucune dépendance ajoutée.

Contrôle visuel des sept pages (compte, paramètres, accueil administrateur et quatre sous-pages) sur ordinateur et à 390 px : document de 390 px dans les sept cas. Les onglets Inviter / Créer un compte changent leur état, sans saisie ni soumission. Le thème courant a été conservé ; l’interrupteur n’a pas été activé. Aucun message d’erreur navigateur observé pendant le contrôle final.

Le contrôle local utilise le compte de démonstration administrateur déjà configuré ; aucun rôle n’a été changé pour effectuer l’aperçu. Sur l’aperçu compilé, l’ouverture sans session de `/app/settings/admin/users` redirige vers `/login`. Cette observation ne vérifie pas à elle seule l’ensemble des droits de chaque rôle ni le parcours MFA réel.

Aucune suite de tests exécutée. Aucun compte créé ou supprimé, aucune invitation envoyée, aucun rôle ou fonction modifié, aucun destinataire changé, aucun mot de passe ou email modifié, aucune déconnexion déclenchée et aucun export effectué. Le rendu sombre n’a pas été contrôlé visuellement ; ses couleurs utilisent les variables existantes. Aucun déploiement.


## Revue mobile et mode sombre

### Corrections

- Les couleurs Tailwind définies par variables ne produisaient pas correctement les classes d’opacité (`bg-primary/10`, `border-outline-variant/70`, etc.). `themeColor` dans `tailwind.config.js` génère désormais un `color-mix` avec l’opacité demandée, sans dupliquer les couleurs du thème.
- `color-scheme` suit le thème de l’application pour les contrôles natifs. `--on-primary` et les styles de boutons maintiennent un texte sombre sur l’orange clair du thème sombre.
- Les états erreur, avertissement, succès, information et les badges de statut ont des fonds et textes adaptés au sombre. Les voiles des menus et dialogues restent noirs. Le bandeau public et le bouton de déconnexion conservent un contraste adapté.
- Les champs mobiles utilisent 16 px, les écrans de connexion/récupération reprennent un rayon de 6 px et le focus clavier est explicite dans les formulaires. Les transitions des champs et cartes ciblent les propriétés utiles.

Les changements de `AdminMfaGate`, `AccountForms`, `AuthForm`, des formulaires métier et des sélecteurs concernent uniquement leurs classes de présentation. Aucun gestionnaire, service, contrôle d’accès ou parcours de validation n’a été changé.

### Couverture et résultats

Revue des vues principales en sombre à 390 px : accueil, calendrier, brûlage, covoiturage, ressources, tableau de bord, compte, paramètres et administration. Ouverture des détails de formation, de publication et de document à partir des données de démonstration ; examen des formulaires de création, des hubs TDL / FO et MaF et de l’état sans qualification du suivi médical.

Une passe finale en clair à 320 px a couvert vingt routes sans débordement horizontal constaté : `/app`, calendrier et ajout, brûlage et cinq sous-pages (TDL / FO, MaF, main courante, réparation, suivi médical), covoiturage, ressources et ajout, tableau de bord, compte, paramètres et les cinq pages d’administration. Les détails et l’accueil public ont aussi été examinés à 390 px. Le tableau du journal garde son défilement interne sur petit écran.

La connexion réelle, l’inscription (affichage uniquement), la récupération et l’erreur de lien de réinitialisation ont été examinées en sombre à 390 px avec l’aperçu compilé. Pour conserver le thème déjà sélectionné sur la même origine, cet aperçu a temporairement remplacé le serveur de développement local sur son port ; le serveur initial a ensuite été relancé. Aucun identifiant n’a été saisi et aucune demande envoyée.

Contrôle complémentaire du tableau de bord et du compte en sombre à 1440 px. La préférence initiale `darkMode=false` et les dimensions normales du navigateur ont été rétablies à la fin.

Les contrastes calculés pour les paires corrigées vont de 4,83:1 (déconnexion claire) à 9,65:1 (avertissement sombre) ; bouton sombre : 7,39:1. Cela ne constitue pas un audit WCAG exhaustif de tous les éléments et états.

Build TypeScript/Vite, lint et `git diff --check` réussis. Revue statique 21st sur les composants et pages : 22 erreurs / 6 avertissements avant correction, 0 erreur / 0 avertissement après correction ; 40 suggestions informatives restent, notamment sur les libellés de repérage et des valeurs visuelles existantes. Aucune suite de tests exécutée.

Les opérations métier, exports, envois, créations de comptes, changements d’identifiants, modifications de droits et le parcours MFA avec un compte réel n’ont pas été exercés. Les écrans accessibles localement ont été contrôlés avec le compte de démonstration déjà configuré ; les autres rôles et données réelles restent hors de ce contrôle visuel. Aucun déploiement.
