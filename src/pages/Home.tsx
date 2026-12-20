import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { APP_ROUTES } from '../utils/constants';
import { ArrowRight, Calendar, CarFront, Monitor, Smartphone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FLASHOVER_MODULES } from '../content/flashover';
import './Home.css';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../contexts/AuthContext';
import { listEvents } from '../services/supabaseService';
import { listMyCarpoolPosts } from '../services/carpoolMobilityService';
import type { CalendarEvent } from '../types';
import { logClientFailure } from '../utils/clientDiagnostics';

type InterfaceMode = 'mobile' | 'desktop';

const INTERFACE_MODE_STORAGE_KEY = 'flashover78-interface-mode';

function getInitialInterfaceMode(): InterfaceMode {
  if (typeof window === 'undefined') {
    return 'desktop';
  }

  const storedMode = window.localStorage.getItem(INTERFACE_MODE_STORAGE_KEY);
  if (storedMode === 'mobile' || storedMode === 'desktop') {
    return storedMode;
  }

  return window.matchMedia('(max-width: 1023px)').matches ? 'mobile' : 'desktop';
}

function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [interfaceMode, setInterfaceMode] = useState<InterfaceMode>(getInitialInterfaceMode);
  const [upcomingSessions, setUpcomingSessions] = useState<CalendarEvent[]>([]);
  const [pendingCarpoolRequests, setPendingCarpoolRequests] = useState(0);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [overviewError, setOverviewError] = useState(false);
  useEffect(() => {
    window.localStorage.setItem(INTERFACE_MODE_STORAGE_KEY, interfaceMode);
  }, [interfaceMode]);

  useEffect(() => {
    if (!user) {
      return;
    }

    let isMounted = true;

    const loadOverview = async () => {
      setOverviewLoading(true);
      setOverviewError(false);

      try {
        const [events, myPosts] = await Promise.all([
          listEvents(),
          listMyCarpoolPosts(user.id),
        ]);
        const now = new Date();
        const horizon = new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000);
        const sessions = events
          .filter((event) => event.date >= now && event.date <= horizon)
          .sort((first, second) => first.date.getTime() - second.date.getTime())
          .slice(0, 3);
        const pendingRequests = new Map(
          myPosts
            .flatMap((post) => post.matches.filter((match) => match.status === 'pending').map((match) => [match.id, match]))
        ).size;

        if (isMounted) {
          setUpcomingSessions(sessions);
          setPendingCarpoolRequests(pendingRequests);
        }
      } catch {
        logClientFailure('Chargement de l’accueil impossible');
        if (isMounted) {
          setOverviewError(true);
        }
      } finally {
        if (isMounted) {
          setOverviewLoading(false);
        }
      }
    };

    loadOverview();

    return () => {
      isMounted = false;
    };
  }, [user]);

  return (
    <div className={`f78-home f78-home-${interfaceMode}`}>
      <section className="f78-home-intro">
        <div className="f78-home-kicker"><span>[ 78 ]</span> ESPACE FORMATEUR</div>
        <div className="f78-home-title-row">
          <div><h1>Votre espace formation<span>.</span></h1><p>Préparer les sessions. Retrouver l’essentiel. Assurer le suivi.</p></div>
          <div className="f78-home-modes" role="group" aria-label="Mode d’affichage">
            <button type="button" onClick={() => setInterfaceMode('mobile')} aria-label="Afficher l’interface mobile" aria-pressed={interfaceMode === 'mobile'} title="Interface mobile"><Smartphone size={17} /></button>
            <button type="button" onClick={() => setInterfaceMode('desktop')} aria-label="Afficher l’interface PC" aria-pressed={interfaceMode === 'desktop'} title="Interface PC"><Monitor size={17} /></button>
          </div>
        </div>
      </section>
      <div className="f78-home-columns">
        <section className="f78-home-modules" aria-label="Espaces de travail">
          {FLASHOVER_MODULES.map(({ title, shortDescription, description, icon: Icon, route }, index) => (
            <Link key={route} to={route} className={`f78-home-module${index === 0 ? ' f78-home-featured' : ''}`}>
              <div className="f78-home-module-top"><Icon size={24} strokeWidth={1.5} /><span>0{index + 1}</span></div>
              <div className="f78-home-module-copy"><h2>{title}</h2><p>{interfaceMode === 'desktop' ? description : shortDescription}</p></div>
              <span className="f78-home-module-link">Ouvrir l’espace <ArrowRight size={17} /></span>
            </Link>
          ))}
        </section>
        <aside className="f78-home-overview">
          <OperationalOverview
            sessions={upcomingSessions}
            pendingCarpoolRequests={pendingCarpoolRequests}
            loading={overviewLoading}
            error={overviewError}
            onOpenCalendar={() => navigate(APP_ROUTES.CALENDAR)}
            onOpenCarpool={() => navigate(APP_ROUTES.CARPOOL)}
            onOpenSession={(sessionId) => navigate(`${APP_ROUTES.TRAINING_SESSION}/${sessionId}`)}
          />
        </aside>
      </div>
    </div>
  );
}

