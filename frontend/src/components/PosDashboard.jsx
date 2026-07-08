import { useMemo, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";

import { transactionApi } from "../services/api";
import { buildUpiUri, maskUpiId } from "../utils/upi";

function PosDashboard({ token, upiId }) {
  const [amount, setAmount] = useState("");
  const [qrValue, setQrValue] = useState("");
  const [lastAmount, setLastAmount] = useState("");
  const [lastSavedAt, setLastSavedAt] = useState("");
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const maskedUpiId = useMemo(() => maskUpiId(upiId), [upiId]);

  async function handleGenerate() {
    setError("");

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Enter an amount greater than 0");
      return;
    }

    try {
      setIsSaving(true);
      const roundedAmount = Math.round(numericAmount * 100) / 100;
      const response = await transactionApi.create(token, roundedAmount);
      setQrValue(buildUpiUri(upiId, roundedAmount));
      setLastAmount(Number(response.transaction.amount).toFixed(2));
      setLastSavedAt(new Date(response.transaction.createdAt).toLocaleString("en-IN"));
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,360px)]">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-xl font-black text-slate-950">Generate Payment QR</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Enter the billed amount, generate the QR, and show it to the customer.
        </p>

        <div className="mt-6 space-y-4">
          <label className="block">
            <span className="text-sm font-semibold text-slate-700">Enter Amount</span>
            <input
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              placeholder="0.00"
              className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-4 text-2xl font-black outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-100"
            />
          </label>

          {error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
              {error}
            </div>
          ) : null}

          <button
            type="button"
            onClick={handleGenerate}
            disabled={isSaving}
            className="w-full rounded-xl bg-teal-700 px-5 py-4 font-bold text-white shadow-sm transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {isSaving ? "Saving..." : "Generate QR Code"}
          </button>
        </div>

        {lastSavedAt ? (
          <p className="mt-4 rounded-xl bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-700">
            Saved INR {lastAmount} at {lastSavedAt}
          </p>
        ) : null}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-xl font-black text-slate-950">Customer QR</h2>
        <div className="mt-5 flex min-h-[340px] items-center justify-center rounded-2xl bg-slate-100 p-4">
          {qrValue ? (
            <button
              type="button"
              onClick={() => setIsFullScreen(true)}
              className="rounded-2xl bg-white p-4 shadow-sm transition hover:scale-[1.01] focus:outline-none focus:ring-4 focus:ring-teal-100"
              aria-label="Open QR code full screen"
            >
              <QRCodeCanvas value={qrValue} size={240} includeMargin />
              <p className="mt-3 text-center text-sm font-bold text-slate-700">{maskedUpiId}</p>
            </button>
          ) : (
            <div className="text-center">
              <div className="mx-auto h-36 w-36 rounded-2xl border-2 border-dashed border-slate-300 bg-white" />
              <p className="mt-4 text-sm font-semibold text-slate-500">QR code will appear here</p>
            </div>
          )}
        </div>
      </div>

      {isFullScreen ? (
        <div
          className="fixed inset-0 z-50 flex cursor-pointer items-center justify-center bg-slate-950 p-6"
          onClick={() => setIsFullScreen(false)}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === "Escape" || event.key === "Enter" || event.key === " ") {
              setIsFullScreen(false);
            }
          }}
          aria-label="Close full-screen QR code"
        >
          <div className="w-full rounded-2xl bg-white p-5 shadow-soft" style={{ maxWidth: "min(86vw, 520px)" }}>
            <QRCodeCanvas value={qrValue} size={512} includeMargin className="h-auto w-full" />
            <p className="mt-4 text-center text-lg font-black text-slate-950">INR {lastAmount}</p>
            <p className="mt-1 text-center text-sm font-bold text-slate-600">{maskedUpiId}</p>
          </div>
        </div>
      ) : null}
    </section>
  );
}

export default PosDashboard;
