> Historique : la reproduction décrite ci-dessous est remplacée dans le rendu actif par l’adaptation Flashover78. Voir `docs/interface-flashover78.md`. Les captures restent disponibles comme références de travail.

# Page Firecrawl capturée

La route publique `/` présente les 18 sections fournies, dans leur ordre d’origine, sans adaptation de marque. L’ancienne redirection de `/` vers la connexion est remplacée. Les routes de connexion et les routes métier conservent leurs protections.

## Sources et intégration

Sources : `https://assets.21st.dev/sites-v1/published/5bc7e2a5d0af12623b44907a9e914efd2c29fefb9d25a3552f07c8568d82236a/NN-section/source.zip` (`NN` de 01 à 18). Les références visuelles sont les fichiers `original.png` aux mêmes emplacements.

Seul le dossier complet `src/section/` de chaque archive a été copié dans `src/sections/<nom>/`. Aucun scaffold Vite des archives n’a été intégré. Les imports utilisent uniquement React et React DOM, déjà installés. TypeScript accepte les fichiers JSX via `allowJs`.

`src/pages/FirecrawlLanding.tsx` assemble les wrappers. Chaque CSS utilise `@scope`, transforme les sélecteurs de document en `:scope` et préfixe les noms de keyframes. Le reset local restaure les styles navigateur et préserve les attributs de présentation SVG. Les wrappers isolent les calques ; celui de navigation est placé au-dessus des autres pour ses menus.

Les bandeaux hors cadre des captures 04, 10 et 12 ont été masqués, les hauteurs correspondantes ajustées et un espace mobile du titre rétabli. Le débordement horizontal de la page est coupé. Les préférences de mouvement réduit limitent les animations et transitions CSS.

## Vérification locale

- Build TypeScript/Vite et lint réussis.
- Comparaison côte à côte des 18 sections à 1440 px, avec recadrage central à 1112 px pour les références fournies sous cette largeur.
- Contrôle mobile à 390 px : largeur de document de 390 px.
- Aucun échec de requête ni erreur JavaScript observé pendant la capture des sections.
- Revue 21st exécutée : remarques informatives sur les couleurs explicites, conservées conformément à la demande de reproduction. La recherche 21st requiert une connexion ; aucune génération hébergée utilisée.
- Aucune suite de tests automatisés exécutée ; aucune publication ni modification distante.

Les images, polices et certaines séquences d’animation conservent les URL distantes présentes dans les sources. La page nécessite donc le réseau pour ces ressources. Les liens, formulaires de démonstration et appels à l’action conservent leurs destinations Firecrawl. Les animations Canvas/JavaScript sont celles des captures ; leur prise en charge du mouvement réduit varie selon la section. Les images animées et certaines données du code fourni diffèrent des captures fixes : aucune identité pixel à pixel n’est garantie.
