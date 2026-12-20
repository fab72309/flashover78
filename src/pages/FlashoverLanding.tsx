import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, Check, ChevronDown, FileText, Flame, HeartPulse, Menu, ShieldCheck, Wrench, X } from 'lucide-react';
import { APP_ROUTES, LOGO_PATHS } from '../utils/constants';
import { FLASHOVER_FAQ, FLASHOVER_MODULES } from '../content/flashover';
import { ThemeProvider } from '../contexts/ThemeContext';
import './FlashoverLanding.css';

function Brand() {
  return <Link to="/" className="f78-brand" aria-label="Flashover78 — accueil"><img src={LOGO_PATHS.default} alt="Écusson des formateurs incendie de structure des Yvelines" width="44" height="44" /><span>FLASHOVER<span className="f78-brand-number">78</span><small>FORMATEURS INCENDIE DE STRUCTURE</small></span></Link>;
}

function LandingContent() {
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Flashover78 — L’espace des formateurs incendie de structure';
    return () => { document.title = previousTitle; };
  }, []);

  const operationalLinks = [
    { title: 'Main courante', icon: FileText, route: APP_ROUTES.MAIN_COURANTE, text: 'Consigner les conditions et le déroulement de la session.' },
    { title: 'Suivi médical', icon: HeartPulse, route: APP_ROUTES.BRULAGE, text: 'Accéder au suivi lié à votre fonction de formateur.' },
    { title: 'Demande de réparation', icon: Wrench, route: APP_ROUTES.EQUIPMENT_REPAIR_REQUEST, text: 'Signaler un besoin concernant le matériel ou l’habillement.' },
  ];

  return (
    <div className="f78-site">
      <a className="f78-skip" href="#contenu">Aller au contenu</a>
      <div className="f78-topline"><span>SDIS 78</span><span className="f78-topline-copy">Un espace commun, au service de la formation.</span><Link to={APP_ROUTES.HOME}>Ouvrir mon espace <ArrowRight size={14} /></Link></div>
      <header className="f78-header">
        <div className="f78-header-inner"><Brand />
          <button ref={toggleRef} className="f78-menu-toggle" aria-expanded={menuOpen} aria-controls="f78-navigation" aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={22} /> : <Menu size={22} />}</button>
          <nav id="f78-navigation" aria-label="Navigation principale" className={menuOpen ? 'f78-nav is-open' : 'f78-nav'} onKeyDown={e => { if (e.key === 'Escape') { setMenuOpen(false); toggleRef.current?.focus(); } }}>
            <a href="#espaces" onClick={() => setMenuOpen(false)}>Les espaces</a><a href="#terrain" onClick={() => setMenuOpen(false)}>Sur le terrain</a><a href="#questions" onClick={() => setMenuOpen(false)}>Questions utiles</a><Link className="f78-button f78-button-small" to={APP_ROUTES.HOME}>Accéder à l’application <ArrowRight size={16} /></Link>
          </nav>
        </div>
      </header>
      <main id="contenu">
        <section className="f78-hero" aria-labelledby="f78-title">
          <div className="f78-grid-art" aria-hidden="true"><i /><i /><i /><i /></div>
          <div className="f78-hero-copy"><span className="f78-eyebrow"><span>//</span> FORMER ENSEMBLE <span>//</span></span>
            <h1 id="f78-title">Préparer. Former.<br /><span>Partager l’expérience.</span></h1>
            <p>L’espace des formateurs incendie de structure du SDIS 78.<br className="f78-desktop-break" /> Vos sessions, vos documents et le suivi terrain, réunis.</p>
            <div className="f78-hero-actions"><Link className="f78-button" to={APP_ROUTES.HOME}>Accéder à l’application <ArrowRight size={18} /></Link><a className="f78-button f78-button-secondary" href="#espaces">Découvrir les espaces <ArrowDown size={16} /></a></div>
            <span className="f78-hero-note"><ShieldCheck size={14} /> Un espace réservé aux utilisateurs connectés</span>
          </div>
          <div className="f78-workspace framed">
            <div className="f78-workspace-bar"><span><span className="f78-dot" /> FLASHOVER78</span><span>LES OUTILS DU FORMATEUR</span><span>[ 78 ]</span></div>
            <div className="f78-workspace-body"><div className="f78-workspace-intro"><span className="f78-eyebrow">PRÉPARER LA PROCHAINE SESSION</span><h2>Tout commence<br />par une bonne préparation.</h2><p>Un accès direct aux outils que vous utilisez avant, pendant et après la formation.</p><Link to={APP_ROUTES.CALENDAR}>Retrouver le calendrier <ArrowRight size={16} /></Link></div>
              <div className="f78-workspace-links">{FLASHOVER_MODULES.slice(0, 4).map(({ title, shortDescription, icon: Icon, route }) => <Link key={route} to={route}><span className="f78-icon"><Icon size={20} /></span><span><strong>{title}</strong><small>{shortDescription}</small></span><ArrowRight size={17} /></Link>)}</div>
            </div>
          </div>
        </section>
        <div className="f78-disciplines framed"><span>INCENDIE<br /><strong>DE STRUCTURE</strong></span><span>RSFR<small>Responsable, Sécurité Feu Réel</small></span><span>FOR INC<small>Formateur incendie</small></span><span>FOR BAT<small>Formateur Binôme d’Attaque</small></span></div>
        <section id="espaces" className="f78-section framed" aria-labelledby="f78-modules-title"><div className="f78-section-marker"><span>[ 01 / 03 ]</span> LES ESPACES</div><div className="f78-section-heading"><span className="f78-eyebrow">// VOTRE QUOTIDIEN //</span><h2 id="f78-modules-title">Les bons outils.<br /><span>Au même endroit.</span></h2><p>Préparer une séquence, retrouver un document ou organiser un trajet.<br className="f78-desktop-break" /> Choisissez votre point d’entrée.</p></div>
          <div className="f78-module-grid">{FLASHOVER_MODULES.map(({ title, description, icon: Icon, route }, index) => <Link className={`f78-module${index === 0 ? ' f78-module-featured' : ''}`} key={route} to={route}><div className="f78-module-top"><Icon size={23} strokeWidth={1.5} /><span>0{index + 1}</span></div><h3>{title}</h3><p>{description}</p><span className="f78-module-link">Ouvrir l’espace <ArrowRight size={16} /></span>{index === 0 && <Flame className="f78-module-flame" size={180} strokeWidth={.7} aria-hidden="true" />}</Link>)}</div>
        </section>
        <section id="terrain" className="f78-section framed" aria-labelledby="f78-terrain-title"><div className="f78-section-marker"><span>[ 02 / 03 ]</span> SUR LE TERRAIN</div><div className="f78-terrain-intro"><div><span className="f78-eyebrow">// AVANT · PENDANT · APRÈS //</span><h2 id="f78-terrain-title">Former, c’est aussi<br /><span>assurer le suivi.</span></h2></div><p>Retrouvez les formulaires et les documents associés aux séquences de brûlage, dans la continuité de votre activité.</p></div>
          <div className="f78-terrain-grid">{operationalLinks.map(({ title, icon: Icon, route, text }) => <Link to={route} key={title}><Icon size={22} strokeWidth={1.5} /><h3>{title}</h3><p>{text}</p><span>Accéder au formulaire <ArrowRight size={16} /></span></Link>)}</div>
          <div className="f78-documents"><div><Check size={18} /><span>Documents TDL / FO</span></div><div><Check size={18} /><span>Documents MaF</span></div><Link to={APP_ROUTES.BRULAGE}>Retrouver les référentiels <ArrowRight size={16} /></Link></div>
        </section>
        <section className="f78-callout framed"><span className="f78-eyebrow">// FLASHOVER78 //</span><h2>Votre prochaine session<br />se prépare ici.</h2><p>Retrouvez votre espace et les outils de votre équipe.</p><Link className="f78-button" to={APP_ROUTES.HOME}>Ouvrir mon espace <ArrowRight size={18} /></Link></section>
        <section id="questions" className="f78-section framed f78-faq" aria-labelledby="f78-faq-title"><div className="f78-section-marker"><span>[ 03 / 03 ]</span> QUESTIONS UTILES</div><div className="f78-faq-layout"><div><span className="f78-eyebrow">// BESOIN D’UN REPÈRE ? //</span><h2 id="f78-faq-title">Quelques réponses<br /><span>avant de commencer.</span></h2></div><div>{FLASHOVER_FAQ.map(({ question, answer }) => <details key={question}><summary>{question}<ChevronDown size={17} /></summary><p>{answer}</p></details>)}</div></div></section>
      </main>
      <footer className="f78-footer framed"><div><Brand /><p>Préparer, former et partager l’expérience.</p></div><nav aria-label="Liens de pied de page"><Link to={APP_ROUTES.HOME}>Mon espace</Link><Link to={APP_ROUTES.RESOURCES}>Ressources</Link><Link to={APP_ROUTES.ACCOUNT}>Mon compte</Link></nav><div className="f78-footer-bottom"><span>© {new Date().getFullYear()} Flashover78</span><span>FORMATEURS INCENDIE DE STRUCTURE · SDIS 78</span></div></footer>
    </div>
  );
}

export default function FlashoverLanding() {
  return <ThemeProvider><LandingContent /></ThemeProvider>;
}
