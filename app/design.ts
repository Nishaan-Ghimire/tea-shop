import { articles, teas, teaLink, postLink, Block, Content } from "./content";
export const routes: Record<string, string> = {
  "/": "home",
  "/our-story": "story",
  "/our-teas": "collection",
  "/contact": "contact",
  "/wholesale": "wholesale",
  "/tea-journal": "journal",
};
teas.forEach((k) => (routes[teaLink(k)] = k));
articles.forEach((k) => (routes[postLink(k)] = "post-" + k));
export const labels: Block = {
  home: "Tasting table & story",
  collection: "Comparison notebook",
  origin: "Our story",
  craft: "The craft",
  region: "Ilam hills",
  steps: "Brewing steps",
  ritual: "Daily ritual",
  founder: "Founder",
  wholesale: "Wholesale",
  closing: "Closing invitation",
  mast: "Page introduction",
  values: "Values",
  products: "Tea cards",
  about: "Tea details & FAQ",
  posts: "Journal cards",
  article: "Article",
  buyers: "Business types",
  form: "Enquiry form",
  text: "Text",
  feature: "Photo & text",
  photo: "Photo",
};
export const templates: Content = {
  text: {
    title: "A note from Simana Tea",
    body: "Share a message with your visitors.",
    button: "",
    link: "/contact",
  },
  feature: {
    label: "Simana Tea",
    title: "A moment for tea",
    body: "Tell the story behind this image.",
    image: "/brew.webp",
    alt: "Tea being poured",
    button: "Explore Our Teas",
    link: "/our-teas",
  },
  photo: { image: "/garden.webp", alt: "Tea gardens" },
};
export type Section = {
  id: string;
  kind: string;
  hidden?: boolean;
  background?: string;
  flip?: boolean;
  data?: Block;
};
export type Design = { pages: Record<string, Section[]>; c: Content };
export function original(k: string): Section[] {
  const groups: Record<string, string> = {
    home: "home collection origin craft region steps ritual founder wholesale closing",
    story: "mast region values founder closing",
    collection: "mast products wholesale",
    wholesale: "mast buyers form closing",
    contact: "mast form closing",
    journal: "mast posts closing",
  };
  return (
    groups[k] ||
    (teas.includes(k) ? "mast about closing" : "mast article closing")
  )
    .split(" ")
    .map((kind) => ({ id: kind, kind }));
}
export function source(k: string, kind: string) {
  return ["mast", "about", "article"].includes(kind) ? k : kind;
}
export function validDesign(input: Design, base: Content) {
  const validBlock = (b: Block, model: Block) =>
    b &&
    Object.keys(b).length === Object.keys(model).length &&
    Object.keys(model).every((f) => {
      const v = b[f];
      if (
        typeof v !== "string" ||
        v.length > 16000 ||
        (model[f] && !v.trim() && f !== "button")
      )
        return false;
      if (/image$/i.test(f))
        return (
          !v ||
          /^\/(?:[a-z]+\.(?:webp|png)|media\/[a-f0-9-]{36}\.webp)$/.test(v)
        );
      if (f === "link") return Object.hasOwn(routes, v);
      if (["related", "facebook", "linkedin"].includes(f))
        return v === model[f];
      return true;
    });
  const { c, pages } = input;
  return (
    Object.keys(c).length === Object.keys(base).length &&
    Object.keys(base).every((id) => validBlock(c[id], base[id])) &&
    Object.keys(pages).every((k) => {
      const list = pages[k],
        required = original(k);
      return (
        Object.values(routes).includes(k) &&
        Array.isArray(list) &&
        list.length <= 40 &&
        new Set(list.map((s) => s.id)).size === list.length &&
        required.every((r) =>
          list.some((s) => s.id === r.id && r.kind === s.kind),
        ) &&
        list.every(
          (s) =>
            Object.keys(s).every((f) =>
              ["id", "kind", "hidden", "background", "flip", "data"].includes(
                f,
              ),
            ) &&
            [undefined, "", "paper", "sand", "sage", "white"].includes(
              s.background,
            ) &&
            [undefined, true, false].includes(s.flip) &&
            [undefined, true, false].includes(s.hidden) &&
            (Object.hasOwn(templates, s.kind)
              ? /^custom-[a-f0-9-]{36}$/.test(s.id) &&
                validBlock(s.data!, templates[s.kind])
              : !s.data &&
                s.id === s.kind &&
                required.some((r) => r.kind === s.kind) &&
                (!s.hidden || !["home", "mast", "form"].includes(s.kind))),
        )
      );
    })
  );
}
