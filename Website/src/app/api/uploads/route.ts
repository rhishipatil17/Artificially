import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { createUploadUrl } from "@/lib/r2";
import { getSession } from "@/lib/session";
import { uploadRequestSchema } from "@/lib/validation";

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/** Returns a presigned URL the signed-in user can PUT one image to. */
export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Please sign in" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = uploadRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid upload" }, { status: 400 });
  }

  const { contentType, size } = parsed.data;
  const key = `listings/${session.user.id}/${randomUUID()}.${EXTENSIONS[contentType]}`;

  try {
    const uploadUrl = await createUploadUrl(key, contentType, size);
    return NextResponse.json({ key, uploadUrl });
  } catch (err) {
    console.error("[uploads] presign failed", err);
    return NextResponse.json({ error: "Image uploads are not available right now" }, { status: 500 });
  }
}
