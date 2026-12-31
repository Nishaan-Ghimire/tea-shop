import { nav, teas, articles, teaLink, postLink } from "./content";
export default function sitemap() {
  return [
    ...Object.keys(nav),
    ...teas.map(teaLink),
    ...articles.map(postLink),
  ].map((path) => ({
    url: (process.env.SITE_URL || "https://simanatea.com") + path,
  }));
}
