
import React, { ReactNode, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ROUTE_PATHS, APP_NAME } from '../constants';
import { Button } from './common/Button';
import { UserRole } from '../types';

interface LayoutProps {
  children: ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { currentUser, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate(ROUTE_PATHS.LOGIN);
  };

  const commonNavLinks = [
    { path: ROUTE_PATHS.DASHBOARD, label: 'Dashboard', icon: HomeIcon },
    { path: ROUTE_PATHS.PRODUCTS, label: 'Produits', icon: CubeIcon },
    { path: ROUTE_PATHS.NEW_SALE, label: 'Nouvelle Vente', icon: ShoppingCartIcon },
    { path: ROUTE_PATHS.SALES, label: 'Historique Ventes', icon: ClipboardDocumentListIcon },
    { path: ROUTE_PATHS.CLIENTS, label: 'Clients', icon: UsersIcon },
    { path: ROUTE_PATHS.REPORTS, label: 'Rapports', icon: ChartBarIcon },
  ];

  const adminNavLinks = [
    { path: ROUTE_PATHS.USERS, label: 'Utilisateurs', icon: UserGroupIcon },
  ];

  const navLinks = isAdmin ? [...commonNavLinks, ...adminNavLinks] : commonNavLinks;

  const NavItem: React.FC<{ path: string, label: string, IconComponent: React.FC<React.SVGProps<SVGSVGElement>> }> = ({ path, label, IconComponent }) => (
    <NavLink
      to={path}
      className={({ isActive }) =>
        `flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors duration-150 ${
          isActive
            ? 'bg-indigo-700 text-white'
            : 'text-indigo-100 hover:bg-indigo-500 hover:bg-opacity-75'
        }`
      }
      onClick={() => setIsMobileMenuOpen(false)} // Close mobile menu on click
    >
      <IconComponent className="h-5 w-5 mr-2" />
      {label}
    </NavLink>
  );
  
  if (!currentUser) {
    return <>{children}</>; // Render children directly if not logged in (e.g., LoginPage)
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Sidebar */}
      <div className={`bg-indigo-600 text-white w-full lg:w-64 transition-all duration-300 ease-in-out ${isMobileMenuOpen ? 'block' : 'hidden'} lg:block fixed lg:relative h-full z-20 lg:z-auto`}>
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between h-16 px-4 border-b border-indigo-500 lg:border-none">
             <span className="text-xl font-bold">{APP_NAME}</span>
             <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-indigo-200 hover:text-white lg:hidden"
                aria-label="Close menu"
              >
                <XMarkIcon className="h-6 w-6" />
              </button>
          </div>
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {navLinks.map(link => (
              <NavItem key={link.path} path={link.path} label={link.label} IconComponent={link.icon} />
            ))}
          </nav>
          <div className="p-4 border-t border-indigo-500">
            <div className="text-sm text-indigo-200 mb-2">Connecté: {currentUser.fullName} ({currentUser.role})</div>
            <Button variant="secondary" onClick={handleLogout} fullWidth>
              <ArrowLeftOnRectangleIcon className="h-5 w-5 mr-2 inline-block" />
              Déconnexion
            </Button>
          </div>
        </div>
      </div>

      {/* Main content area */}
      <div className="flex-1 flex flex-col">
        {/* Top bar for mobile, includes hamburger */}
        <header className="lg:hidden bg-white shadow-md h-16 flex items-center justify-between px-4 sticky top-0 z-10">
            <span className="text-xl font-bold text-indigo-600">{APP_NAME}</span>
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-gray-600 hover:text-gray-900"
              aria-label="Open menu"
            >
              <Bars3Icon className="h-6 w-6" />
            </button>
        </header>
        <main className="flex-1 p-6 bg-gray-100 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

// Placeholder Icon Components (replace with actual Heroicons or other SVGs)
const IconBase: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props} />
);
const HomeIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955a.75.75 0 011.06 0l8.955 8.955M3.75 12H20.25m-16.5 0V21h6.75v-7.5h3v7.5h6.75V12m-16.5 0h-.375c-.621 0-1.125.504-1.125 1.125V21h4.125v-6.75A2.25 2.25 0 018.25 12h7.5a2.25 2.25 0 012.25 2.25v6.75H21.25V13.125c0-.621-.504-1.125-1.125-1.125h-.375m-16.5 0A2.25 2.25 0 001.5 9.75V6.75A2.25 2.25 0 013.75 4.5h16.5A2.25 2.25 0 0122.5 6.75v3a2.25 2.25 0 00-2.25 2.25m-16.5 0a2.25 2.25 0 00-2.25 2.25M12 4.875A2.625 2.625 0 1012 10.125a2.625 2.625 0 000-5.25z" /></IconBase>
);
const CubeIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" /></IconBase>
);
const ShoppingCartIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" /></IconBase>
);
const ClipboardDocumentListIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM10.5 16.5h.008v.008h-.008V16.5zm0-3h.008v.008h-.008V13.5zm0-3h.008v.008h-.008V10.5z" /></IconBase>
);
const UsersIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" /></IconBase>
);
const ChartBarIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h3.75c.621 0 1.125.504 1.125 1.125v6.75c0 .621-.504 1.125-1.125 1.125h-3.75A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-3.75a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125v15.75c0 .621-.504 1.125-1.125 1.125h-3.75a1.125 1.125 0 01-1.125-1.125V4.125z" /></IconBase>
);
const UserGroupIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-3.741-3.741M21 12a9 9 0 11-18 0 9 9 0 0118 0zM12 10.5h.008v.008H12V10.5zm-3.75 0h.008v.008H8.25V10.5zm7.5 0h.008v.008h-.008V10.5zm-3.75 2.25h.008v.008H12v-.008zM8.25 12.75h.008v.008H8.25V12.75zm7.5 0h.008v.008h-.008v-.008zm-3.75 2.25h.008v.008H12V15zm-3.75 0h.008v.008H8.25V15zM12 3a1 1 0 00-1 1v2.818l-1.036.207A3 3 0 008.25 9.182V12a3 3 0 003 3h1.5a3 3 0 003-3V9.182a3 3 0 00-1.714-2.975L13 6.818V4a1 1 0 00-1-1z" /></IconBase>
);
const ArrowLeftOnRectangleIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" /></IconBase>
);
const Bars3Icon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" /></IconBase>
);
const XMarkIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></IconBase>
);


export default Layout;