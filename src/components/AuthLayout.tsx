import { Link, Outlet } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { LOGO_PATHS } from '../utils/constants';
import './AuthLayout.css';

/** Authentication flows retain their own forms and session handling. */
export default function AuthLayout() {
  return (
    <div className="f78-auth">
      <aside className="f78-auth-story">
        <Link to="/" className="f78-auth-brand"><img src={LOGO_PATHS.default} alt="Écusson des formateurs incendie de structure" /><span>FLASHOVER<span>78</span><small>FORMATEURS INCENDIE DE STRUCTURE</small></span></Link>
        <div><span className="f78-auth-kicker">[ 78 ] · L’ESPACE DES FORMATEURS</span><h1>Préparer.<br />Former.<br /><span>Partager<br />l’expérience.</span></h1><p>Vos sessions, vos documents et le suivi terrain.<br />Un espace commun pour votre équipe.</p></div>
        <span className="f78-auth-caption">INCENDIE DE STRUCTURE · SDIS 78</span>
      </aside>
      <div className="f78-auth-panel">
        <Link to="/" className="f78-auth-back"><ArrowLeft size={15} /> Retour à l’accueil</Link>
        <main><Outlet /></main>
        <footer>© {new Date().getFullYear()} Flashover78</footer>
      </div>
    </div>
  );
}
