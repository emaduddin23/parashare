import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  HandHeart,
  Languages,
  LayoutDashboard,
  Leaf,
  LogOut,
  Moon,
  Plus,
  Search,
  Shield,
  Sparkles,
  Sun,
  User,
  Wrench,
} from 'lucide-react';
import { useParaShare } from '../context/ParaShareContext';
import { translations } from '../i18n';

export type TabKey = 'borrow' | 'panel' | 'repair' | 'needs' | 'impact' | 'admin';

interface NavbarProps {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  onOpenSmartMatch: () => void;
  onOpenAddItem: () => void;
  onOpenProfile: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onSelectTab,
  onOpenSmartMatch: _onOpenSmartMatch,
  onOpenAddItem,
  onOpenProfile,
}) => {
  const {
    activeUser,
    isAuthenticated,
    lang,
    highContrast,
    actionRequiredCount,
    setLang,
    setHighContrast,
    setShowAuthModal,
    triggerLoader,
    notify,
    logout,
  } = useParaShare();

  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const t = translations[lang];

  return (
    <header className="hc-card sticky top-0 z-40 border-b border-slate-200/80 bg-white shadow-xs">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm ring-4 ring-emerald-50">
            <Leaf className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
              {t.appName}
            </h1>
            <p className="text-xs font-medium text-slate-500">{t.tagline}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isAuthenticated ? (
            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                aria-expanded={profileMenuOpen}
                className="hc-surface inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-100"
              >
                {activeUser.avatarUrl ? (
                  <img
                    src={activeUser.avatarUrl}
                    alt={activeUser.name}
                    className="h-5 w-5 rounded-full object-cover"
                  />
                ) : (
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-extrabold text-white ${activeUser.avatarColor}`}
                  >
                    {activeUser.name[0]}
                  </span>
                )}
                <span className="hidden sm:inline">
                  {lang === 'bn' ? 'আমার প্রোফাইল' : 'My Profile'}
                </span>
                {actionRequiredCount > 0 && (
                  <span className="rounded-full bg-rose-600 px-1.5 py-0.2 text-[10px] font-extrabold text-white">
                    {actionRequiredCount}
                  </span>
                )}
                <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
              </button>

              {profileMenuOpen && (
                <div className="hc-card absolute right-0 top-full z-50 mt-2 w-52 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl">
                  <div className="border-b border-slate-100 px-3 py-2 text-xs">
                    <p className="truncate font-bold text-slate-900">
                      {lang === 'bn' ? activeUser.nameBn : activeUser.name}
                    </p>
                    <p className="text-[11px] text-emerald-700">
                      {lang === 'bn'
                        ? `টিয়ার ${activeUser.tier} · ট্রাস্ট ${activeUser.trustScore}/100`
                        : `Tier ${activeUser.tier} · Trust ${activeUser.trustScore}/100`}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      if (activeTab !== 'panel') triggerLoader(220);
                      onSelectTab('panel');
                    }}
                    className={`mt-1 flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold ${
                      activeTab === 'panel'
                        ? 'bg-emerald-50 text-emerald-800'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <LayoutDashboard className="h-3.5 w-3.5 text-emerald-600" />
                      {lang === 'bn' ? 'আমার প্যানেল' : 'My Panel'}
                    </span>
                    {actionRequiredCount > 0 && (
                      <span className="rounded-full bg-rose-600 px-1.5 py-0.2 text-[10px] font-extrabold text-white">
                        {actionRequiredCount}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      onOpenProfile();
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <User className="h-3.5 w-3.5 text-emerald-600" />
                    {lang === 'bn' ? 'প্রোফাইল দেখুন ও এডিট' : 'View & Edit Profile'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      logout();
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    {lang === 'bn' ? 'সাইন আউট' : 'Sign Out'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowAuthModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              <User className="h-3.5 w-3.5" />
              {lang === 'bn' ? 'সাইন ইন / রেজিস্টার' : 'Sign In / Register'}
            </button>
          )}

          <button
            type="button"
            onClick={() => setLang((l) => (l === 'en' ? 'bn' : 'en'))}
            className="hc-surface inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            aria-label="Toggle language"
          >
            <Languages className="h-3.5 w-3.5 text-emerald-600" />
            {lang === 'en' ? 'বাংলা' : 'EN'}
          </button>

          <button
            type="button"
            onClick={() => setHighContrast((hc) => !hc)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold ${
              highContrast
                ? 'border-amber-400 bg-slate-800 text-amber-300'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
            aria-pressed={highContrast}
          >
            {highContrast ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">
              {highContrast
                ? lang === 'bn'
                  ? 'লাইট মোড'
                  : 'Light'
                : lang === 'bn'
                  ? 'ডার্ক মোড'
                  : 'Dark'}
            </span>
          </button>
        </div>
      </div>

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 pb-3">
        <nav
          className="hc-surface flex items-center gap-1 overflow-x-auto rounded-2xl border border-slate-200/70 bg-slate-100/80 p-1"
          aria-label="Main sections"
        >
          {(
            [
              ['borrow', t.tabBorrow, HandHeart],
              ['repair', t.tabRepair, Wrench],
              ['needs', t.tabRequests, Search],
              ['impact', t.tabImpact, Leaf],
              ...(isAuthenticated && activeUser.isAdmin
                ? [['admin', lang === 'bn' ? 'অ্যাডমিন প্যানেল' : 'Admin Panel', Shield] as const]
                : []),
            ] as const
          ).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                if (activeTab !== key) triggerLoader(220);
                onSelectTab(key);
              }}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors duration-150 ${
                activeTab === key
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-white/80 hover:text-slate-900'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <div className="group relative">
            <button
              type="button"
              onClick={() =>
                notify(
                  lang === 'bn'
                    ? '🚀 স্মার্ট টুল ম্যাচ ফিচারটি শীঘ্রই আসছে!'
                    : '🚀 Smart Tool Match is coming soon!'
                )
              }
              title={lang === 'bn' ? 'শীঘ্রই আসছে' : 'Coming Soon'}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {t.smartMatchBtn}
            </button>
            <div
              role="tooltip"
              className="pointer-events-none absolute right-0 top-full z-50 mt-2 hidden whitespace-nowrap rounded-xl border border-indigo-200 bg-slate-900 px-3 py-1.5 text-[11px] font-bold text-white shadow-xl group-hover:block group-focus-within:block"
            >
              {lang === 'bn' ? '🚀 শীঘ্রই আসছে!' : '🚀 Coming Soon!'}
            </div>
          </div>
          {isAuthenticated && (
            <button
              type="button"
              onClick={onOpenAddItem}
              className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
            >
              <Plus className="h-3.5 w-3.5" />
              {t.addItem.replace('+ ', '')}
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
