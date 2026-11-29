import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import {
  GraduationCap, Lock, User, Eye, EyeOff, ArrowRight,
  AlertTriangle, RefreshCw, Smartphone, Sparkles, Fingerprint
} from 'lucide-react';
import { api, getDeviceId, setCustomDeviceId } from '../api';
import { useMediaQuery } from '../hooks/useMediaQuery';
import SmartAttendLoader from './ui/SmartAttendLoader';

const LoginDesktop = lazy(() => import('./login/LoginDesktop'));

export default function LoginView({ onLoginSuccess }) {
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  // Splash Screen State (Screen 1 Reference)
  const [showSplash, setShowSplash] = useState(() => {
    try {
      return !sessionStorage.getItem('smartattend_splash_dismissed');
    } catch {
      return true;
    }
  });

  const [roleTab, setRoleTab] = useState('student'); // 'student' | 'faculty' | 'admin'
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [deviceId, setDeviceIdState] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [infoMessage, setInfoMessage] = useState(null);

  const [exitToast, setExitToast] = useState(false);
  const lastBackPressRef = useRef(0);
  const exitTimeoutRef = useRef(null);

  // Initialize PWA root history state on login view
  useEffect(() => {
    try {
      if (!window.history.state || !window.history.state.smartattend) {
        window.history.replaceState({ smartattend: true, view: 'login_root' }, '');
        window.history.pushState({ smartattend: true, view: 'login' }, '');
      }
    } catch (e) {}

    const handlePopState = () => {
      const now = Date.now();
      if (now - lastBackPressRef.current < 2000) {
        setExitToast(false);
        window.history.back();
      } else {
        lastBackPressRef.current = now;
        setExitToast(true);
        if (exitTimeoutRef.current) clearTimeout(exitTimeoutRef.current);
        exitTimeoutRef.current = setTimeout(() => setExitToast(false), 2000);
        try {
          window.history.pushState({ smartattend: true, view: 'login' }, '');
        } catch (err) {}
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      if (exitTimeoutRef.current) clearTimeout(exitTimeoutRef.current);
    };
  }, []);

  // Splash auto-dismiss: Instant transition (< 200ms) to ensure lightning-fast mobile launch
  useEffect(() => {
    if (showSplash) {
      const timer = setTimeout(() => {
        handleDismissSplash();
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [showSplash]);

  const handleDismissSplash = () => {
    setShowSplash(false);
    try {
      sessionStorage.setItem('smartattend_splash_dismissed', 'true');
    } catch {}
  };

  const [demoAccounts, setDemoAccounts] = useState([]);

  useEffect(() => {
    setDeviceIdState(getDeviceId());
    // Fetch live demo accounts from backend
    api.getDemoAccounts().then(res => {
      if (res?.accounts) {
        setDemoAccounts(res.accounts);
      }
    }).catch(() => {});
  }, []);

  const handleQuickFill = (role) => {
    setRoleTab(role);
    setError(null);
    if (role === 'student') {
      setIdentifier('STU01');
      setPassword('studentpassword');
      setInfoMessage('Loaded Student demo credentials (STU01 / studentpassword). Click Sign In!');
    } else if (role === 'faculty') {
      setIdentifier('faculty');
      setPassword('facultypassword');
      setInfoMessage('Loaded Faculty demo credentials (faculty / facultypassword). Click Sign In!');
    } else if (role === 'admin') {
      setIdentifier('admin');
      setPassword('adminpassword');
      setInfoMessage('Loaded Admin demo credentials (admin / adminpassword). Click Sign In!');
    }
  };

  const handleRoleTabChange = (newRole) => {
    setRoleTab(newRole);
    setError(null);
    setInfoMessage(null);
    setIdentifier('');
    setPassword('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setInfoMessage(null);

    try {
      const res = await api.login({
        roll_no: identifier.trim(),
        password: password.trim(),
        device_id: deviceId
      });

      if (res.success) {
        onLoginSuccess(res.user, res.binding_status);
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleBiometricLoginSimulation = () => {
    if (!identifier) {
      setError('Please enter your University Roll No. or Faculty ID first.');
      return;
    }
    setInfoMessage('Face ID biometric sensor ready. Enter password to authorize hardware passkey.');
  };

  const regenerateDeviceId = () => {
    const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
    const newId = `DEV-${navigator.platform.includes('Win') ? 'WIN' : 'MOB'}-${rand}`;
    setCustomDeviceId(newId);
    setDeviceIdState(newId);
  };

  // DESKTOP LAYOUT (>= 1024px Viewport - Code-Split)
  if (isDesktop) {
    return (
      <Suspense fallback={<SmartAttendLoader message="Loading desktop portal..." />}>
        <LoginDesktop
          roleTab={roleTab}
          onRoleTabChange={handleRoleTabChange}
          identifier={identifier}
          onIdentifierChange={setIdentifier}
          password={password}
          onPasswordChange={setPassword}
          showPassword={showPassword}
          onToggleShowPassword={() => setShowPassword(!showPassword)}
          rememberMe={rememberMe}
          onRememberMeChange={setRememberMe}
          onSubmit={handleSubmit}
          loading={loading}
          error={error}
          infoMessage={infoMessage}
          onForgotPassword={() => setInfoMessage('For password assistance, please contact the campus administrator or registrar desk.')}
          onBiometricLogin={handleBiometricLoginSimulation}
          deviceId={deviceId}
          onRegenerateDeviceId={regenerateDeviceId}
          demoAccounts={demoAccounts}
          onQuickFill={handleQuickFill}
        />
      </Suspense>
    );
  }

  // SCREEN 1: SPLASH SCREEN (Phone Only - Clean Unified Loader, No Fake Status, No Lines)
  if (showSplash) {
    return (
      <div
        onClick={handleDismissSplash}
        className="fixed inset-0 z-50 bg-[#F8FAF9] flex items-center justify-center cursor-pointer select-none animate-in fade-in duration-300"
      >
        <SmartAttendLoader variant="fullscreen" />
      </div>
    );
  }

  // SCREEN 2: MOBILE LOGIN SCREEN (< 1024px)
  return (
    <div className="min-h-dvh bg-[#F8FAF9] text-[#111827] flex flex-col justify-center items-center px-4 py-8 sm:py-12">
      <div className="w-full max-w-sm sm:max-w-md space-y-6">
        
        {/* Header (Screen 2 Reference) */}
        <div className="text-left space-y-2">
          <picture>
            <source srcSet="/smartattend_logo_128.webp" type="image/webp" />
            <img
              src="/smartattend_logo_128.png"
              alt="SmartAttend Logo"
              width="56"
              height="56"
              loading="eager"
              fetchpriority="high"
              className="w-14 h-14 object-contain mb-1 hover:scale-105 transition-transform"
            />
          </picture>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight">
              Welcome Back
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Sign in to your SmartAttend account
            </p>
          </div>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm space-y-5">
          
          {/* Quick Demo Autofill Bar on Mobile */}
          <div className="flex items-center justify-between bg-slate-50 border border-slate-200/90 rounded-2xl p-1.5 px-3">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Demo</span>
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleQuickFill('student')}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold transition shadow-2xs border ${
                  roleTab === 'student' && identifier === 'STU01'
                    ? 'bg-emerald-700 text-white border-emerald-800'
                    : 'bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border-slate-200'
                }`}
                title="Autofill Student (STU01 / studentpassword)"
              >
                Student
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill('faculty')}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold transition shadow-2xs border ${
                  roleTab === 'faculty' && identifier === 'faculty'
                    ? 'bg-emerald-700 text-white border-emerald-800'
                    : 'bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border-slate-200'
                }`}
                title="Autofill Faculty (faculty / facultypassword)"
              >
                Faculty
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill('admin')}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold transition shadow-2xs border ${
                  roleTab === 'admin' && identifier === 'admin'
                    ? 'bg-emerald-700 text-white border-emerald-800'
                    : 'bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border-slate-200'
                }`}
                title="Autofill Admin (admin / adminpassword)"
              >
                Admin
              </button>
            </div>
          </div>

          {/* Role Selector Tabs (Preserves Faculty & Admin access) */}
          <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200/80">
            <button
              type="button"
              onClick={() => handleRoleTabChange('student')}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                roleTab === 'student'
                  ? 'bg-[#1A4731] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Student
            </button>
            <button
              type="button"
              onClick={() => handleRoleTabChange('faculty')}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                roleTab === 'faculty'
                  ? 'bg-[#1A4731] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Faculty
            </button>
            <button
              type="button"
              onClick={() => handleRoleTabChange('admin')}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                roleTab === 'admin'
                  ? 'bg-[#1A4731] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Admin
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Authentication Failed</p>
                <p className="mt-0.5 text-rose-600/90">{error}</p>
              </div>
            </div>
          )}

          {/* Info Toast */}
          {infoMessage && (
            <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <Fingerprint className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{infoMessage}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {roleTab === 'student' ? 'University Roll No.' : roleTab === 'faculty' ? 'Faculty ID' : 'Admin ID'}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={roleTab === 'student' ? '23CSE123' : roleTab === 'faculty' ? 'FAC01' : 'ADM01'}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-sm text-[#111827] placeholder-slate-400 focus:outline-none focus:border-[#1A4731] focus:ring-1 focus:ring-[#1A4731] transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-10 py-3 text-sm text-[#111827] placeholder-slate-400 focus:outline-none focus:border-[#1A4731] focus:ring-1 focus:ring-[#1A4731] transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 focus:outline-none"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password (Screen 2 Reference) */}
            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none text-slate-600">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded text-[#1A4731] border-slate-300 focus:ring-[#1A4731]"
                />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                onClick={() => setInfoMessage('For password assistance, please contact the campus administrator or registrar desk.')}
                className="text-[#1A4731] font-semibold hover:underline"
              >
                Forgot password?
              </button>
            </div>

            {/* Primary Sign In Button (Screen 2 Reference) */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-2xl font-bold text-sm text-white bg-[#1A4731] hover:bg-[#143826] active:scale-[0.99] transition shadow-md shadow-emerald-950/20 flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </form>

          {/* Divider "or continue with" (Screen 2 Reference) */}
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-3 text-slate-400">or continue with</span>
            </div>
          </div>

          {/* Face ID / Biometric Login Button (Screen 2 Reference) */}
          <button
            type="button"
            onClick={handleBiometricLoginSimulation}
            className="w-full py-3 px-4 rounded-2xl bg-white border border-slate-200/90 hover:bg-slate-50 text-[#111827] text-xs font-bold transition flex items-center justify-center gap-2 shadow-sm"
          >
            <Fingerprint className="w-4 h-4 text-[#1A4731]" />
            <span>Face ID / Biometric Login</span>
          </button>

          {/* Hardware Device Fingerprint Badge (testing mode - collapsed disclosure) */}
          {roleTab === 'student' && (
            <details className="pt-1 text-left select-none">
              <summary className="text-[10px] text-slate-400 hover:text-slate-600 cursor-pointer flex items-center gap-1">
                <Smartphone className="w-3 h-3 text-slate-400" />
                <span>Device Binding Diagnostics</span>
              </summary>
              <div className="mt-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-[10px] font-semibold text-slate-700">Hardware ID</span>
                  <button
                    type="button"
                    onClick={regenerateDeviceId}
                    className="text-[10px] text-emerald-800 hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                  >
                    <RefreshCw className="w-2.5 h-2.5" /> New Device
                  </button>
                </div>
                <div className="font-mono text-[10px] text-slate-600 truncate bg-white p-1 rounded border border-slate-200">
                  {deviceId}
                </div>
              </div>
            </details>
          )}

          {/* Demo Credentials Guide Dropdown */}
          <details className="text-left select-none text-xs">
            <summary className="text-[11px] text-emerald-800 hover:text-emerald-950 font-bold cursor-pointer flex items-center gap-1.5 py-1">
              <span>🔑 View All Demo IDs &amp; Passwords</span>
            </summary>
            <div className="mt-2 p-3 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-slate-700 space-y-2 text-[11px]">
              <div className="flex justify-between items-center pb-1.5 border-b border-emerald-200/60">
                <span className="font-bold text-slate-800">Student:</span>
                <span className="font-mono bg-white px-2 py-0.5 rounded border border-emerald-200 text-emerald-900 font-semibold">STU01 &bull; studentpassword</span>
              </div>
              <div className="flex justify-between items-center pb-1.5 border-b border-emerald-200/60">
                <span className="font-bold text-slate-800">Faculty:</span>
                <span className="font-mono bg-white px-2 py-0.5 rounded border border-emerald-200 text-emerald-900 font-semibold">faculty &bull; facultypassword</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-800">Admin:</span>
                <span className="font-mono bg-white px-2 py-0.5 rounded border border-emerald-200 text-emerald-900 font-semibold">admin &bull; adminpassword</span>
              </div>
            </div>
          </details>

          {/* Campus IT Support Notice */}
          <div className="pt-3 border-t border-slate-100 text-center">
            <p className="text-[11px] text-slate-400">
              Institutional portal protected by multi-factor identity verification &amp; device hardware lock.
            </p>
          </div>

        </div>

        {/* Footer (Screen 2 Reference) */}
        <p className="text-center text-xs text-slate-400">
          New here? Contact your administration.
        </p>
      </div>

      {/* Android Exit Confirmation Toast */}
      {exitToast && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-2xl bg-[#111827]/95 text-white text-xs font-semibold shadow-xl border border-slate-700/80 animate-in fade-in slide-in-from-bottom-2 duration-150 pointer-events-none">
          Press back again to exit SmartAttend
        </div>
      )}
    </div>
  );
}
