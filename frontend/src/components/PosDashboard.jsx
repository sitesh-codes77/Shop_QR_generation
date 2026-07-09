import { useEffect, useMemo, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";

import { buildUpiUri, maskUpiId } from "../utils/upi";

function PosDashboard({ upiId, shopName }) {
  const [amount, setAmount] = useState("");
  const [qrValue, setQrValue] = useState("");
  const [lastAmount, setLastAmount] = useState("");
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");
  const [qrSize, setQrSize] = useState(260);

  const maskedUpiId = useMemo(() => maskUpiId(upiId), [upiId]);

  useEffect(() => {
    function syncQrSize() {
      // Keep the on-screen (non-fullscreen) QR compact on small devices so
      // it never overflows the green bordered container. Use a smaller
      // fraction of the viewport width and cap to 220px.
      const vw = window.innerWidth || 360;
      const preferred = Math.floor(Math.min(vw * 0.6, 220));
      const nextSize = Math.max(140, preferred);
      setQrSize(nextSize);
    }

    syncQrSize();
    window.addEventListener("resize", syncQrSize);

    return () => window.removeEventListener("resize", syncQrSize);
  }, []);

  function handleGenerate() {
    setError("");

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Enter an amount greater than 0");
      return;
    }

    const roundedAmount = Math.round(numericAmount * 100) / 100;
    setLastAmount(roundedAmount.toFixed(2));
    setIsGenerating(true);
    setQrValue(buildUpiUri(upiId, roundedAmount));
    setIsGenerating(false);
  }

  return (
    <section className="mx-auto flex max-w-5xl flex-col gap-4">
      <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <h2 className="text-xl font-black text-slate-950">Generate Payment QR</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Enter the billed amount, generate the QR, and show it to the customer.
        </p>

        <div className="mt-5 space-y-3">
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
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-4 text-2xl font-black text-slate-950 outline-none transition focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-100"
            />
          </label>

          {error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
              {error}
            </div>
          ) : null}

          <button
            type="button"
            onClick={handleGenerate}
            disabled={isGenerating}
            className="w-full rounded-2xl bg-emerald-700 px-5 py-4 font-bold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {isGenerating ? "Preparing..." : "Generate QR"}
          </button>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex min-h-[320px] items-center justify-center rounded-3xl bg-slate-100 p-3 sm:p-4">
          {qrValue ? (
            <button
              type="button"
              onClick={() => setIsFullScreen(true)}
              className="w-full rounded-3xl bg-white p-4 shadow-sm transition hover:scale-[1.01] focus:outline-none focus:ring-4 focus:ring-emerald-100"
              aria-label="Open QR code full screen"
            >
              <div className="mx-auto flex w-full max-w-[90vw] flex-col items-center justify-center">
                {shopName ? (
                  <p className="mb-3 text-center text-sm font-black uppercase tracking-[0.2em] text-emerald-700">
                    {shopName}
                  </p>
                ) : null}
                <div className="flex w-full max-w-[90vw] aspect-square items-center justify-center rounded-3xl border border-emerald-600 bg-white p-3 sm:p-4">
                  <div className="flex h-full w-full items-center justify-center">
                    <QRCodeCanvas value={qrValue} size={qrSize} includeMargin />
                  </div>
                </div>
                <p className="mt-3 text-center text-sm font-bold text-slate-700">{maskedUpiId}</p>
                <p className="mt-1 text-center text-lg font-black text-slate-950">INR {lastAmount}</p>
              </div>
            </button>
          ) : (
            <div className="text-center">
              <div className="mx-auto h-36 w-36 rounded-3xl border-2 border-dashed border-slate-300 bg-white" />
              <p className="mt-4 text-sm font-semibold text-slate-500">Generate a QR code to preview it here</p>
            </div>
          )}
        </div>
      </div>

      {isFullScreen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 p-3 sm:p-6"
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
          <div
            className="flex w-full max-w-[90vw] flex-col items-center justify-center rounded-[2rem] border border-slate-200 bg-white p-4 shadow-2xl sm:max-w-[520px] sm:p-5"
            onClick={(event) => event.stopPropagation()}
          >
            {shopName ? (
              <p className="mb-3 w-full text-center text-sm font-black uppercase tracking-[0.22em] text-emerald-700">
                {shopName}
              </p>
            ) : null}
            <div className="flex h-auto w-full max-w-[90vw] aspect-square items-center justify-center rounded-[1.5rem] border border-emerald-600 bg-white p-3 sm:max-w-[420px] sm:p-4">
              <QRCodeCanvas value={qrValue} size={Math.min(420, Math.max(240, Math.floor(Math.min(window.innerWidth * 0.75, 420))))} includeMargin />
            </div>
            <p className="mt-4 text-center text-sm font-bold text-slate-700">{maskedUpiId}</p>
            <p className="mt-1 text-center text-2xl font-black text-slate-950">INR {lastAmount}</p>
          </div>
        </div>
      ) : null}
    </section>
  );
}

export default PosDashboard;
