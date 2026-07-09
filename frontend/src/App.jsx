import { useState } from "react";

import Login from "./components/Login";
import PosDashboard from "./components/PosDashboard";
import { clearStoredSession, getStoredSession, saveStoredSession } from "./utils/session";

function App() {
  const [session, setSession] = useState(() => getStoredSession());

  function handleLogin(nextSession) {
    saveStoredSession(nextSession);
    setSession(nextSession);
  }

  function handleLogout() {
    clearStoredSession();
    setSession(null);
  }

  if (!session) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-700">UPI Shop</p>
            <h1 className="text-lg font-bold text-slate-950">Payment Desk</h1>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-100"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6">
        <PosDashboard upiId={session.upiId} shopName={session.shopName} />
      </div>
    </main>
  );
}

export default App;
