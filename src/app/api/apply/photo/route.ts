import { clientIp, rateLimit } from "@/lib/security";
import { UploadError, saveUpload } from "@/lib/uploads";

const MAX = 8 * 1024 * 1024;

export async function POST(request: Request) {
  const ip = await clientIp();
  if (rateLimit(`apply-photo:${ip}`, 12, 15 * 60 * 1000)) {
    return Response.json({ error: "Too many photos. Please wait a few minutes." }, { status: 429 });
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX + 256 * 1024) {
    return Response.json({ error: "Photo is too large (max 8 MB)." }, { status: 413 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "Invalid upload." }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) return Response.json({ error: "Choose a photo." }, { status: 400 });
  if (file.size > MAX) return Response.json({ error: "Photo is too large (max 8 MB)." }, { status: 422 });

  try {
    const url = await saveUpload(file, "image");
    return Response.json({ url });
  } catch (error) {
    if (error instanceof UploadError) return Response.json({ error: error.message }, { status: 422 });
    console.error("[apply-photo]", error);
    return Response.json({ error: "Upload failed." }, { status: 500 });
  }
}
