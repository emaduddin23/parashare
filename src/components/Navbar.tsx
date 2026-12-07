import React from 'react';
import {
  HandHeart,
  Languages,
  Leaf,
  LogOut,
  Moon,
  Plus,
  Search,
  Shield,
  ShieldCheck,
  Sparkles,
  Sun,
  Wrench,
} from 'lucide-react';
import { useParaShare } from '../context/ParaShareContext';
import { translations } from '../i18n';

export type TabKey = 'borrow' | 'handover' | 'repair' | 'needs' | 'impact' | 'admin';

interface NavbarProps {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  onOpenSmartMatch: () => void;
  onOpenAddItem: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onSelectTab,
  onOpenSmartMatch,
  onOpenAddItem,
}) => {
  const {
    activeUser,
    lang,
    highContrast,
    actionRequiredCount,
    setLang,
    setHighContrast,
    logout,
  } = useParaShare();

  const t = translations[lang];

  return (
    <header className="hc-card sticky top-0 z-40 border-b border-slate-200 bg-white shadow-2xs">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
            <Leaf className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
              {t.appName}
            </h1>
            <p className="text-xs text-slate-500">{t.tagline}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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

          <button
            type="button"
            onClick={logout}
            title={lang === 'bn' ? 'সাইন আউট' : 'Sign Out'}
            className="hc-surface inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">{lang === 'bn' ? 'সাইন আউট' : 'Sign Out'}</span>
          </button>
        </div>
      </div>

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 overflow-x-auto px-4 pb-2.5">
        <nav className="flex items-center gap-1.5" aria-label="Main sections">
          {(
            [
              ['borrow', t.tabBorrow, HandHeart],
              ['handover', t.tabMyActivity, ShieldCheck],
              ['repair', t.tabRepair, Wrench],
              ['needs', t.tabRequests, Search],
              ['impact', t.tabImpact, Leaf],
              ...(activeUser.isAdmin
                ? [['admin', lang === 'bn' ? 'অ্যাডমিন প্যানেল' : 'Admin Panel', Shield] as const]
                : []),
            ] as const
          ).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => onSelectTab(key)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                activeTab === key
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
              {key === 'handover' && actionRequiredCount > 0 && (
                <span
                  className={`ml-0.5 rounded-full px-1.5 py-0.2 text-[10px] font-extrabold ${
                    activeTab === 'handover'
                      ? 'bg-white text-emerald-700'
                      : 'bg-rose-600 text-white'
                  }`}
                >
                  {actionRequiredCount}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            onClick={onOpenSmartMatch}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {t.smartMatchBtn}
          </button>
          <button
            type="button"
            onClick={onOpenAddItem}
            className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" />
            {t.addItem.replace('+ ', '')}
          </button>
        </div>
      </div>
    </header>
  );
};
