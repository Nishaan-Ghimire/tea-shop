import fs from "node:fs";
import path from "node:path";
import { createHmac, timingSafeEqual, randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { defaults, Content, Block } from "./content";

export const dir = process.env.DATA_DIR || path.resolve("data");
fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
import { Design } from "./design";
export function design(): Design {
  const file = path.join(dir, "content.json");
  const changes = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf8"))
    : {};
  // Upgrade only the original bundled hero. Keep uploaded photos and custom copy.
  if (changes.home?.image === "/garden.webp" && !changes.home.storyImage) {
    changes.home.image = defaults.home.image;
    changes.home.alt = defaults.home.alt;
  }
  return {
    pages: changes._pages || {},
    c: Object.fromEntries(
      Object.entries(defaults).map(([k, b]) => [k, { ...b, ...changes[k] }]),
    ),
  };
}
export function content() {
  return design().c;
}
export function update(key: string, block: Block) {
  const d = design();
  d.c[key] = block;
  writeDesign(d);
}
export function version(d: Design) {
  return sign(JSON.stringify(d));
}
export function writeDesign(d: Design) {
  const tmp = path.join(/* turbopackIgnore: true */ dir, randomUUID());
  fs.writeFileSync(tmp, JSON.stringify({ ...d.c, _pages: d.pages }), {
    mode: 0o600,
  });
  fs.renameSync(tmp, path.join(dir, "content.json"));
}
const inbox = path.join(dir, "messages.jsonl");
export function record(message: Block) {
  fs.appendFileSync(inbox, JSON.stringify(message) + "\n", { mode: 0o600 });
}
export function messages(): Block[] {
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
