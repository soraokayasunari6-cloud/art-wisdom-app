import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";

type Artwork = {
  id: number;
  title: string;
  description: string;
  image_url: string | null;
};

async function getArtworks(): Promise<Artwork[]> {
  const { data, error } = await supabase
    .from("artworks")
    .select("id,title,description,image_url")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Supabase fetch error:", error);
    return [];
  }

  return (data ?? []) as Artwork[];
}

export default async function Home() {
  const artworks = await getArtworks();

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-3xl space-y-4">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-600">
            アート価格予想
          </p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            アートギャラリー
          </h1>
          <p className="text-base leading-7 text-slate-600 sm:text-lg">
            すべての作品を一覧で表示しています。気になる作品をクリックして、みんなの予想価格を見てみましょう。
          </p>
        </div>

        {artworks.length === 0 ? (
          <div className="rounded-3xl bg-white p-10 text-center shadow ring-1 ring-slate-200">
            <p className="text-lg font-semibold text-slate-900">現在、作品が登録されていません。</p>
            <p className="mt-3 text-sm text-slate-500">
              作品を投稿すると、ここにリアルタイムで反映されます。
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {artworks.map((artwork) => (
              <article
                key={artwork.id}
                className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="h-56 w-full overflow-hidden bg-slate-100">
                  <img
                    src={artwork.image_url ?? "/favicon.ico"}
                    alt={artwork.title}
                    className="h-full w-full object-cover transition duration-500 hover:scale-105"
                  />
                </div>
                <div className="space-y-4 p-5">
                  <div className="space-y-2">
                    <h2 className="text-xl font-semibold text-slate-900">
                      {artwork.title}
                    </h2>
                    <p className="text-sm text-slate-500 line-clamp-3">
                      {artwork.description}
                    </p>
                  </div>
                  <Link
                    href={`/artworks/${artwork.id}`}
                    className="inline-flex w-full items-center justify-center rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                  >
                    価格を予想する
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <Link
        href="/upload"
        aria-label="Upload Artwork"
        className="fixed bottom-6 right-6 flex h-16 w-16 items-center justify-center rounded-full bg-indigo-600 text-white shadow-xl transition-all duration-200 hover:scale-110 hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
      >
        <span className="text-2xl font-bold">+</span>
      </Link>
    </main>
  );
}
