import { useState } from "react";

import Login from "./components/Login";
import PosDashboard from "./components/PosDashboard";
import AnalyticsView from "./components/AnalyticsView";
import { clearStoredSession, getStoredSession, saveStoredSession } from "./utils/session";

function App() {
  const [session, setSession] = useState(() => getStoredSession());
  const [activeView, setActiveView] = useState("pos");

  function handleLogin(nextSession) {
    saveStoredSession(nextSession);
    setSession(nextSession);
    setActiveView("pos");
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
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">UPI Shop</p>
            <h1 className="text-lg font-bold text-slate-950">Payment Desk</h1>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:border-slate-400 hover:bg-slate-100"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-4 py-5">
        <nav className="mb-5 grid grid-cols-2 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setActiveView("pos")}
            className={`rounded-lg px-4 py-3 text-sm font-bold transition ${
              activeView === "pos" ? "bg-teal-700 text-white shadow-sm" : "text-slate-600"
            }`}
          >
            Generate QR
          </button>
          <button
            type="button"
            onClick={() => setActiveView("analytics")}
            className={`rounded-lg px-4 py-3 text-sm font-bold transition ${
              activeView === "analytics" ? "bg-teal-700 text-white shadow-sm" : "text-slate-600"
            }`}
          >
            Analytics
          </button>
        </nav>

        {activeView === "pos" ? (
          <PosDashboard token={session.token} upiId={session.upiId} />
        ) : (
          <AnalyticsView token={session.token} />
        )}
      </div>
    </main>
  );
}

export default App;
