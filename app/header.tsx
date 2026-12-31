"use client";
import { ArrowRight, ArrowLeft, Menu, X, Leaf } from "lucide-react";
import { useState } from "react";
import { nav, Block } from "./content";
export function Header({ brand, path }: { brand: Block; path: string }) {
  const [open, toggle] = useState(false);
  return (
    <header className="tea-header">
      <div className="wrap row">
        <a href="/">
          <img className="logo" src={brand.image} alt={brand.alt} />
        </a>
        <nav className={open ? "open" : ""}>
          {Object.entries(nav).map(([url, name]) => (
            <a
              key={url}
              aria-current={
                path === url || (url !== "/" && path.startsWith(url + "/"))
                  ? "page"
                  : undefined
              }
              href={url}
            >
              {name}
            </a>
          ))}
        </nav>
        <a className="btn" href="/our-teas">
          <Leaf size={16} strokeWidth={1.6} /> Explore Our Teas
        </a>
        <button
          className="menu"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
export function Hero({ slides }: { slides: Block[] }) {
  const [index, set] = useState(0);
  const item = slides[index];

  const illustrated = ["/ilam.webp", "/village.webp", "/moon.webp"].includes(
    item.image,
  );
  return (
    <section
      className={
        "hero panorama-hero " + (illustrated ? "illustrated" : "uploaded")
      }
      aria-label="Simana Tea highlights"
    >
      <img
        key={item.image}
        className="back"
        src={item.image}
        alt={item.alt}
        fetchPriority="high"
      />
      <div className="wrap">
        <div aria-live="polite" className="intro">
          {slides.map((slide, i) => {
            const [first, ...rest] = slide.title.split("\n");
            const Title = "h2";
            return (
              <div
                className="scene-copy"
                key={i}
                aria-hidden={i !== index}
                inert={i !== index}
              >
                <div className="eyebrow">
                  <svg
                    aria-hidden="true"
                    width="44"
                    height="24"
                    viewBox="0 0 46 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.35"
                    strokeLinejoin="round"
                  >
                    <path d="m1 21 12-14 4 4 7-10 12 16 3-4 6 8M9 12l4 1 1-3 3 1M10 21l7-10m2-2 3 1 2-4 3 5 3-2M23 21l5-7 6 7M1 21h44" />
                  </svg>
                  {slide.label}
                </div>
                <Title>
                  {first.replace("of Ilam", "of\u00a0Ilam")}
                  {rest.length > 0 && <em>{rest.join(" ")}</em>}
                </Title>
                <p>{slide.body}</p>
                <div className="buttons">
                  <a
                    className="btn bright"
                    href={
                      ["/our-teas", "/our-story", "/tea-journal/brewing"][i]
                    }
                  >
                    {slide.button}
                    <ArrowRight size={18} />
                  </a>
                  <a
                    className="btn outline"
                    href={i ? "/our-teas" : "/our-story"}
                  >
                    {i ? "Our Teas" : slide.secondary}
                  </a>
                </div>
              </div>
            );
          })}
        </div>
        <div className="row controls">
          <div className="progress">
            0{index + 1}
            <span>
              <i style={{ left: (index * 100) / 3 + "%" }} />
            </span>
            03
          </div>
          <div className="turn">
            <button
              aria-label="Previous slide"
              onClick={() => set((index + 2) % 3)}
            >
              <ArrowLeft />
            </button>
            <button
              aria-label="Next slide"
              onClick={() => set((index + 1) % 3)}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
