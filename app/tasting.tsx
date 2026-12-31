"use client";
import {
  createContext,
  useContext,
  useState,
  useRef,
  type ReactNode,
  type CSSProperties,
} from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  X,
  BookOpen,
} from "lucide-react";
import { nav, teas, teaLink, type Content } from "./content";
import "./tasting.css";

const number = (i: number) => String(i + 1).padStart(2, "0");
const Selection = createContext<{
  pair: string[];
  pick: (v: string[]) => void;
} | null>(null);
export function TeaSelection({ children }: { children: ReactNode }) {
  const [pair, pick] = useState(["green", "black"]);
  return (
    <Selection.Provider value={{ pair, pick }}>{children}</Selection.Provider>
  );
}
export function Tasting({
  content: c,
  story,
}: {
  content: Content;
  story: ReactNode;
}) {
  const { pair, pick } = useContext(Selection)!;
  const index = teas.indexOf(pair[0]);
  function setIndex(next: number) {
    const selected = teas[next];
    pick([selected, selected === pair[1] ? pair[0] : pair[1]]);
  }
  const menu = useRef<HTMLDialogElement>(null),
    book = useRef<HTMLDialogElement>(null);
  const start = useRef(0);
  const id = teas[index],
    tea = c[id];
  const label = tea.label.trim().split(/\s+/);
  const last = label.length > 1 ? label.pop() : "";
  const first = label.join(" ");
  function move(by: number) {
    setIndex((index + teas.length + by) % teas.length);
  }
  return (
    <section className={"tasting pour-" + id} aria-label="Tea tasting table">
      <img alt="" className="bough daylight" src="/sprig.webp" />
      <img alt="" className="bough near" src="/sprig.webp" />
      <img alt="" className="bough far" src="/sprig.webp" />
      <a className="maker" href="/">
        <img src={c.brand.image} alt={c.brand.alt} />
      </a>
      <button
        className="open-menu"
        aria-haspopup="dialog"
        onClick={() => menu.current?.showModal()}
      >
        Menu <span />
      </button>
      <dialog
        className="tea-menu"
        ref={menu}
        aria-label="Navigation"
        onClick={(e) => {
          if (e.target === menu.current) menu.current.close();
        }}
      >
        <button
          className="shut"
          aria-label="Close menu"
          onClick={() => menu.current?.close()}
        >
          <X />
        </button>
        <div>
          {Object.entries(nav).map(([url, name], i) => (
            <a key={url} href={url} onClick={() => menu.current?.close()}>
              <small>{number(i)}</small>
              {name}
              <ArrowUpRight />
            </a>
          ))}
        </div>
      </dialog>
      <div
        className="tabletop"
        onTouchStart={(e) => (start.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const x = e.changedTouches[0].clientX - start.current;
          if (Math.abs(x) > 50) move(x > 0 ? -1 : 1);
        }}
      >
        <div
          className="vessel"
          style={{ "--turn": index * 32 + "deg" } as CSSProperties}
        >
          <svg
            className="inscription"
            viewBox="0 0 400 400"
            role="img"
            aria-label={c.home.label}
          >
            <defs>
              <path id="inscription" d="M 14,200 A 186,186 0 0 1 386,200" />
            </defs>
            <text>
              <textPath
                href="#inscription"
                startOffset="50%"
                textAnchor="middle"
              >
                {c.home.label}
              </textPath>
            </text>
          </svg>
          <div className="saucer">
            <img
              className={tea.cupImage ? "own-brew" : "infusion"}
              src={tea.cupImage || c.home.tableImage}
              alt={tea.cupImage ? tea.cupAlt : c.home.tableAlt}
              fetchPriority="high"
            />
            <span key={id} className="ripple" />
          </div>
        </div>
        <h1
          key={tea.label}
          className={"tea-name " + (first.length > 5 ? "long" : "")}
          aria-label={tea.label}
        >
          <span>{first}</span> <i>{last}</i>
        </h1>
      </div>
      <div className="tasting-note" aria-live="polite" aria-atomic="true">
        <p>{tea.note}</p>
        <a href={teaLink(id)}>
          Explore {tea.label}
          <ArrowUpRight size={18} strokeWidth={1.6} />
        </a>
      </div>
      <div
        className="samples"
        role="group"
        aria-label="Select a tea"
        onKeyDown={(e) => {
          if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
            e.preventDefault();
            const next =
              (index + (e.key === "ArrowRight" ? 1 : -1) + teas.length) %
              teas.length;
            setIndex(next);
            e.currentTarget.querySelectorAll("button")[next].focus();
          }
        }}
      >
        <svg
          className="trail"
          viewBox="0 0 1000 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 0 Q500 200 1000 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {teas.map((key, i) => (
          <button
            key={key}
            style={
              {
                "--offset": 1 - (i - 2) ** 2 / 4,
                "--left": i * 25 + "%",
              } as CSSProperties
            }
            aria-pressed={index === i}
            onClick={() => setIndex(i)}
          >
            <span className="sample">
              <img
                src={c[key].image}
                className={c[key].image === "/" + key + ".webp" ? "loose" : ""}
                alt=""
              />
            </span>
            <span className="sample-label">{c[key].label}</span>
          </button>
        ))}
      </div>
      <div className="turn-tea">
        <button aria-label="Previous tea" onClick={() => move(-1)}>
          <ArrowLeft />
        </button>
        <span>
          {number(index)} <i /> 05
        </span>
        <button aria-label="Next tea" onClick={() => move(1)}>
          <ArrowRight />
        </button>
      </div>
      <button className="read-story" onClick={() => book.current?.showModal()}>
        <BookOpen size={19} strokeWidth={1.4} /> {c.home.secondary}
      </button>
      <button
        className="down-table"
        aria-label="Continue down the page"
        onClick={(e) => {
          const el = e.currentTarget.closest("[data-section]");
          (
            el?.nextElementSibling || el?.closest("main")?.nextElementSibling
          )?.scrollIntoView({
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
              .matches
              ? "instant"
              : "smooth",
          });
        }}
      >
        <ArrowDown size={20} />
      </button>
      <dialog ref={book} className="tea-book" aria-label="Illustrated story">
        <button
          className="shut"
          aria-label="Close story"
          onClick={() => book.current?.close()}
        >
          <X />
        </button>
        {story}
      </dialog>
    </section>
  );
}

export function Notebook({ content: c }: { content: Content }) {
  const { pair, pick } = useContext(Selection)!;
  return (
    <section className="notebook" aria-label="Compare two teas">
      <div className="wrap">
        <div className="compare-intro">
          <h2>{c.collection.title}</h2>
          <p>{c.collection.body}</p>
        </div>
        <div className="pages">
          {pair.map((key, side) => {
            const tea = c[key];
            return (
              <article className="page-leaf" key={side}>
                <div className="folio">
                  <span>{side ? "II" : "I"}</span>
                  <span>Simana Tea</span>
                </div>
                <img alt={tea.alt} src={tea.image} loading="lazy" />
                <label>
                  Choose a tea
                  <select
                    aria-label={side ? "Second tea" : "First tea"}
                    value={key}
                    onChange={(e) => {
                      const next = e.target.value;
                      pick(
                        pair.map((v, i) =>
                          i === side ? next : v === next ? key : v,
                        ),
                      );
                    }}
                  >
                    {teas.map((t) => (
                      <option key={t} value={t}>
                        {c[t].label}
                      </option>
                    ))}
                  </select>
                </label>
                <p>{tea.body}</p>
                <a href={teaLink(key)}>
                  View {tea.label} <ArrowUpRight size={16} />
                </a>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
