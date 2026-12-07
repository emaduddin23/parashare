import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { AddItemModal } from './components/AddItemModal';
import { AdminPanelTab } from './components/AdminPanelTab';
import { BorrowModal } from './components/BorrowModal';
import { BorrowShareTab } from './components/BorrowShareTab';
import { EcoImpactTab } from './components/EcoImpactTab';
import { LandingAuthView } from './components/LandingAuthView';
import { Navbar, type TabKey } from './components/Navbar';
import { NeedBoardTab } from './components/NeedBoardTab';
import { ProfileModal } from './components/ProfileModal';
import { RepairHubTab } from './components/RepairHubTab';
import { SmartMatchModal } from './components/SmartMatchModal';
import { UserPanelTab } from './components/UserPanelTab';
import { ParaShareProvider, useParaShare } from './context/ParaShareContext';
import { INITIAL_REPAIRERS } from './data/demoData';
import type { ShareItem } from './types';

function ParaShareShell() {
  const {
    users,
    activeUser,
    isAuthenticated,
    showAuthModal,
    setShowAuthModal,
    requireAuth,
    items,
    requests,
    repairBookings,
    needs,
    lang,
    highContrast,
    isLoading,
    toast,
    smsAlertsEnabled,
    setSmsAlertsEnabled,
    sendTestMobileAlert,
    setLang,
    setHighContrast,
    loginUser,
    registerUser,
    updateProfile,
    addItem,
    updateItem,
    createBorrowRequest,
    approveRequest,
    verifyHandoverOtp,
    confirmReturn,
    sendReminder,
    reportNonReturn,
    bookRepair,
    addNeed,
    fulfillNeed,
    adminToggleBlacklist,
    adminPromoteTier,
    adminResolveDispute,
    adminDeleteItem,
  } = useParaShare();

  const [activeTab, setActiveTab] = useState<TabKey>('borrow');
  const [borrowTarget, setBorrowTarget] = useState<ShareItem | null>(null);
  const [editingItem, setEditingItem] = useState<ShareItem | null>(null);
  const [showAddItem, setShowAddItem] = useState(false);
  const [showSmartMatch, setShowSmartMatch] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  return (
    <div className={`min-h-screen ${highContrast ? 'dark-mode' : 'text-slate-900'}`}>
      {/* Global Whole-UI Loader */}
      {isLoading && (
        <>
          <div className="fixed left-0 right-0 top-0 z-50 h-1 overflow-hidden bg-emerald-100">
            <div className="h-full w-1/2 animate-pulse rounded-r-full bg-emerald-600" />
          </div>
          <div
            aria-live="polite"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20"
          >
            <div className="hc-card flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-xs font-bold text-slate-800 shadow-2xl">
              <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
              <span>{lang === 'bn' ? 'লোড হচ্ছে...' : 'Loading...'}</span>
            </div>
          </div>
        </>
      )}

      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenSmartMatch={() => setShowSmartMatch(true)}
        onOpenAddItem={() => requireAuth(() => setShowAddItem(true))}
        onOpenProfile={() => setShowProfile(true)}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-700 px-4 py-3 text-xs font-bold text-white shadow-2xl"
        >
          {toast}
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 py-6">
        {activeTab === 'borrow' && (
          <BorrowShareTab
            items={items}
            activeUser={activeUser}
            lang={lang}
            onRequestBorrow={(item) => requireAuth(() => setBorrowTarget(item))}
            onEditItem={(item) =>
              requireAuth(() => {
                setEditingItem(item);
                setShowAddItem(true);
              })
            }
          />
        )}

        {activeTab === 'panel' && isAuthenticated && (
          <UserPanelTab
            user={activeUser}
            items={items}
            needs={needs}
            repairBookings={repairBookings}
            requests={requests}
            lang={lang}
            smsAlertsEnabled={smsAlertsEnabled}
            onToggleSmsAlerts={() => setSmsAlertsEnabled((v) => !v)}
            onSendTestAlert={() => void sendTestMobileAlert()}
            onOpenProfile={() => setShowProfile(true)}
            onOpenAddItem={() => setShowAddItem(true)}
            onGoToTab={setActiveTab}
            onApproveRequest={(id) => requireAuth(() => approveRequest(id))}
            onVerifyHandoverOtp={(id, otp, cl) => {
              let ok = false;
              requireAuth(() => {
                ok = verifyHandoverOtp(id, otp, cl);
              });
              return ok;
            }}
            onConfirmReturn={(id) => requireAuth(() => confirmReturn(id))}
            onSendReminder={(req) => requireAuth(() => sendReminder(req))}
            onReportNonReturn={(id) => requireAuth(() => reportNonReturn(id))}
          />
        )}

        {activeTab === 'repair' && (
          <RepairHubTab
            repairers={INITIAL_REPAIRERS}
            bookings={repairBookings}
            user={activeUser}
            isAuthenticated={isAuthenticated}
            onRequireAuth={() => requireAuth(() => {})}
            lang={lang}
            onBookRepair={(rep, issue, slot) => requireAuth(() => bookRepair(rep, issue, slot))}
          />
        )}

        {activeTab === 'needs' && (
          <NeedBoardTab
            needs={needs}
            user={activeUser}
            isAuthenticated={isAuthenticated}
            lang={lang}
            onAddNeed={(post) => requireAuth(() => addNeed(post))}
            onFulfillNeed={(id) => requireAuth(() => fulfillNeed(id))}
          />
        )}

        {activeTab === 'impact' && (
          <EcoImpactTab
            items={items}
            repairBookings={repairBookings}
            isAuthenticated={isAuthenticated}
            onOpenAuth={() => setShowAuthModal(true)}
            lang={lang}
          />
        )}

        {activeTab === 'admin' && activeUser.isAdmin && (
          <AdminPanelTab
            users={users}
            items={items}
            requests={requests}
            repairBookings={repairBookings}
            needs={needs}
            lang={lang}
            onToggleBlacklist={adminToggleBlacklist}
            onVerifyNidAndBoostTier={adminPromoteTier}
            onResolveDispute={adminResolveDispute}
            onDeleteItem={adminDeleteItem}
          />
        )}
      </main>

      {borrowTarget && (
        <BorrowModal
          item={borrowTarget}
          user={activeUser}
          lang={lang}
          onClose={() => setBorrowTarget(null)}
          onSubmit={(hrs, note, deposit, fee) => {
            createBorrowRequest(borrowTarget, hrs, note, deposit, fee);
            setBorrowTarget(null);
            setActiveTab('panel');
          }}
        />
      )}

      {showAddItem && (
        <AddItemModal
          user={activeUser}
          lang={lang}
          initialItem={editingItem}
          onClose={() => {
            setShowAddItem(false);
            setEditingItem(null);
          }}
          onAdd={addItem}
          onUpdate={updateItem}
        />
      )}

      {showSmartMatch && (
        <SmartMatchModal
          items={items}
          repairers={INITIAL_REPAIRERS}
          lang={lang}
          onClose={() => setShowSmartMatch(false)}
          onSelectItem={(item) => setBorrowTarget(item)}
          onGoToRepair={() => setActiveTab('repair')}
        />
      )}

      {showProfile && (
        <ProfileModal
          user={activeUser}
          items={items}
          requests={requests}
          lang={lang}
          onClose={() => setShowProfile(false)}
          onUpdateProfile={updateProfile}
        />
      )}

      {showAuthModal && (
        <LandingAuthView
          users={users}
          lang={lang}
          highContrast={highContrast}
          isModal
          onClose={() => setShowAuthModal(false)}
          onToggleLang={() => setLang((l) => (l === 'en' ? 'bn' : 'en'))}
          onToggleHighContrast={() => setHighContrast((hc) => !hc)}
          onLoginUser={(userId) => {
            loginUser(userId);
            setActiveTab('panel');
          }}
          onRegisterUser={(newUser) => {
            registerUser(newUser);
            setActiveTab('panel');
          }}
        />
      )}
    </div>
  );
}

export function App() {
  return (
    <ParaShareProvider>
      <ParaShareShell />
    </ParaShareProvider>
  );
}

export default App;
