import { photo } from "../../store";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (/^[a-f0-9-]{36}\.webp$/.test(id)) {
    try {
      const body = await photo(id);
      if (body)
        return new Response(body, {
          headers: {
            "Content-Type": "image/webp",
            "Cache-Control": "public,max-age=31536000,immutable",
          },
        });
    } catch {}
  }
  return new Response(null, { status: 404 });
}
