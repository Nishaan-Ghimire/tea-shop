import { dir } from "../../store";
import { readFile } from "node:fs/promises";
import path from "node:path";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (/^[a-f0-9-]{36}\.webp$/.test(id)) {
    try {
      return new Response(new Uint8Array(await readFile(path.join(dir, id))), {
        headers: {
          "Content-Type": "image/webp",
          "Cache-Control": "public,max-age=31536000,immutable",
        },
      });
    } catch {}
  }
  return new Response(null, { status: 404 });
}
