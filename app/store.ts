import fs from "node:fs";
import path from "node:path";
import { createHmac, timingSafeEqual, randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { defaults, Block } from "./content";
import { Design } from "./design";
import { get, list, put } from "@vercel/blob";

const dir = process.env.DATA_DIR || path.resolve("data");
const remote = !!process.env.BLOB_READ_WRITE_TOKEN;
const prefix = (process.env.VERCEL_ENV || "development") + "/";
const file = path.join(dir, "content.json");
const inbox = path.join(dir, "messages.jsonl");

function ensureDir() {
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
}

async function readBlob(name: string) {
  const result = await get(prefix + name, {
    access: "private",
    useCache: false,
  });
  return result?.statusCode === 200 ? result : null;
}

async function loadContent() {
  if (remote) {
    const result = await readBlob("content.json");
    return {
      changes: result ? await new Response(result.stream).json() : {},
      etag: result?.blob.etag,
    };
  }
  return {
    changes: fs.existsSync(file)
      ? JSON.parse(fs.readFileSync(file, "utf8"))
      : {},
    etag: undefined,
  };
}

export async function snapshot() {
  const { changes, etag } = await loadContent();
  // Upgrade only the original bundled hero. Keep uploaded photos and custom copy.
  if (changes.home?.image === "/garden.webp" && !changes.home.storyImage) {
    changes.home.image = defaults.home.image;
    changes.home.alt = defaults.home.alt;
  }
  // Preserve the saved shop layout on first deployment, before any studio edits.
  const home =
    "home collection craft origin region steps ritual founder wholesale closing"
      .split(" ")
      .map((kind) => ({ id: kind, kind }));
  const value: Design = {
    pages: changes._pages || (remote ? { home } : {}),
    c: Object.fromEntries(
      Object.entries(defaults).map(([k, b]) => [k, { ...b, ...changes[k] }]),
    ),
  };
  return { value, etag };
}
export async function design() {
  return (await snapshot()).value;
}
export async function content() {
  return (await design()).c;
}
export function version(d: Design) {
  return sign(JSON.stringify(d));
}
export async function writeDesign(d: Design, etag?: string) {
  const body = JSON.stringify({ ...d.c, _pages: d.pages });
  if (remote) {
    await put(prefix + "content.json", body, {
      access: "private",
      contentType: "application/json",
      allowOverwrite: !!etag,
      ifMatch: etag,
    });
    return;
  }
  ensureDir();
  const tmp = path.join(/* turbopackIgnore: true */ dir, randomUUID());
  fs.writeFileSync(tmp, body, { mode: 0o600 });
  fs.renameSync(tmp, file);
}
export async function savePhoto(id: string, bytes: Buffer) {
  if (remote) {
    await put(prefix + "media/" + id, bytes, {
      access: "private",
      contentType: "image/webp",
    });
    return;
  }
  ensureDir();
  fs.writeFileSync(path.join(/* turbopackIgnore: true */ dir, id), bytes, {
    mode: 0o600,
  });
}
export async function photo(id: string) {
  if (remote) return (await readBlob("media/" + id))?.stream;
  return new Uint8Array(
    fs.readFileSync(path.join(/* turbopackIgnore: true */ dir, id)),
  );
}
export async function record(message: Block) {
  if (remote) {
    await put(
      prefix + "inbox/" + Date.now() + "-" + randomUUID() + ".json",
      JSON.stringify(message),
      { access: "private", contentType: "application/json" },
    );
    return;
  }
  ensureDir();
  fs.appendFileSync(inbox, JSON.stringify(message) + "\n", { mode: 0o600 });
}
export async function messages(): Promise<Block[]> {
  if (remote) {
    const entries: Block[] = [];
    let cursor: string | undefined;
    do {
      const page = await list({ prefix: prefix + "inbox/", cursor, limit: 20 });
      const batch = await Promise.all(
        page.blobs.map(async ({ pathname }) => {
          const result = await readBlob(pathname.slice(prefix.length));
          if (!result) throw new Error("Missing enquiry");
          return new Response(result.stream).json();
        }),
      );
      entries.push(...batch);
      cursor = page.cursor;
    } while (cursor);
    return entries.sort((a, b) => b.Received.localeCompare(a.Received));
  }
  return fs.existsSync(inbox)
    ? fs
        .readFileSync(inbox, "utf8")
        .trim()
        .split("\n")
        .reverse()
        .map((line) => JSON.parse(line))
    : [];
}
export function sign(value: string) {
  return createHmac("sha256", process.env.ADMIN_PASSWORD || "")
    .update(value)
    .digest("hex");
}
export function matches(a: string, b: string) {
  return (
    !!process.env.ADMIN_PASSWORD &&
    timingSafeEqual(Buffer.from(sign(a)), Buffer.from(sign(b)))
  );
}
export async function authenticated() {
  const [expiry, token] =
    (await cookies()).get("simana")?.value.split(".") || [];
  return (
    !!expiry &&
    Number(expiry) > Date.now() &&
    matches(token || "", sign(expiry))
  );
}