interface OperationalOverviewProps {
  sessions: CalendarEvent[];
  pendingCarpoolRequests: number;
  loading: boolean;
  error: boolean;
  onOpenCalendar: () => void;
  onOpenCarpool: () => void;
  onOpenSession: (sessionId: string) => void;
}

function OperationalOverview({
  sessions,
  pendingCarpoolRequests,
  loading,
  error,
  onOpenCalendar,
  onOpenCarpool,
  onOpenSession,
}: OperationalOverviewProps) {
  return (
    <section className="rounded-[1.6rem] bg-surface-container-lowest p-5 shadow-ambient-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-label-sm uppercase tracking-[0.16em] text-primary">Calendrier</p>
          <h2 className="mt-1 text-headline-md text-on-surface">15 prochains jours</h2>
        </div>
        <button
          type="button"
          onClick={onOpenCalendar}
          className="text-body-md font-semibold text-primary"
        >
          Tout voir
        </button>
      </div>

      <div className="mt-5 min-h-[12rem]">
        {loading ? (
          <div className="flex min-h-[12rem] items-center justify-center" aria-label="Chargement des prochaines sessions">
            <LoadingSpinner />
          </div>
        ) : error ? (
          <div className="flex min-h-[12rem] items-center rounded-lg bg-surface-container px-4 text-body-md text-on-surface-variant">
            Les informations ne sont pas disponibles pour le moment.
          </div>
        ) : sessions.length === 0 ? (
          <div className="flex min-h-[12rem] flex-col items-center justify-center rounded-lg bg-surface-container px-5 text-center">
            <Calendar size={24} className="text-primary" />
            <p className="mt-3 font-semibold text-on-surface">Aucune session prévue</p>
            <p className="mt-1 text-body-md text-on-surface-variant">
              Rien n’est programmé dans les 15 prochains jours.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {sessions.map((session) => (
              <button
                type="button"
                key={session.id}
                onClick={() => onOpenSession(session.id)}
                className="flex w-full items-start gap-3 rounded-lg bg-surface-container p-3 text-left transition-colors hover:bg-surface-container-high"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Calendar size={18} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-on-surface">{session.title}</span>
                  <span className="mt-1 block text-label-md text-on-surface-variant">
                    {format(session.date, "EEE d MMM 'à' HH:mm", { locale: fr })}
                    {session.location ? ` · ${session.location}` : ''}
                  </span>
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onOpenCarpool}
        className="mt-4 flex w-full items-center justify-between gap-4 border-t border-outline-variant/70 pt-4 text-left"
      >
        <span className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <CarFront size={18} />
          </span>
          <span>
            <span className="block font-semibold text-on-surface">Correspondances de co-voiturage</span>
            <span className="block text-label-md text-on-surface-variant">En attente de votre validation</span>
          </span>
        </span>
        <span className="flex h-8 min-w-8 items-center justify-center rounded-full bg-primary px-2 text-sm font-bold text-white">
          {loading || error ? '–' : pendingCarpoolRequests}
        </span>
      </button>
    </section>
  );
}

export default Home;
