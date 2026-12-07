import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { User } from 'firebase/auth';
import { motion } from 'motion/react';
import { ArrowRight, ChevronDown, Edit3, LogOut, Megaphone, Menu, Moon, Shield, Sun, X } from 'lucide-react';
import type { BatchNotice, SiteConfig, ViewMode } from '../types';
import type { ThemeMode } from '../utils/theme';
import { getInitials, SITE_LOGO_SRC } from '../utils/storage';
import { GoogleGIcon } from './EditSubmissionModals';

interface NavbarProps {
  activeView: ViewMode;
  siteConfig?: SiteConfig;
  notices?: BatchNotice[];
  theme: ThemeMode;
  authUser?: User | null;
  isAuthSigningIn?: boolean;
  isFirebaseAdmin?: boolean;
  mySubmissionCount?: number;
  onGoogleSignIn?: () => void;
  onGoogleSignOut?: () => void;
  onOpenMySubmissions?: () => void;
  onToggleTheme: () => void;
  onNavigate: (view: ViewMode, sectionId?: string) => void;
  onOpenRegister: () => void;
}

export function Navbar({
  activeView,
  siteConfig,
  notices = [],
  theme,
  authUser = null,
  isAuthSigningIn = false,
  isFirebaseAdmin = false,
  mySubmissionCount = 0,
  onGoogleSignIn,
  onGoogleSignOut,
  onOpenMySubmissions,
  onToggleTheme,
  onNavigate,
  onOpenRegister,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!accountMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAccountMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [accountMenuOpen]);

  const brandName = siteConfig?.brandName || 'ORTHOHIN';
  const brandAccent = siteConfig?.brandAccent ?? "'27";
  const showGallery = siteConfig?.sections?.gallery ?? true;
  const showDirectory = siteConfig?.sections?.directory ?? true;
  const showHoodieNav = siteConfig?.sections?.hoodieNav ?? true;
  const registrationOpen = siteConfig?.registrationOpen ?? true;
  const isDark = theme === 'dark';

  const latestNotices = useMemo(() => {
    return notices
      .filter((n) => n.active)
      .slice()
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [notices]);

  const tickerNotices = useMemo(() => {
    if (latestNotices.length === 0) return [];
    const repeated: BatchNotice[] = [];
    const minItems = Math.max(latestNotices.length, 3);
    while (repeated.length < minItems) {
      repeated.push(...latestNotices);
    }
    return repeated;
  }, [latestNotices]);

  const tickerDurationSec = useMemo(() => {
    if (tickerNotices.length === 0) return 26;
    const totalChars = tickerNotices.reduce(
      (sum, item) => sum + item.title.length + item.message.length + 24,
      0
    );
    return Math.max(20, Math.min(72, Math.round(totalChars * 0.16)));
  }, [tickerNotices]);

  const handleNav = (view: ViewMode, sectionId?: string) => {
    setMobileOpen(false);
    onNavigate(view, sectionId);
  };

  const handleRegisterClick = () => {
    setMobileOpen(false);
    onOpenRegister();
  };

  const navLinkClass = (isActive: boolean) =>
    `relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer hover:text-zinc-950 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 rounded ${
      isActive ? 'text-zinc-950 dark:text-white font-semibold' : ''
    }`;

  return (
    <header className="fixed top-0 inset-x-0 z-40 bg-white/90 dark:bg-[#070709]/85 backdrop-blur-xl border-b border-zinc-300/90 dark:border-zinc-800/80 transition-colors duration-150">
      {/* Continuous Red News-Style Notice Ticker above Navigation Bar */}
      {tickerNotices.length > 0 && (
        <div className="h-9 bg-red-600 dark:bg-red-700 text-white border-b border-red-700 dark:border-red-800 flex items-stretch overflow-hidden">
          <button
            type="button"
            onClick={() => handleNav('notices')}
            className="px-3 sm:px-4 bg-red-800 dark:bg-red-900 hover:bg-red-900 dark:hover:bg-red-950 border-r border-red-500/50 flex items-center gap-1.5 sm:gap-2 shrink-0 text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-white transition-colors cursor-pointer"
          >
            <Megaphone className="w-3.5 h-3.5 text-white shrink-0" />
            <span>Latest Notice</span>
          </button>

          <div
            className="flex-1 min-w-0 overflow-hidden flex items-center news-ticker-container"
            style={{ '--ticker-duration': `${tickerDurationSec}s` } as CSSProperties}
          >
            <div className="news-ticker-track">
              {[0, 1].map((copyIdx) => (
                <div
                  key={copyIdx}
                  aria-hidden={copyIdx === 1}
                  className="flex items-center shrink-0"
                >
                  {tickerNotices.map((notice, idx) => (
                    <button
                      key={`${copyIdx}-${notice.id}-${idx}`}
                      type="button"
                      tabIndex={copyIdx === 1 ? -1 : 0}
                      onClick={() => handleNav('notices')}
                      className="inline-flex items-center gap-2 px-4 sm:px-6 text-xs text-white/95 hover:text-white whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:underline"
                    >
                      <span className="font-bold uppercase tracking-wide text-[10px] sm:text-[11px] text-red-100">
                        [{notice.category}]
                      </span>
                      <span className="font-bold text-white">{notice.title}</span>
                      <span className="text-red-100/90">— {notice.message}</span>
                      <span className="ml-3 text-red-200/70 font-mono text-[11px]" aria-hidden="true">
                        ◆
                      </span>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleNav('notices')}
            className="hidden sm:inline-flex items-center gap-1 px-3.5 bg-red-800/90 dark:bg-red-900/90 hover:bg-red-900 dark:hover:bg-red-950 border-l border-red-500/50 text-[11px] font-bold text-white transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <span>All Notices</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Site logo & wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="group inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-zinc-950 dark:text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 rounded-lg"
        >
          <img
            src={SITE_LOGO_SRC}
            alt={`${brandName} ${brandAccent} logo`}
            className="w-9 h-9 rounded-lg object-cover border border-zinc-300 dark:border-zinc-700/80 shadow-xs shrink-0 bg-black transition-transform duration-200 group-hover:[transform:perspective(500px)_rotateX(10deg)_rotateY(-10deg)_scale(1.06)]"
          />
          <span>
            {brandName} <span className="text-rose-600 dark:text-rose-500">{brandAccent}</span>
          </span>
        </button>

        {/* Zone 2: Concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-4 lg:gap-7 text-xs lg:text-sm font-medium text-zinc-700 dark:text-zinc-400">
          <button type="button" onClick={() => handleNav('home')} className={navLinkClass(activeView === 'home')}>
            Home
            {activeView === 'home' && (
              <motion.span
                layoutId="navbar-active-indicator"
                className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-rose-600 dark:bg-rose-500 rounded-full"
              />
            )}
          </button>
          {showGallery && (
            <button type="button" onClick={() => handleNav('gallery')} className={navLinkClass(activeView === 'gallery')}>
              Gallery
              {activeView === 'gallery' && (
                <motion.span
                  layoutId="navbar-active-indicator"
                  className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-rose-600 dark:bg-rose-500 rounded-full"
                />
              )}
            </button>
          )}
          <button type="button" onClick={() => handleNav('batchmates')} className={navLinkClass(activeView === 'batchmates')}>
            Batchmates
            {activeView === 'batchmates' && (
              <motion.span
                layoutId="navbar-active-indicator"
                className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-rose-600 dark:bg-rose-500 rounded-full"
              />
            )}
          </button>
          {showHoodieNav && (
            <button type="button" onClick={() => handleNav('hoodie')} className={navLinkClass(activeView === 'hoodie')}>
              Hoodie '26-'27
              {activeView === 'hoodie' && (
                <motion.span
                  layoutId="navbar-active-indicator"
                  className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-rose-600 dark:bg-rose-500 rounded-full"
                />
              )}
            </button>
          )}
          {showDirectory && (
            <button type="button" onClick={() => handleNav('directory')} className={navLinkClass(activeView === 'directory')}>
              Admin Panel
              {activeView === 'directory' && (
                <motion.span
                  layoutId="navbar-active-indicator"
                  className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-rose-600 dark:bg-rose-500 rounded-full"
                />
              )}
            </button>
          )}
        </nav>

        {/* Zone 3: Theme Switcher, Google Auth & Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to high-contrast light mode' : 'Switch to dark mode'}
            aria-pressed={!isDark}
            title={isDark ? 'Switch to High-Contrast Light Mode' : 'Switch to Dark Mode'}
            className="inline-flex items-center justify-center gap-1.5 h-10 px-2.5 sm:px-3 rounded-lg bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 border border-zinc-400 dark:border-zinc-700 text-zinc-950 dark:text-zinc-100 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            {isDark ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span className="hidden xl:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-zinc-900" />
                <span className="hidden xl:inline">Dark</span>
              </>
            )}
          </button>

          {authUser ? (
            <div ref={accountMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                aria-expanded={accountMenuOpen}
                aria-label="Account menu"
                className="inline-flex items-center gap-2 h-10 pl-1.5 pr-2.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 border border-zinc-400 dark:border-zinc-700 text-zinc-950 dark:text-zinc-100 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                {authUser.photoURL ? (
                  <img
                    src={authUser.photoURL}
                    alt={authUser.displayName || 'Account'}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded-md object-cover border border-zinc-300 dark:border-zinc-700 shrink-0"
                  />
                ) : (
                  <span className="w-7 h-7 rounded-md bg-rose-600 text-white text-[11px] font-bold inline-flex items-center justify-center shrink-0">
                    {getInitials(authUser.displayName || authUser.email || 'U')}
                  </span>
                )}
                <span className="hidden sm:inline max-w-[92px] truncate">
                  {(authUser.displayName || authUser.email || 'Account').split(' ')[0]}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
              </button>

              {accountMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-xl bg-white dark:bg-[#111116] border border-zinc-300 dark:border-zinc-800 shadow-2xl p-1.5 z-50">
                  <div className="px-3 py-2 border-b border-zinc-200 dark:border-zinc-800 mb-1">
                    <p className="text-xs font-bold text-zinc-950 dark:text-white truncate">
                      {authUser.displayName || 'Signed-in Member'}
                    </p>
                    <p className="text-[11px] font-mono text-zinc-500 truncate">{authUser.email}</p>
                  </div>
                  {onOpenMySubmissions && (
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onOpenMySubmissions();
                      }}
                      className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium text-zinc-900 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Edit3 className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                        My Submissions
                      </span>
                      <span className="font-mono text-[11px] font-bold text-rose-700 dark:text-rose-400">
                        {mySubmissionCount}
                      </span>
                    </button>
                  )}
                  {isFirebaseAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        handleNav('admin');
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-zinc-900 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                    >
                      <Shield className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      RCS Admin Control
                    </button>
                  )}
                  {onGoogleSignOut && (
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onGoogleSignOut();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer mt-0.5"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  )}
                </div>
              )}
            </div>
          ) : (
            onGoogleSignIn && (
              <button
                type="button"
                disabled={isAuthSigningIn}
                onClick={onGoogleSignIn}
                title="Sign in or Sign up directly with Google"
                className="hidden sm:inline-flex items-center justify-center gap-2 h-10 px-3.5 rounded-lg bg-white hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 border border-zinc-400 dark:border-zinc-700 text-zinc-950 dark:text-zinc-100 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer disabled:opacity-50"
              >
                <GoogleGIcon className="w-4 h-4 shrink-0" />
                <span>{isAuthSigningIn ? 'Signing in...' : 'Sign In / Up'}</span>
              </button>
            )
          )}

          {registrationOpen && (
            <button
              type="button"
              onClick={handleRegisterClick}
              className="hidden sm:inline-flex items-center justify-center px-4 lg:px-5 h-10 rounded-lg bg-rose-600 hover:bg-rose-700 dark:hover:bg-rose-500 text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#070709]"
            >
              Register
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-zinc-800 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white dark:bg-[#0b0b0e] border-b border-zinc-300 dark:border-zinc-800 px-4 py-4 space-y-1 shadow-lg dark:shadow-none">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className={`w-full text-left px-3 py-3 rounded-lg text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-900 ${
              activeView === 'home' ? 'text-zinc-950 dark:text-white bg-zinc-100 dark:bg-zinc-900/60 font-semibold' : 'text-zinc-800 dark:text-zinc-200'
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleNav('notices')}
            className={`w-full text-left px-3 py-3 rounded-lg text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-900 ${
              activeView === 'notices' ? 'text-zinc-950 dark:text-white bg-zinc-100 dark:bg-zinc-900/60 font-semibold' : 'text-zinc-800 dark:text-zinc-200'
            }`}
          >
            Notices
          </button>
          <button
            type="button"
            onClick={() => handleNav('about')}
            className={`w-full text-left px-3 py-3 rounded-lg text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-900 ${
              activeView === 'about' ? 'text-zinc-950 dark:text-white bg-zinc-100 dark:bg-zinc-900/60 font-semibold' : 'text-zinc-800 dark:text-zinc-200'
            }`}
          >
            About
          </button>
          {showGallery && (
            <button
              type="button"
              onClick={() => handleNav('gallery')}
              className={`w-full text-left px-3 py-3 rounded-lg text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-900 ${
                activeView === 'gallery' ? 'text-zinc-950 dark:text-white bg-zinc-100 dark:bg-zinc-900/60 font-semibold' : 'text-zinc-800 dark:text-zinc-200'
              }`}
            >
              Gallery
            </button>
          )}
          <button
            type="button"
            onClick={() => handleNav('batchmates')}
            className={`w-full text-left px-3 py-3 rounded-lg text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-900 ${
              activeView === 'batchmates' ? 'text-zinc-950 dark:text-white bg-zinc-100 dark:bg-zinc-900/60 font-semibold' : 'text-zinc-800 dark:text-zinc-200'
            }`}
          >
            Batchmates
          </button>
          {showHoodieNav && (
            <button
              type="button"
              onClick={() => handleNav('hoodie')}
              className={`w-full text-left px-3 py-3 rounded-lg text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-900 ${
                activeView === 'hoodie' ? 'text-zinc-950 dark:text-white bg-zinc-100 dark:bg-zinc-900/60 font-semibold' : 'text-zinc-800 dark:text-zinc-200'
              }`}
            >
              Hoodie '26-'27
            </button>
          )}
          {showDirectory && (
            <button
              type="button"
              onClick={() => handleNav('directory')}
              className={`w-full text-left px-3 py-3 rounded-lg text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-900 ${
                activeView === 'directory' ? 'text-zinc-950 dark:text-white bg-zinc-100 dark:bg-zinc-900/60 font-semibold' : 'text-zinc-800 dark:text-zinc-200'
              }`}
            >
              Admin Panel
            </button>
          )}
          <button
            type="button"
            onClick={() => handleNav('timeline')}
            className={`w-full text-left px-3 py-3 rounded-lg text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-900 ${
              activeView === 'timeline' ? 'text-zinc-950 dark:text-white bg-zinc-100 dark:bg-zinc-900/60 font-semibold' : 'text-zinc-800 dark:text-zinc-200'
            }`}
          >
            Our Journey
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            className="w-full text-left px-3 py-3 rounded-lg text-sm font-semibold text-zinc-900 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 flex items-center justify-between gap-2"
          >
            <span className="flex items-center gap-2">
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-zinc-900" />}
              {isDark ? 'Switch to High-Contrast Light' : 'Switch to Dark Mode'}
            </span>
          </button>

          <div className="pt-2 space-y-2 border-t border-zinc-200 dark:border-zinc-800 mt-2">
            {authUser ? (
              <>
                {onOpenMySubmissions && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenMySubmissions();
                    }}
                    className="w-full py-2.5 px-4 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-950 dark:text-white text-sm font-semibold inline-flex items-center justify-between"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Edit3 className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                      My Submissions
                    </span>
                    <span className="font-mono text-xs text-rose-700 dark:text-rose-400">{mySubmissionCount}</span>
                  </button>
                )}
                {isFirebaseAdmin && (
                  <button
                    type="button"
                    onClick={() => handleNav('admin')}
                    className="w-full py-2.5 px-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-sm font-semibold inline-flex items-center justify-center gap-2"
                  >
                    <Shield className="w-4 h-4" /> RCS Admin Control
                  </button>
                )}
                {onGoogleSignOut && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onGoogleSignOut();
                    }}
                    className="w-full py-2.5 px-4 rounded-lg text-rose-700 dark:text-rose-400 text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out ({authUser.email})
                  </button>
                )}
              </>
            ) : (
              onGoogleSignIn && (
                <button
                  type="button"
                  disabled={isAuthSigningIn}
                  onClick={() => {
                    setMobileOpen(false);
                    onGoogleSignIn();
                  }}
                  className="w-full py-3 px-4 rounded-lg bg-white hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 border border-zinc-400 dark:border-zinc-700 text-zinc-950 dark:text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                >
                  <GoogleGIcon className="w-4 h-4" />
                  {isAuthSigningIn ? 'Signing in...' : 'Continue with Google (Sign In / Up)'}
                </button>
              )
            )}

            {registrationOpen && (
              <button
                type="button"
                onClick={handleRegisterClick}
                className="w-full py-3 px-4 rounded-lg bg-rose-600 hover:bg-rose-700 dark:hover:bg-rose-500 text-white text-sm font-semibold transition-colors"
              >
                Register Now
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
