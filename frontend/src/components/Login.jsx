import { useState } from "react";

import { authApi } from "../services/api";

const UPI_REGEX = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9._-]{2,64}$/;

function Login({ onLogin }) {
  const [upiId, setUpiId] = useState("");
  const [confirmUpiId, setConfirmUpiId] = useState("");
  const [password, setPassword] = useState("");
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
      const data = await authApi.setupOrLogin({ upiId, confirmUpiId, password });
      onLogin({ token: data.token, upiId: data.upiId });
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">Secure setup</p>
          <h1 className="mt-1 text-2xl font-black text-slate-950">Connect your shop UPI ID</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            This same screen sets up a new shop account or logs in to an existing one.
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="block">
            <span className="text-sm font-semibold text-slate-700">UPI ID</span>
            <input
              value={upiId}
              onChange={(event) => setUpiId(event.target.value)}
              placeholder="rameshkumar@ybl"
              autoComplete="username"
              className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-100"
            />
          </label>

          <label className="block">
            <span className="text-sm font-semibold text-slate-700">Confirm UPI ID</span>
            <input
              value={confirmUpiId}
              onChange={(event) => setConfirmUpiId(event.target.value)}
              placeholder="rameshkumar@ybl"
              autoComplete="off"
              className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-100"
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
              className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-100"
            />
          </label>

          {error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-teal-700 px-5 py-3 font-bold text-white shadow-sm transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {isSubmitting ? "Please wait..." : "Continue"}
          </button>
        </form>
      </section>
    </main>
  );
}

export default Login;
