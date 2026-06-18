"use client";

import { useState } from "react";

export default function UploadPage() {
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatusMessage(null);
    setErrorMessage(null);
    setIsSubmitting(true);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const file = formData.get("artImage");

    if (!(file instanceof File) || file.size === 0) {
      setErrorMessage("作品画像を選択してください。");
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result?.error || "アップロードに失敗しました。");
      }

      setStatusMessage("作品を正常に投稿しました。");
      form.reset();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "アップロード中にエラーが発生しました。");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-10 rounded-3xl bg-white p-8 shadow-xl ring-1 ring-slate-200">
          <div className="mb-8 space-y-3">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-600">
              アート投稿
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              あなたの作品を投稿する
            </h1>
            <p className="text-base leading-7 text-slate-600">
              作品画像、タイトル、説明を入力して、アート投稿用のフォームを完成させましょう。
            </p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="artImage" className="block text-sm font-medium text-slate-700">
                作品画像
              </label>
              <div className="mt-3 flex items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10">
                <div className="text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
                    <svg
                      className="h-8 w-8"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M4 16.5V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2.5" />
                      <path d="M16 9l-4-4-4 4" />
                      <path d="M12 5v12" />
                    </svg>
                  </div>
                  <p className="mt-4 text-sm text-slate-600">
                    JPG、PNG などの画像ファイルをアップロードしてください。
                  </p>
                  <input
                    id="artImage"
                    name="artImage"
                    type="file"
                    accept="image/*"
                    className="mx-auto mt-5 block w-full text-sm text-slate-700 file:mr-4 file:rounded-full file:border-0 file:bg-indigo-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white file:transition hover:file:bg-indigo-700"
                  />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="title" className="block text-sm font-medium text-slate-700">
                作品タイトル
              </label>
              <input
                id="title"
                name="title"
                type="text"
                placeholder="例: 風に揺れる記憶"
                className="mt-3 block w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-slate-700">
                作品説明
              </label>
              <textarea
                id="description"
                name="description"
                rows={6}
                placeholder="作品に込めた想い、モチーフ、雰囲気などを自由に書いてください。"
                className="mt-3 block w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex w-full items-center justify-center rounded-3xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {isSubmitting ? "投稿中..." : "投稿する"}
            </button>

            {statusMessage ? (
              <p className="rounded-3xl bg-emerald-50 p-4 text-sm text-emerald-700 ring-1 ring-emerald-100">
                {statusMessage}
              </p>
            ) : null}
            {errorMessage ? (
              <p className="rounded-3xl bg-rose-50 p-4 text-sm text-rose-700 ring-1 ring-rose-100">
                {errorMessage}
              </p>
            ) : null}
          </form>
        </div>
      </section>
    </main>
  );
}
