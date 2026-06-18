import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error("Supabase の環境変数が設定されていません。");
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { persistSession: false },
});

function calculateStats(prices: number[]) {
  const count = prices.length;
  if (count === 0) {
    return { average: null, median: null, count: 0 };
  }

  const sum = prices.reduce((total, value) => total + value, 0);
  const average = sum / count;
  const sorted = [...prices].sort((a, b) => a - b);
  const middle = Math.floor(count / 2);
  const median = count % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;

  return { average, median, count };
}

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  const body = await request.json();
  const artworkId = typeof body.artwork_id === "string" ? body.artwork_id : String(body.artwork_id ?? "");
  const price = Number(body.price);

  if (!uuidRegex.test(artworkId)) {
    return NextResponse.json({ error: "正しい artwork_id を指定してください。" }, { status: 400 });
  }

  if (Number.isNaN(price) || price <= 0) {
    return NextResponse.json({ error: "価格は 0 より大きい数字で入力してください。" }, { status: 400 });
  }

  const { data: artwork, error: artworkError } = await supabase
    .from("artworks")
    .select("id")
    .eq("id", artworkId)
    .single();

  if (artworkError || !artwork) {
    return NextResponse.json(
      { error: "指定された作品が存在しません。" },
      { status: 404 }
    );
  }

  const { error: insertError } = await supabase.from("valuations").insert([
    {
      artwork_id: artworkId,
      price,
      created_at: new Date().toISOString(),
    },
  ]);

  if (insertError) {
    return NextResponse.json(
      { error: insertError.message },
      { status: 500 }
    );
  }

  const { data: valuationRows, error: valuationError } = await supabase
    .from("valuations")
    .select("price")
    .eq("artwork_id", artworkId)
    .order("price", { ascending: true });

  if (valuationError) {
    return NextResponse.json(
      { error: valuationError.message },
      { status: 500 }
    );
  }

  const prices = (valuationRows ?? []).map((row: any) => Number(row.price)).filter((value) => !Number.isNaN(value));
  const stats = calculateStats(prices);

  return NextResponse.json({ success: true, stats });
}
