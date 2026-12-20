# TOTP pour tous les comptes — préparation locale

Cette évolution n'est pas déployée. Les comptes existants conserveront leurs données et facteurs ; à leur prochain accès en ligne, ils devront confirmer un facteur TOTP avant l'accès métier. La connexion Auth, la récupération de mot de passe, l'enrôlement et la déconnexion restent accessibles avant cette confirmation. La récupération du mot de passe ne retire pas le TOTP.

L'interface affiche le QR code et, à la demande, la clé manuelle uniquement pendant l'enrôlement ; un premier code est vérifié par Supabase. Les facteurs non confirmés déjà présents ne sont pas supprimés automatiquement. Si la limite de facteurs empêche un nouvel enrôlement, une intervention encadrée sera nécessaire. L'accès métier exige une session Auth encore présente, AAL2, une méthode `totp` dans AMR et au moins un facteur TOTP vérifié encore présent. Les rôles et règles de propriété restent nécessaires. Le RPC de contrôle ne renvoie qu'un booléen. Les traitements serveur service_role conservent leurs protections propres.

AMR ne précise pas quel facteur TOTP a servi : si plusieurs facteurs existent, la présence d'un autre facteur ne prouve pas que le facteur utilisé est toujours présent. Toute perte, compromission ou réinitialisation impose donc de révoquer **toutes** les sessions du compte et de vérifier la révocation. Une URL Storage déjà signée ou des données déjà téléchargées ne peuvent pas être révoquées rétroactivement par RLS ; leur durée et leur diffusion doivent être examinées avant activation.

## Récupération proposée, à valider humainement avant activation

1. Désigner les opérateurs habilités et un suppléant, les moyens indépendants de vérification d'identité, les critères de refus, et le registre sécurisé, sa conservation et ses droits d'accès. Ne pas utiliser le seul accès à l'adresse mail comme preuve suffisante sans décision expresse.
2. Enregistrer la demande, l'identité vérifiée, l'opérateur, les dates, le motif, la décision et les références techniques nécessaires, sans secret, QR code, code TOTP ni données métier. Le journal Auth du forfait gratuit ne remplace pas ce registre durable.
3. Après autorisation de l'intervention, révoquer toutes les sessions du compte. Utiliser les fonctions d'administration Auth pour retirer uniquement le facteur perdu ou compromis, après avoir identifié le bon compte et facteur. La documentation Supabase indique que la suppression administrative d'un facteur vérifié déconnecte les sessions actives ; vérifier le résultat sur l'instance cible, sans s'appuyer uniquement sur cette propriété.
4. Faire reconnecter l'utilisateur, enrôler et vérifier un nouveau facteur. Vérifier que l'accès métier est refusé avant cette confirmation et rétabli ensuite selon ses droits. Si un autre facteur est conservé, l'utilisateur peut actuellement s'en servir pour se reconnecter. L'application ne force pas encore un nouvel enrôlement dans ce cas : ce point reste à résoudre avant activation de la procédure demandée. Aucun contournement permanent n'est prévu.

La référence Supabase MFA standard ne propose pas de codes de secours ; une API distincte expérimentale est documentée mais n'est pas activée ici. Une deuxième application ou un deuxième appareil indépendant peut servir de facteur supplémentaire, sous réserve des limites Supabase et de la politique opérationnelle à décider.

## Hors ligne et transition

L'application modifiée exige une vérification serveur en ligne pour afficher les documents enregistrés ; le cache chiffré reste conservé selon son cycle existant. Aucun code TOTP n'est vérifié hors réseau. La révocation ou la suppression d'un facteur ne peut pas être connue par un appareil déconnecté. Un appareil ayant conservé l'ancienne application et déjà hors ligne ne peut pas recevoir ce correctif à distance : organiser une reconnexion et une mise à jour contrôlées avant de considérer la transition terminée. Les copies déjà exportées ne sont pas récupérables par l'application.

## Avant toute activation

- Vérifier la configuration Auth TOTP (enrôlement et vérification), les schémas exposés, les fonctions, policies, buckets privés, URL signées et tâches privilégiées sur une instance complète de préproduction avec comptes et données synthétiques.
- Appliquer toutes les migrations sur cette instance, exécuter les contrôles de sécurité et les parcours sur ordinateur et téléphone ; tester les anciennes sessions, le retrait de facteur, les appels directs et l'isolation entre comptes. Examiner les limites de disponibilité et de conservation propres au projet.
- Valider la procédure de récupération, l'identité des opérateurs, la journalisation durable et la gestion des anciens clients hors ligne. Préparer sauvegarde, surveillance, retour arrière et communication aux utilisateurs.
- Solliciter une autorisation distincte pour toute configuration ou migration distante, déploiement et vérification sur des comptes réels. Aucune opération distante n'est réalisée par cette préparation.

Le TOTP est compris dans le forfait gratuit ; les limites de durée et d'inactivité de session avancées sont réservées aux offres payantes. Aucune souscription n'est nécessaire ni prévue. Sources : [MFA Supabase](https://supabase.com/docs/guides/auth/auth-mfa), [sessions](https://supabase.com/docs/guides/auth/sessions), [tarifs](https://supabase.com/pricing), [suppression administrative d'un facteur](https://supabase.com/docs/reference/javascript/auth-admin-deletefactor), [API MFA](https://supabase.com/docs/reference/javascript/auth-mfa), [codes de récupération expérimentaux](https://supabase.com/docs/reference/javascript/auth-mfa-recovery-codes-verify).
