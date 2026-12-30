import { useEffect } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import Navbar from './Navbar';

const wideMainForPath = (pathname: string) =>
  pathname === '/calculator' ||
  pathname === '/deals' ||
  pathname === '/project-manager' ||
  pathname.startsWith('/project-manager/');

const AppLayout = () => {
  const { user, loading } = useAuth();
  const { pathname } = useLocation();
  const wideMain = wideMainForPath(pathname);
  const section = pathname.split('/')[1];
  // Cada módulo empieza desde arriba
  useEffect(() => { window.scrollTo(0, 0); }, [section]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="inventory-shell min-h-screen bg-background">
      <Navbar />
      <main
        className={
          wideMain
            ? 'mx-auto w-full max-w-[1600px] px-3 pb-32 pt-6 sm:px-5 md:pb-12 lg:px-7'
            : 'mx-auto w-full max-w-7xl px-4 pb-32 pt-6 sm:px-5 md:pb-12 lg:px-7'
        }
      >
        <div key={section} className="page-enter"><Outlet /></div>
      </main>
    </div>
  );
};

export default AppLayout;
