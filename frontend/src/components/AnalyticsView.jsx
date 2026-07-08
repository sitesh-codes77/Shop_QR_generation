import { useState } from "react";

import { transactionApi } from "../services/api";
import { formatDisplayDate, getRangeDates } from "../utils/dates";

function AnalyticsView({ token }) {
  const [range, setRange] = useState("7");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleCheckTotal() {
    setError("");
    setResult(null);

    try {
      setIsLoading(true);
      const { start, end } = getRangeDates(range, customFrom, customTo);
      const data = await transactionApi.total(token, start.toISOString(), end.toISOString());

      setResult({
        totalAmount: Number(data.totalAmount).toFixed(2),
        transactionCount: data.transactionCount,
        start,
        end,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <h2 className="text-xl font-black text-slate-950">Transaction Analytics</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Check generated QR totals for a preset or custom date window.
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <label className="block md:col-span-1">
          <span className="text-sm font-semibold text-slate-700">Date Range</span>
          <select
            value={range}
            onChange={(event) => setRange(event.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 font-semibold outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-100"
          >
            <option value="7">Last 7 Days</option>
            <option value="14">Last 14 Days</option>
            <option value="30">Last 30 Days</option>
            <option value="custom">Custom Date</option>
          </select>
        </label>

        {range === "custom" ? (
          <>
            <label className="block">
              <span className="text-sm font-semibold text-slate-700">From Date</span>
              <input
                value={customFrom}
                onChange={(event) => setCustomFrom(event.target.value)}
                type="date"
                className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-semibold outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-100"
              />
            </label>

            <label className="block">
              <span className="text-sm font-semibold text-slate-700">To Date</span>
              <input
                value={customTo}
                onChange={(event) => setCustomTo(event.target.value)}
                type="date"
                className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-semibold outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-100"
              />
            </label>
          </>
        ) : null}
      </div>

      {error ? (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {error}
        </div>
      ) : null}

      <button
        type="button"
        onClick={handleCheckTotal}
        disabled={isLoading}
        className="mt-5 w-full rounded-xl bg-teal-700 px-5 py-4 font-bold text-white shadow-sm transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-400 sm:w-auto"
      >
        {isLoading ? "Checking..." : "Check Total"}
      </button>

      {result ? (
        <div className="mt-6 rounded-2xl bg-slate-950 p-6 text-white">
          <p className="text-sm font-bold uppercase tracking-wide text-teal-200">Total Generated</p>
          <p className="mt-2 text-4xl font-black">INR {result.totalAmount}</p>
          <p className="mt-3 text-sm font-semibold text-slate-300">
            {result.transactionCount} transaction{result.transactionCount === 1 ? "" : "s"} from{" "}
            {formatDisplayDate(result.start)} to {formatDisplayDate(result.end)}
          </p>
        </div>
      ) : null}
    </section>
  );
}

export default AnalyticsView;
