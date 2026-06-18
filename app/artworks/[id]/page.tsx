import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import VotingForm from "./VotingForm";

type Artwork = {
  id: string;
  title: string;
  description: string;
  image_url: string | null;
  created_at: string | null;
};

type Stats = {
  average: number | null;
  median: number | null;
  count: number;
};

export const revalidate = 0;

async function getArtwork(id: string): Promise<Artwork | null> {
  const { data, error } = await supabase
    .from("artworks")
    .select("id,title,description,image_url,created_at")
    .eq("id", id)
    .single();

  if (error) {
    console.error("Supabase fetch error:", error);
    return null;
  }

  return data as Artwork | null;
}

async function getArtworkStats(id: string): Promise<Stats> {
  const { data, error } = await supabase
    .from("valuations")
    .select("price")
    .eq("artwork_id", id)
    .order("price", { ascending: true });

  if (error) {
    console.error("Supabase valuation fetch error:", error);
    return { average: null, median: null, count: 0 };
  }

  const prices = (data ?? []).map((row: any) => Number(row.price)).filter((value) => !Number.isNaN(value));
  if (prices.length === 0) {
    return { average: null, median: null, count: 0 };
  }

  const average = prices.reduce((sum, value) => sum + value, 0) / prices.length;
  const middle = Math.floor(prices.length / 2);
  const median = prices.length % 2 === 1 ? prices[middle] : (prices[middle - 1] + prices[middle]) / 2;

  return { average, median, count: prices.length };
}

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export default async function ArtworkPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const artworkId = String(resolvedParams.id ?? "");

  if (!uuidRegex.test(artworkId)) {
    return (
      <main className="min-h-screen bg-slate-50 text-slate-900">
        <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-white p-10 shadow ring-1 ring-slate-200 text-center">
            <h1 className="text-2xl font-semibold text-slate-900">Artwork not found</h1>
            <p className="mt-4 text-sm text-slate-500">Please return to the artwork list.</p>
            <Link
              href="/"
              className="mt-8 inline-flex rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Back to list
            </Link>
          </div>
        </section>
      </main>
    );
  }

  const artwork = await getArtwork(artworkId);
  const stats = await getArtworkStats(artworkId);

  if (!artwork) {
    return (
      <main className="min-h-screen bg-slate-50 text-slate-900">
        <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-white p-10 shadow ring-1 ring-slate-200 text-center">
            <h1 className="text-2xl font-semibold text-slate-900">Artwork not found</h1>
            <p className="mt-4 text-sm text-slate-500">Please return to the artwork list.</p>
            <Link
              href="/"
              className="mt-8 inline-flex rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Back to list
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
        <div className="rounded-3xl bg-white p-8 shadow ring-1 ring-slate-200">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
            <div className="overflow-hidden rounded-3xl bg-slate-100">
              <img
                src={artwork.image_url ?? "/favicon.ico"}
                alt={artwork.title}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="space-y-6">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-600">
                  Artwork details
                </p>
                <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-900">
                  {artwork.title}
                </h1>
                <p className="mt-3 text-sm text-slate-500">
                  {artwork.created_at ? new Date(artwork.created_at).toLocaleDateString() : "Unknown date"}
                </p>
              </div>
              <div className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50 p-6">
                <h2 className="text-xl font-semibold text-slate-900">Description</h2>
                <p className="text-sm leading-7 text-slate-600">{artwork.description}</p>
              </div>
            </div>
          </div>
        </div>

        <VotingForm artworkId={artworkId} initialStats={stats} />

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex rounded-3xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            Back to list
          </Link>
        </div>
      </section>
    </main>
  );
}
