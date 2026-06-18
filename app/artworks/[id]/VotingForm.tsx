"use client";

import { useEffect, useMemo, useState } from "react";

type Stats = {
  average: number | null;
  median: number | null;
  count: number;
};

type VotingFormProps = {
  artworkId: string;
  initialStats: Stats;
};

const formatYen = (value: number | null) =>
  value === null ? "-" : `¥${value.toLocaleString("ja-JP")}`;

export default function VotingForm({ artworkId, initialStats }: VotingFormProps) {
  const [price, setPrice] = useState<number | string>("");
  const [stats, setStats] = useState<Stats>(initialStats);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);

  const storageKey = `voted_artwork_${artworkId}`;

  useEffect(() => {
    try {
      const storedValue = localStorage.getItem(storageKey);
      setHasVoted(storedValue === "true");
    } catch {
      setHasVoted(false);
    }
  }, [storageKey]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatusMessage(null);

    const numericPrice = typeof price === "string" ? Number(price) : price;
    if (!numericPrice || numericPrice <= 0) {
      setStatusMessage("価格は 1 以上の数字で入力してください。");
      return;
    }

    setIsSubmitting(true);

    const response = await fetch("/api/valuations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ artwork_id: artworkId, price: numericPrice }),
    });

    const result = await response.json();
    if (!response.ok) {
      setStatusMessage(result.error || "価格の登録に失敗しました。");
      setIsSubmitting(false);
      return;
    }

    setStats(result.stats ?? { average: null, median: null, count: 0 });
    setHasVoted(true);
    try {
      localStorage.setItem(storageKey, "true");
    } catch {
      // localStorage unavailable; ignore silently
    }
    setStatusMessage("価格が登録されました。最新の推定価格が更新されました。");
    setPrice("");
    setIsSubmitting(false);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
      <div className="rounded-3xl bg-white p-8 shadow ring-1 ring-slate-200">
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-slate-900">みんなの推定価格</h2>
          {!hasVoted ? (
            <div className="rounded-3xl bg-slate-50 p-6 text-center">
              <p className="text-sm leading-7 text-slate-600">
                価格を予想して投票すると、みんなの推定価格が表示されます。
              </p>
            </div>
          ) : (
            <div className="rounded-3xl bg-slate-50 p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200">
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Average</p>
                  <p className="mt-4 text-3xl font-semibold text-slate-900">
                    {formatYen(stats.average)}
                  </p>
                </div>
                <div className="rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200">
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Median</p>
                  <p className="mt-4 text-3xl font-semibold text-slate-900">
                    {formatYen(stats.median)}
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm text-slate-500">投稿数: {stats.count}件</p>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-3xl bg-white p-8 shadow ring-1 ring-slate-200">
        <div className="space-y-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-600">
              価格を投票する
            </p>
            <h2 className="mt-4 text-2xl font-semibold text-slate-900">あなたの予想価格を入力</h2>
          </div>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <label className="block text-sm font-medium text-slate-700">
              金額（円）
              <input
                type="number"
                min={1}
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                className="mt-3 block w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                placeholder="例: 120000"
              />
            </label>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex w-full items-center justify-center rounded-3xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {isSubmitting ? "送信中..." : "価格を確定する"}
            </button>
            {statusMessage ? (
              <p className="rounded-3xl bg-emerald-50 p-4 text-sm text-emerald-700 ring-1 ring-emerald-100">
                {statusMessage}
              </p>
            ) : null}
          </form>
        </div>
      </div>
    </div>
  );
}
