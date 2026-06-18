import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    return NextResponse.json(
      { error: "Supabaseの環境変数が設定されていません。" },
      { status: 500 }
    );
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      persistSession: false,
    },
  });

  const formData = await request.formData();
  const file = formData.get("artImage") as File | null;
  const title = formData.get("title")?.toString().trim();
  const description = formData.get("description")?.toString().trim();

  if (!file || file.size === 0) {
    return NextResponse.json({ error: "作品画像をアップロードしてください。" }, { status: 400 });
  }

  if (!title) {
    return NextResponse.json({ error: "作品タイトルを入力してください。" }, { status: 400 });
  }

  const fileName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
  const uploadPath = `artworks/${fileName}`;

  const { data: uploadData, error: uploadError } = await supabase.storage
    .from("artworks")
    .upload(uploadPath, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const publicUrlResponse = supabase.storage.from("artworks").getPublicUrl(uploadPath);
  const imageUrl = publicUrlResponse.data.publicUrl;

  const insertResponse = await supabase.from("artworks").insert([
    {
      title,
      description,
      image_url: imageUrl,
      created_at: new Date().toISOString(),
    },
  ]);

  const isSuccessfulInsert =
    !insertResponse.error &&
    (insertResponse.status === 200 || insertResponse.status === 201 || insertResponse.status === undefined);

  if (!isSuccessfulInsert) {
    const dbError = insertResponse.error;
    const details = dbError ? dbError.details : "Supabase insert returned unexpected status.";
    const hint = dbError?.hint ?? null;
    const message = dbError?.message ?? "データベースへの保存に失敗しました。";

    console.error("Supabase insert error:", {
      message,
      details,
      hint,
      status: insertResponse.status,
      insertResponse,
    });

    return NextResponse.json(
      {
        error: message,
        details,
        hint,
        status: insertResponse.status,
      },
      { status: 500 }
    );
  }

  return NextResponse.json({ message: "投稿が完了しました。", imageUrl });
}
