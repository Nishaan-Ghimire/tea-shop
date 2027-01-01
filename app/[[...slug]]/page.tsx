import { notFound } from "next/navigation";
import { teas } from "../content";
import { design } from "../store";
import { routes } from "../design";
import Site from "../site";
export const dynamic = "force-dynamic";
type Props = {
  params: Promise<{ slug?: string[] }>;
  searchParams: Promise<{ tea?: string }>;
};
async function route(params: Props["params"]) {
  const path = "/" + ((await params).slug || []).join("/");
  const k = routes[path];
  if (!k) notFound();
  const { c, pages } = await design();
  return { path, k, c, pages, b: c[k] };
}
export async function generateMetadata({ params }: Props) {
  const { k, b } = await route(params);
  return {
    title:
      k === "home"
        ? "Simana Tea | Premium Orthodox Tea from Ilam, Nepal"
        : (teas.includes(k) ? b.label + " from Nepal" : b.title) +
          " | Simana Tea",
    description: b.body.slice(0, 165),
    icons: { icon: "/logo.png" },
  };
}

export default async function Page({ params, searchParams }: Props) {
  const { path, k, c, pages } = await route(params);
  return (
    <Site
      path={path}
      c={c}
      sections={pages[k]}
      selectedTea={(await searchParams).tea}
    />
  );
}
