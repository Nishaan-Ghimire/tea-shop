"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { randomUUID } from "node:crypto";
import { Design, validDesign } from "./design";
import sharp from "sharp";
import { revalidatePath } from "next/cache";
import {
  matches,
  authenticated,
  sign,
  content,
  savePhoto,
  snapshot,
  version,
  writeDesign,
  record,
} from "./store";
import { defaults, Block, teas } from "./content";

const attempts = new Map<string, number[]>();
async function limited(type: string) {
  const ip = (await headers()).get("x-real-ip") || "local";
  const key = type + ip;
  const times = (attempts.get(key) || []).filter((t) => Date.now() - t < 60000);
  attempts.set(key, [...times, Date.now()]);
  return times.length >= 10;
}
export async function login(previous: string, data: FormData) {
  if (await limited("login"))
    return "Please wait a minute before trying again.";
  if (!matches(String(data.get("password")), process.env.ADMIN_PASSWORD || ""))
    return "Incorrect password.";
  const expiry = String(Date.now() + 28800000);
  (await cookies()).set("simana", expiry + "." + sign(expiry), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: 28800,
    path: "/",
  });
  redirect(data.get("studio") === "yes" ? "/admin/studio" : "/admin");
}
export async function logout() {
  (await cookies()).delete("simana");
  redirect("/admin");
}
export async function save(key: string, previous: string, data: FormData) {
  if (!(await authenticated())) redirect("/admin");
  if (!Object.hasOwn(defaults, key)) return "Unknown section.";
  const { value, etag } = await snapshot();
  const block = value.c[key];
  if (
    [...data.values()].reduce(
      (total, file) => total + (file instanceof File ? file.size : 0),
      0,
    ) > 10000000
  )
    return "Please upload less than 10 MB at a time.";
  for (const field of Object.keys(defaults[key])) {
    if (field === "related") continue;
    if (/image$/i.test(field)) {
      const file = data.get(field);
      if (file instanceof File && file.size) {
        if (file.size > 10000000) return "Please choose an image under 10 MB.";
        const url = await uploadPhoto(data, field);
        if (!url.startsWith("/")) return url;
        block[field] = url;
      } else if (data.has("reset-" + field))
        block[field] = defaults[key][field];
    } else {
      const value = String(data.get(field) || "").trim();
      if (defaults[key][field] && !value)
        return "Please complete " + field + ".";
      if (
        ["facebook", "linkedin"].includes(field) &&
        !/^https:\/\//.test(value)
      )
        return "Use an HTTPS link.";
      block[field] = value;
    }
  }
  try {
    await writeDesign(value, etag);
  } catch {
    return "Could not save. Reload and try again.";
  }
  revalidatePath("/", "layout");
  return "Saved. Your changes are live.";
}
export async function enquire(
  business: boolean,
  previous: string,
  data: FormData,
) {
  if (data.get("website") || (await limited("form")))
    return "Please wait a minute and try again.";
  const fields = [
    "Name",
    "Email",
    "Phone",
    ...(business
      ? ["Business", "Business type", "Destination", "Quantity"]
      : ["Enquiry type"]),
    "Message",
  ];
  const entry: Block = {
    Received: new Date().toISOString(),
    Kind: business ? "Wholesale" : "Contact",
  };
  for (const field of fields) {
    const value = String(data.get(field) || "").trim();
    if (!value && field !== "Quantity" && (business || field !== "Phone"))
      return "Please enter your " + field.toLowerCase() + ".";
    if (value.length > 3000)
      return "Please shorten your " + field.toLowerCase() + ".";
    entry[field] = value;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(entry.Email))
    return "Please enter a valid email.";
  entry.Teas = data
    .getAll("tea")
    .map(String)
    .filter((k) => teas.includes(k))
    .join(", ");
  try {
    await record(entry);
  } catch {
    return "We could not save your enquiry. Please email us directly.";
  }
  const { SMTP_HOST, SMTP_USER, SMTP_PASSWORD, SMTP_FROM, SMTP_PORT } =
    process.env;
  if (SMTP_HOST && SMTP_FROM) {
    try {
      const mail = (await import("nodemailer")).default;
      const port = Number(SMTP_PORT || 587);
      await mail
        .createTransport({
          host: SMTP_HOST,
          port,
          secure: port === 465,
          requireTLS: true,
          connectionTimeout: 5000,
          auth: SMTP_USER
            ? { user: SMTP_USER, pass: SMTP_PASSWORD }
            : undefined,
        })
        .sendMail({
          from: SMTP_FROM,
          to: (await content()).brand.email,
          subject: "Simana Tea • " + entry.Kind + " enquiry",
          text: Object.entries(entry)
            .map(([k, v]) => k + ": " + v)
            .join("\n"),
        });
    } catch {
      console.error("SMTP notification failed. Enquiry saved in admin inbox.");
    }
  }
  return "Thank you. We’ve received your enquiry.";
}

export async function uploadPhoto(data: FormData, field = "image") {
  if (!(await authenticated())) redirect("/admin");
  const file = data.get(field);
  if (!(file instanceof File) || file.size > 10000000)
    return "Choose a photo under 10 MB.";
  const id = randomUUID() + ".webp";
  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), {
      limitInputPixels: 40000000,
    });
    if (
      !["jpeg", "png", "webp", "avif", "heif"].includes(
        (await image.metadata()).format || "",
      )
    )
      return "Use JPEG, PNG, WebP or AVIF.";
    const bytes = await image
      .rotate()
      .resize({
        width: 2400,
        height: 2400,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 88 })
      .toBuffer();
    await savePhoto(id, bytes);
    return "/media/" + id;
  } catch {
    return "Could not process that image. Try a smaller JPEG or PNG.";
  }
}

export async function publish(d: Design, revision: string) {
  if (!(await authenticated())) redirect("/admin");
  const { value: current, etag } = await snapshot();
  if (version(current) !== revision)
    return { error: "Someone changed the site. Reload before editing again." };
  try {
    if (!validDesign(d, current.c))
      return { error: "Check required fields and links before publishing." };
    await writeDesign(d, etag);
  } catch {
    return { error: "Could not save your changes." };
  }
  revalidatePath("/", "layout");
  return { revision: version(d) };
}
