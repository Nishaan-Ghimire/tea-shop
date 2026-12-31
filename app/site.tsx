import { Fragment } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Sprout,
  Store,
  Hotel,
  Coffee,
  Truck,
  Scale,
  Timer,
} from "lucide-react";
import { Block, teas, articles, nav, teaLink, postLink } from "./content";
import { routes, original, Section } from "./design";
import type { Content } from "./content";
import { TeaSelection, Tasting, Notebook } from "./tasting";
import { Hero, Header } from "./header";
import { Enquiry } from "./forms";
function Link({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a className="btn" href={href}>
      {children}
      <ArrowRight size={17} />
    </a>
  );
}
function Heading({ b }: { b: Block }) {
  return (
    <div className="center">
      <div className="ornament">
        <Sprout size={26} strokeWidth={1.5} />
      </div>
      <h2>{b.title}</h2>
      <p>{b.body}</p>
    </div>
  );
}
function Split({
  b,
  href,
  reverse = false,
  children,
}: {
  b: Block;
  href?: string;
  reverse?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <section className={"split wrap space " + (reverse ? "reverse" : "")}>
      <img loading="lazy" src={b.image} alt={b.alt} />
      <div>
        <div className="eyebrow">{b.label}</div>
        <h2>{b.title}</h2>
        <p>{b.body}</p>
        {children}
        {href && <Link href={href}>{b.button}</Link>}
      </div>
    </section>
  );
}
function Details({ b }: { b: Block }) {
  return (
    <div className="details">
      {b.location}
      <a href={"tel:" + b.phone}>{b.phone}</a>
      {[b.email, b.secondary].map((v) => (
        <a href={"mailto:" + v} key={v}>
          {v}
        </a>
      ))}
      <a href={b.facebook}>Facebook ↗</a>
      <a href={b.linkedin}>{b.owner} · LinkedIn ↗</a>
    </div>
  );
}

