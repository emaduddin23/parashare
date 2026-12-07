import { useState } from 'react';
import { AddItemModal } from './components/AddItemModal';
import { AdminPanelTab } from './components/AdminPanelTab';
import { BorrowModal } from './components/BorrowModal';
import { BorrowShareTab } from './components/BorrowShareTab';
import { EcoImpactTab } from './components/EcoImpactTab';
import { HandoverTrustTab } from './components/HandoverTrustTab';
import { LandingAuthView } from './components/LandingAuthView';
import { Navbar, type TabKey } from './components/Navbar';
import { NeedBoardTab } from './components/NeedBoardTab';
import { RepairHubTab } from './components/RepairHubTab';
import { SmartMatchModal } from './components/SmartMatchModal';
import { ParaShareProvider, useParaShare } from './context/ParaShareContext';
import { INITIAL_REPAIRERS } from './data/demoData';
import type { ShareItem } from './types';

function ParaShareShell() {
  const {
    users,
    activeUser,
    isAuthenticated,
    items,
    requests,
    repairBookings,
    needs,
    lang,
    highContrast,
    toast,
    setLang,
    setHighContrast,
    loginUser,
    registerUser,
    addItem,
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
  const [showAddItem, setShowAddItem] = useState(false);
  const [showSmartMatch, setShowSmartMatch] = useState(false);

  if (!isAuthenticated) {
    return (
      <LandingAuthView
        users={users}
        lang={lang}
        highContrast={highContrast}
        onToggleLang={() => setLang((l) => (l === 'en' ? 'bn' : 'en'))}
        onToggleHighContrast={() => setHighContrast((hc) => !hc)}
        onLoginUser={loginUser}
        onRegisterUser={registerUser}
      />
    );
  }

  return (
    <div className={`min-h-screen ${highContrast ? 'dark-mode' : 'bg-slate-50 text-slate-900'}`}>
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenSmartMatch={() => setShowSmartMatch(true)}
        onOpenAddItem={() => setShowAddItem(true)}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 rounded-xl bg-slate-900 px-4 py-3 text-xs font-semibold text-white shadow-xl"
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
            onRequestBorrow={setBorrowTarget}
          />
        )}

        {activeTab === 'handover' && (
          <HandoverTrustTab
            user={activeUser}
            requests={requests}
            lang={lang}
            onApproveRequest={approveRequest}
            onVerifyHandoverOtp={verifyHandoverOtp}
            onConfirmReturn={confirmReturn}
            onSendReminder={sendReminder}
            onReportNonReturn={reportNonReturn}
          />
        )}

        {activeTab === 'repair' && (
          <RepairHubTab
            repairers={INITIAL_REPAIRERS}
            bookings={repairBookings}
            user={activeUser}
            lang={lang}
            onBookRepair={bookRepair}
          />
        )}

        {activeTab === 'needs' && (
          <NeedBoardTab
            needs={needs}
            user={activeUser}
            lang={lang}
            onAddNeed={addNeed}
            onFulfillNeed={fulfillNeed}
          />
        )}

        {activeTab === 'impact' && (
          <EcoImpactTab items={items} repairBookings={repairBookings} lang={lang} />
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
            setActiveTab('handover');
          }}
        />
      )}

      {showAddItem && (
        <AddItemModal
          user={activeUser}
          lang={lang}
          onClose={() => setShowAddItem(false)}
          onAdd={addItem}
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
