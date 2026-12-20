import { Outlet, useLocation } from 'react-router-dom';
import { APP_ROUTES } from '../utils/constants';
import './WorkspaceStyles.css';
import Navigation from './Navigation';
import Header from './Header';
import Sidebar from './Sidebar';
import { type CSSProperties, useState } from 'react';

const DEFAULT_SIDEBAR_WIDTH = 288;
const COLLAPSED_SIDEBAR_WIDTH = 88;

function Layout() {
  const { pathname } = useLocation();
  const workspace = [
    { path: APP_ROUTES.CALENDAR, id: 'calendar', number: '01', label: 'Calendrier' },
    { path: APP_ROUTES.BRULAGE, id: 'brulage', number: '02', label: 'Brûlage' },
    { path: APP_ROUTES.CARPOOL, id: 'carpool', number: '03', label: 'Covoiturage' },
    { path: APP_ROUTES.RESOURCES, id: 'resources', number: '04', label: 'Ressources' },
    { path: APP_ROUTES.DASHBOARD, id: 'dashboard', number: '05', label: 'Tableau de bord' },
    { path: APP_ROUTES.ACCOUNT, id: 'account', number: '06', label: 'Mon compte' },
    // Match administration before its parent settings route.
    { path: APP_ROUTES.ADMIN_SETTINGS, id: 'admin', number: '08', label: 'Administration' },
    { path: APP_ROUTES.SETTINGS, id: 'settings', number: '07', label: 'Paramètres' },
  ].find(({ path }) => pathname === path || pathname.startsWith(`${path}/`));
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [desktopSidebarWidth, setDesktopSidebarWidth] = useState(DEFAULT_SIDEBAR_WIDTH);
  const [desktopSidebarCollapsed, setDesktopSidebarCollapsed] = useState(false);

  const handleMenuClick = () => {
    setSidebarOpen(true);
  };

  const sidebarOffset = desktopSidebarCollapsed ? COLLAPSED_SIDEBAR_WIDTH : desktopSidebarWidth;
  const layoutStyle = {
    '--sidebar-offset': `${sidebarOffset}px`,
  } as CSSProperties;

  return (
    <div className="f78-app-layout min-h-screen bg-surface text-on-surface" data-f78-module={workspace?.id} style={layoutStyle}>
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        desktopWidth={desktopSidebarWidth}
        isDesktopCollapsed={desktopSidebarCollapsed}
        onDesktopWidthChange={setDesktopSidebarWidth}
        onDesktopCollapsedChange={setDesktopSidebarCollapsed}
      />

      <div className="flex min-h-screen flex-col transition-[padding] duration-300 lg:pl-[var(--sidebar-offset)]">
        <Header onMenuClick={handleMenuClick} />
        <main className="f78-module-main mx-auto flex-1 px-4 py-5 pb-28 transition-[padding] w-full max-w-6xl sm:px-6 lg:max-w-none lg:px-8 lg:py-8 lg:pb-10 xl:px-10">
          {workspace && (
            <div className="f78-workspace-marker">
              <span>[ {workspace.number} / 08 ]</span><span>{workspace.label}</span><span className="f78-workspace-wordmark">FLASHOVER78</span>
            </div>
          )}
          <Outlet />
        </main>
        <Navigation />
      </div>
    </div>
  );
}

export default Layout;
