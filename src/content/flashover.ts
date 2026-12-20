import { BookOpen, CalendarDays, CarFront, Flame, LayoutDashboard } from 'lucide-react';
import { APP_ROUTES } from '../utils/constants';

export const FLASHOVER_MODULES = [
  { title: 'Brûlage', description: 'Main courante, suivi médical et demandes de réparation. Les documents TDL / FO et MaF au même endroit.', shortDescription: 'Documents et suivi des séquences de brûlage', icon: Flame, route: APP_ROUTES.BRULAGE },
  { title: 'Calendrier', description: 'Retrouvez les sessions de formation, leurs détails et vos prochaines échéances.', shortDescription: 'Sessions, rendez-vous et échéances', icon: CalendarDays, route: APP_ROUTES.CALENDAR },
  { title: 'Covoiturage', description: 'Proposez un trajet, recherchez une place et suivez les demandes de vos collègues.', shortDescription: 'Proposer ou rejoindre un trajet', icon: CarFront, route: APP_ROUTES.CARPOOL },
  { title: 'Ressources', description: 'Consultez les documents SDIS 78, les GDO / GTO et les lectures. Retrouvez vos favoris et vos documents enregistrés hors ligne.', shortDescription: 'Référentiels, supports et lectures', icon: BookOpen, route: APP_ROUTES.RESOURCES },
  { title: 'Tableau de bord', description: 'Gardez une vue sur les prochaines sessions, les échéances et la coordination des trajets.', shortDescription: 'Échéances et actions à suivre', icon: LayoutDashboard, route: APP_ROUTES.DASHBOARD },
];

export const FLASHOVER_FAQ = [
  { question: 'Comment accéder à mon espace ?', answer: 'Utilisez « Accéder à l’application » pour retrouver la connexion Flashover78. Si vous êtes déjà connecté, votre espace s’ouvre directement. Les modules restent accessibles selon les droits de votre compte.' },
  { question: 'Où trouver les documents de brûlage ?', answer: 'L’espace Brûlage regroupe les documents TDL / FO et MaF, la main courante, les demandes de réparation et le suivi médical. Les fonctions de suivi médical disponibles dépendent des qualifications associées à votre compte.' },
  { question: 'Puis-je consulter des documents sans réseau ?', answer: 'Depuis les ressources, enregistrez à l’avance les documents dont vous avez besoin pour une consultation hors ligne. Les informations mises à jour et les autres services nécessitent une connexion.' },
  { question: 'Comment retrouver mes formulaires ?', answer: 'Votre compte permet de retrouver le résumé de vos formulaires enregistrés. Les possibilités de modification dépendent du type de formulaire et des délais prévus dans l’application.' },
];
