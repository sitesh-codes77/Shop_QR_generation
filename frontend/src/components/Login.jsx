import { useState } from "react";

import { authApi } from "../services/api";

const UPI_REGEX = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9._-]{2,64}$/;

function Login({ onLogin }) {
  const [upiId, setUpiId] = useState("");
  const [confirmUpiId, setConfirmUpiId] = useState("");
  const [password, setPassword] = useState("");
  const [shopName, setShopName] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validate() {
    if (!upiId || !confirmUpiId || !password) {
      return "Fill in all fields";
    }

    if (upiId.trim() !== upiId || confirmUpiId.trim() !== confirmUpiId) {
      return "Remove extra spaces from the UPI ID fields";
    }

    if (upiId !== confirmUpiId) {
      return "UPI IDs must match exactly";
    }

    if (!UPI_REGEX.test(upiId)) {
      return "Enter a valid UPI ID, for example rameshkumar@ybl";
    }

    if (password.length < 6) {
      return "Password must be at least 6 characters";
    }

    return "";
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const validationError = validate();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setIsSubmitting(true);
      const data = await authApi.setupOrLogin({ upiId, confirmUpiId, password, shopName });
      onLogin({ token: data.token, upiId: data.upiId, shopName: data.shopName || "" });
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-6 sm:px-6">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-700">Quick setup</p>
          <h1 className="mt-1 text-2xl font-black text-slate-950">Create your shop UPI QR</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Use this screen to set up your shop profile or sign in to an existing one.
          </p>
        </div>

        <form className="space-y-3" onSubmit={handleSubmit}>
          <label className="block">
            <span className="text-sm font-semibold text-slate-700">UPI ID</span>
            <input
              value={upiId}
              onChange={(event) => setUpiId(event.target.value)}
              placeholder="rameshkumar@ybl"
              autoComplete="username"
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-100"
            />
          </label>

          <label className="block">
            <span className="text-sm font-semibold text-slate-700">Confirm UPI ID</span>
            <input
              value={confirmUpiId}
              onChange={(event) => setConfirmUpiId(event.target.value)}
              placeholder="rameshkumar@ybl"
              autoComplete="off"
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-100"
            />
          </label>

          <label className="block">
            <span className="text-sm font-semibold text-slate-700">Password</span>
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              type="password"
              placeholder="Minimum 6 characters"
              autoComplete="current-password"
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-100"
            />
          </label>

          <label className="block">
            <span className="text-sm font-semibold text-slate-700">Enter Your Name/Shop Name</span>
            <input
              value={shopName}
              onChange={(event) => setShopName(event.target.value)}
              placeholder="Optional"
              autoComplete="organization"
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-100"
            />
          </label>

          {error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-2xl bg-emerald-700 px-5 py-3 font-bold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {isSubmitting ? "Please wait..." : "Continue"}
          </button>
        </form>
      </section>
    </main>
  );
}

export default Login;
