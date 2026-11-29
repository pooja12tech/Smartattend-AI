import React, { useState, useEffect, Suspense, lazy } from 'react';
import OfflineBanner from './components/OfflineBanner';
import PwaUpdateToast from './components/PwaUpdateToast';
import IosInstallBanner from './components/IosInstallBanner';
import { ToastContainer, toast } from './components/ui/Toast';
import SmartAttendLoader from './components/ui/SmartAttendLoader';
import { api, getDeviceId } from './api';

const LoginView = lazy(() => import('./components/LoginView'));
const StudentPortal = lazy(() => import('./components/StudentPortal'));
const FacultyPortal = lazy(() => import('./components/FacultyPortal'));
const AdminPortal = lazy(() => import('./components/AdminPortal'));

import { getCleanPath, replacePath, parsePath } from './router';
import { useMediaQuery } from './hooks/useMediaQuery';
import { clearPwaUserData } from './pwa/pwaManager';

export default function App() {
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('smartattend_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [backendOnline, setBackendOnline] = useState(false);

  // Poll backend health status with visibility awareness to preserve mobile battery & network
  useEffect(() => {
    let interval = null;
    const checkHealth = async () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      try {
        const res = await api.getHealth();
        if (res.status === 'ONLINE') {
          setBackendOnline(true);
        }
      } catch (err) {
        setBackendOnline(false);
      }
    };

    checkHealth();
    interval = setInterval(checkHealth, 15000);
    const handleVisibility = () => {
      if (typeof document !== 'undefined' && !document.hidden) checkHealth();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      if (interval) clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const handleLoginSuccess = (user, bindingStatus) => {
    setCurrentUser(user);
    localStorage.setItem('smartattend_current_user', JSON.stringify(user));

    // Preserve bookmarkable clean path if it matches user's role, otherwise route to role default
    const { role: pathRole } = parsePath();
    const userRole = user?.role;
    if (pathRole !== userRole) {
      if (userRole === 'admin') replacePath('/admin/overview');
      else if (userRole === 'faculty') replacePath('/faculty/home');
      else if (userRole === 'student') replacePath('/student/home');
    }
  };

  // Listen for expired authentication tokens and prompt clean re-login
  useEffect(() => {
    const handleAuthExpired = (e) => {
      const msg = e?.detail?.message || 'Authentication session has expired. Please log in again.';
      toast.error(msg);
      handleLogout();
    };
    window.addEventListener('smartattend:auth-expired', handleAuthExpired);
    return () => window.removeEventListener('smartattend:auth-expired', handleAuthExpired);
  }, []);

  const handleLogout = () => {
    api.logout();
    clearPwaUserData();
    setCurrentUser(null);
    localStorage.removeItem('smartattend_current_user');
    replacePath('/login');
  };

  // Synchronize clean URL path with user session on mount
  useEffect(() => {
    const { fullPath, role: pathRole } = parsePath();
    if (!currentUser) {
      if (!fullPath || fullPath === '/' || fullPath.startsWith('/student') || fullPath.startsWith('/faculty') || fullPath.startsWith('/admin')) {
        replacePath('/login');
      }
    } else {
      const userRole = currentUser.role;
      if (!fullPath || fullPath === '/' || fullPath === '/login' || pathRole !== userRole) {
        if (userRole === 'admin') replacePath('/admin/overview');
        else if (userRole === 'faculty') replacePath('/faculty/home');
        else if (userRole === 'student') replacePath('/student/home');
      }
    }
  }, [currentUser]);

  // Dynamically sync Android status bar theme-color
  useEffect(() => {
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', '#F8FAF9');
    }
  }, [isDesktop]);

  return (
    <div className="min-h-dvh flex flex-col font-sans bg-[#F8FAF9] text-[#111827]">
      {/* In-app Toast Notifications */}
      <ToastContainer />

      {/* Network Offline Status Banner */}
      <OfflineBanner />

      {/* iOS Safari Add to Home Screen Instructions */}
      <IosInstallBanner />

      {/* PWA Update Ready Toast */}
      <PwaUpdateToast />

      {/* Main Portal View */}
      <main className="flex-1">
        <Suspense fallback={<SmartAttendLoader variant="fullscreen" />}>
          {!currentUser ? (
            <LoginView onLoginSuccess={handleLoginSuccess} />
          ) : currentUser.role === 'student' ? (
            <StudentPortal
              user={currentUser}
              onLogout={handleLogout}
            />
          ) : currentUser.role === 'faculty' ? (
            <FacultyPortal user={currentUser} onLogout={handleLogout} />
          ) : currentUser.role === 'admin' ? (
            <AdminPortal user={currentUser} onLogout={handleLogout} />
          ) : (
            <LoginView onLoginSuccess={handleLoginSuccess} />
          )}
        </Suspense>
      </main>
    </div>
  );
}
