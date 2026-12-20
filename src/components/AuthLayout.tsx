import { Link, Outlet } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import './AuthLayout.css';

/** Authentication flows retain their own forms and session handling. */
export default function AuthLayout() {
  return (
    <div className="f78-auth">
      <div className="f78-auth-panel">
        <Link to="/" className="f78-auth-back"><ArrowLeft size={15} /> Retour à l’accueil</Link>
        <main><Outlet /></main>
        <footer>© {new Date().getFullYear()} Flashover78</footer>
      </div>
    </div>
  );
}