export default function Site({
  path,
  c,
  sections,
  selectedTea,
  wrap,
}: {
  path: string;
  c: Content;
  sections?: Section[];
  selectedTea?: string;
  wrap?: (s: Section, child: React.ReactNode) => React.ReactNode;
}) {
  const k = routes[path],
    b = c[k];
  const tea = teas.includes(k),
    business = k === "wholesale",
    post = k.startsWith("post-");
  const enquiry = "/contact?tea=" + k;
  const grid = (keys: string[]) => (
    <div className="grid">
      {keys.map((id) => (
        <a className="card" key={id} href={teaLink(id)}>
          <img loading="lazy" src={c[id].image} alt={c[id].alt} />
          <h3>
            {c[id].label}
            <ArrowUpRight size={19} />
          </h3>
          <p>{c[id].title}</p>
        </a>
      ))}
    </div>
  );

  const nodes: Record<string, React.ReactNode> = {
    home: (
      <Tasting
        content={c}
        story={
          <Hero
            slides={[
              b,
              { ...c.origin, image: b.storyImage, alt: b.storyAlt },
              { ...c.ritual, image: b.ritualImage, alt: b.ritualAlt },
            ]}
          />
        }
      />
    ),
    collection: <Notebook content={c} />,
    origin: (
      <div className="tint">
        <Split b={c.origin} href="/our-story" />
      </div>
    ),
    craft: <Split b={c.craft} href={postLink("orthodox-tea")} reverse />,
    region: (
      <div className={k === "home" ? "tint" : ""}>
        <Split b={c.region} />
      </div>
    ),
    steps: (
      <div className="wrap steps">
        {[Scale, Timer, Coffee].map((Icon, i) => (
          <div key={i}>
            <Icon />
            <h3>{["Measure", "Brew", "Enjoy"][i]}</h3>
            <p>{Object.values(c.steps)[i]}</p>
          </div>
        ))}
      </div>
    ),
    ritual: <Split b={c.ritual} href={postLink("brewing")} />,
    founder: (
      <Split
        b={c.founder}
        href={k === "home" ? "/our-story" : undefined}
        reverse
      >
        <h3>{c.brand.owner}</h3>
      </Split>
    ),
    wholesale: (
      <div className="tint">
        <Split b={c.wholesale} href="/wholesale" />
      </div>
    ),
    mast: (
      <section className="tint">
        <div className="wrap mast">
          <div>
            <div className="eyebrow">
              {tea ? "Nepali orthodox tea" : b.label}
            </div>
            <h1>{tea ? b.label : b.title}</h1>
            {tea && <h3>{b.title}</h3>}
            <p>{b.body}</p>
            {tea ? (
              <Link href={enquiry}>{b.button}</Link>
            ) : business ? (
              <Link href="#form">{b.button}</Link>
            ) : k === "contact" ? (
              <Details b={c.brand} />
            ) : null}
          </div>
          <img src={b.image} alt={b.alt} />
        </div>
      </section>
    ),
    values: (
      <div className="tint space">
        <Heading b={c.values} />
      </div>
    ),
    products: <section className="wrap space">{grid(teas)}</section>,
    about: tea && (
      <section className="reading space">
        <h2>About {b.label}</h2>
        {["grade", "aroma", "taste", "liquor", "packs", "price", "storage"].map(
          (field) =>
            b[field] && (
              <p key={field}>
                <b className="cap">{field}</b> · {b[field]}
              </p>
            ),
        )}
        {[
          ["packImage", "packAlt"],
          ["cupImage", "cupAlt"],
        ].map(
          ([img, alt]) => b[img] && <img key={img} src={b[img]} alt={b[alt]} />,
        )}
        <p>
          {b.brewing ||
            "Ask us for the recommended amount, water temperature and steeping time for the tea you choose."}
        </p>
        <a className="inline" href={postLink("brewing")}>
          How to brew loose-leaf tea →
        </a>
        <h3>Questions about {b.label}?</h3>
        {Object.entries({
          "What type of tea is this?":
            b.label + " is part of our Nepali orthodox tea collection.",
          "What pack sizes are available?":
            b.packs || "Contact us for current pack sizes and prices.",
          "How should I store it?":
            b.storage ||
            "Use a sealed container away from moisture, sunlight and strong smells.",
          "How can I order?":
            "Send your preferred quantity and location using the enquiry form. We’ll confirm availability and ordering options.",
          "Can businesses enquire about bulk supply?":
            "Yes. Visit Wholesale to share your requirements.",
        }).map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
        <Link href={enquiry}>{b.button}</Link>
      </section>
    ),
    posts: k === "journal" && (
      <div className="wrap space posts">
        {articles.map((id) => {
          const item = c["post-" + id];
          return (
            <a key={id} href={postLink(id)}>
              <img loading="lazy" src={item.image} alt={item.alt} />
              <h3>{item.title} ↗</h3>
            </a>
          );
        })}
      </div>
    ),
    article: post && (
      <article className="space reading">
        <h2>{b.heading}</h2>
        <p>{b.detail}</p>
        <h3>Explore the teas</h3>
        {b.related.split(",").map((id) => (
          <a className="inline" key={id} href={teaLink(id)}>
            {c[id].label} ↗{" "}
          </a>
        ))}
      </article>
    ),
    buyers: business && (
      <section className="wrap steps buyers">
        {[Store, Hotel, Coffee, Truck].map((Icon, i) => (
          <div key={i}>
            <Icon />
            <h3>
              {
                ["Retailers", "Hotels", "Cafés & Restaurants", "Distributors"][
                  i
                ]
              }
            </h3>
            <p>{Object.values(c.buyers)[i]}</p>
          </div>
        ))}
      </section>
    ),
    form: (business || k === "contact") && (
      <section className="reading space" id="form">
        <h2>{business ? "Tell Us About Your Business" : "Send an Enquiry"}</h2>
        <Enquiry
          business={business}
          tea={selectedTea}
          names={teas.map((id) => c[id].label)}
        />
      </section>
    ),
    closing: (
      <section className="space center">
        <Heading b={c.closing} />
        <Link href="/our-teas">{c.closing.button}</Link>
      </section>
    ),
  };
  const Body = k === "home" ? TeaSelection : Fragment;
  return (
    <>
      {(k !== "home" ||
        (sections && sections.find((s) => !s.hidden)?.kind !== "home")) && (
        <Header brand={c.brand} path={path} />
      )}
      <main>
        <Body>
          {(sections || original(k)).map((s) => {
            if (s.hidden) return null;
            const d = s.data;
            const node = d ? (
              s.kind === "photo" ? (
                <img className="panorama" src={d.image} alt={d.alt} />
              ) : s.kind === "feature" ? (
                <Split b={d} href={d.button ? d.link : undefined} />
              ) : (
                <section className="space center">
                  <Heading b={d} />
                  {d.button && <Link href={d.link}>{d.button}</Link>}
                </section>
              )
            ) : (
              nodes[s.kind]
            );
            const element = (
              <div
                className={
                  "site-section " +
                  (s.flip ? "flipped " : "") +
                  (s.background ? "paint " + s.background : "")
                }
              >
                {node}
              </div>
            );
            return (
              <div key={s.id} data-section={s.id}>
                {wrap ? wrap(s, element) : element}
              </div>
            );
          })}
        </Body>
      </main>
      <footer>
        <div className="wrap">
          <div>
            <img src={c.brand.image} alt={c.brand.alt} />
            <p>{c.home.label}</p>
          </div>
          <div>
            <h3>Explore</h3>
            {Object.entries(nav).map(([url, label]) => (
              <a key={url} href={url}>
                {label}
              </a>
            ))}
          </div>
          <div>
            <h3>Our Teas</h3>
            {teas.map((id) => (
              <a key={id} href={teaLink(id)}>
                {c[id].label}
              </a>
            ))}
          </div>
          <div>
            <h3>Contact</h3>
            <Details b={c.brand} />
          </div>
        </div>
        <div className="wrap row copyright">
          © {new Date().getFullYear()} Simana Tea<a href="/admin">Admin</a>
        </div>
      </footer>
    </>
  );
}
