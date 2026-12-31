"use client";
import { useEffect, useRef, useState, DragEvent } from "react";
import { createPortal } from "react-dom";
import {
  Undo2,
  Redo2,
  Smartphone,
  Monitor,
  ArrowUp,
  ArrowDown,
  GripVertical,
  Eye,
  EyeOff,
  Plus,
  X,
  ChevronLeft,
  Trash2,
  Copy,
  Check,
  PanelsTopLeft,
} from "lucide-react";
import {
  Design,
  Section,
  labels,
  templates,
  routes,
  source,
  original,
} from "../../design";
import { nav, Block } from "../../content";
import Site from "../../site";
import { publish, uploadPhoto } from "../../actions";
import "./studio.css";
const modes = ["home", "mast", "form"];
export default function Studio({
  initial,
  revision,
}: {
  initial: Design;
  revision: string;
}) {
  const [ready, showFrame] = useState(false);
  useEffect(() => showFrame(true), []);
  const [saved, setSaved] = useState(initial),
    [rev, setRev] = useState(revision);
  const [d, set] = useState(initial),
    [past, back] = useState<Design[]>([]),
    [future, forward] = useState<Design[]>([]);
  const [path, go] = useState("/"),
    [picked, select] = useState(""),
    [mobile, phone] = useState(false);
  const [adding, add] = useState(false),
    [target, over] = useState(""),
    [canvas, mount] = useState<HTMLElement | null>(null);
  const [busy, wait] = useState(false),
    [message, notify] = useState(""),
    [preview, view] = useState(false);
  const drag = useRef(""),
    panel = useRef<HTMLDivElement>(null);
  const dirty = d !== saved,
    k = routes[path],
    list = d.pages[k] || original(k),
    active = list.find((s) => s.id === picked);
  const key = active ? source(k, active.kind) : "",
    block = active?.data || d.c[key];
  const name = (s: Section) => s.data?.title || labels[s.kind];
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  function change(next: Design) {
    back([...past.slice(-59), d]);
    forward([]);
    set(next);
    notify("");
  }
  function layout(rows: Section[]) {
    change({ ...d, pages: { ...d.pages, [k]: rows } });
  }
  function patch(s: Section, fields: Partial<Section>) {
    layout(list.map((row) => (row.id === s.id ? { ...s, ...fields } : row)));
  }
  function edit(field: string, v: string) {
    if (!active) return;
    const next = { ...block, [field]: v };
    if (active.data) patch(active, { data: next });
    else change({ ...d, c: { ...d.c, [key]: next } });
  }
  function focus(id: string, scroll = true) {
    select(id);
    add(false);
    panel.current?.scrollTo(0, 0);
    if (scroll)
      requestAnimationFrame(() =>
        canvas
          ?.querySelector('[data-section="' + id + '"]')
          ?.scrollIntoView({ block: "center" }),
      );
  }
  function move(id: string, index: number) {
    const i = list.findIndex((s) => s.id === id);
    if (i < 0 || index < 0 || index >= list.length || index === i) return;
    const rows = list.slice();
    rows.splice(index, 0, ...rows.splice(i, 1));
    layout(rows);
    if (active) focus(id);
    else
      requestAnimationFrame(() =>
        canvas
          ?.querySelector('[data-section="' + id + '"]')
          ?.scrollIntoView({ block: "center" }),
      );
  }
  function insert(kind: string, at: number, copy?: Section) {
    if (list.length >= 40) {
      notify("This page already has 40 sections.");
      return;
    }
    const item = {
      kind,
      data: { ...templates[kind] },
      ...copy,
      id: "custom-" + crypto.randomUUID(),
    };
    const rows = list.slice();
    rows.splice(at, 0, item);
    layout(rows);
    focus(item.id);
  }
  function handlers(s: Section, i: number) {
    return {
      draggable: true,
      onDragStart: (e: DragEvent) => {
        drag.current = s.id;
        e.dataTransfer.setData("text/plain", s.id);
        e.dataTransfer.effectAllowed = "move";
      },
      onDragOver: (e: DragEvent) => {
        if (drag.current) {
          e.preventDefault();
          over(s.id);
        }
      },
      onDrop: (e: DragEvent) => {
        e.preventDefault();
        const from = drag.current;
        drag.current = "";
        over("");
        if (from.startsWith("new:")) insert(from.slice(4), i);
        else move(from, i);
      },
      onDragEnd: () => {
        drag.current = "";
        over("");
      },
    };
  }
  async function commit() {
    wait(true);
    try {
      const result = await publish(d, rev);
      if (result.revision) {
        setRev(result.revision);
        setSaved(d);
        notify("Published");
      } else notify(result.error || "Unable to save.");
    } catch {
      notify("Could not publish. Check your connection or sign in again.");
    } finally {
      wait(false);
    }
  }
  async function upload(f: File, field: string) {
    if (f.size > 10000000) {
      notify("Choose a photo under 10 MB.");
      return;
    }
    wait(true);
    try {
      const data = new FormData();
      data.set("image", f);
      const url = await uploadPhoto(data);
      if (url.startsWith("/")) edit(field, url);
      else notify(url);
    } catch {
      notify("Unable to upload. Try a smaller file.");
    } finally {
      wait(false);
    }
  }
  const title = (url: string) =>
    nav[url as keyof typeof nav] ||
    (routes[url].startsWith("post-")
      ? d.c[routes[url]].title
      : d.c[routes[url]].label);
  return (
    <div className={"studio " + (preview ? "wide" : "")} inert={busy}>
      <div className="toolbar">
        <a href="/admin" title="Back to admin">
          <ChevronLeft /> Admin
        </a>
        <strong>
          <PanelsTopLeft /> Site editor
        </strong>
        <select
          aria-label="Page"
          value={path}
          onChange={(e) => {
            go(e.target.value);
            select("");
            add(false);
            canvas?.ownerDocument.defaultView?.scrollTo(0, 0);
          }}
        >
          {Object.keys(routes).map((url) => (
            <option key={url} value={url}>
              {title(url)}
            </option>
          ))}
        </select>
        <div className="devices">
          {[Monitor, Smartphone].map((Icon, i) => (
            <button
              key={i}
              title={i ? "Mobile" : "Desktop"}
              aria-pressed={mobile === !!i}
              onClick={() => phone(!!i)}
            >
              <Icon />
            </button>
          ))}
        </div>
        <button
          title="Undo"
          disabled={!past.length}
          onClick={() => {
            set(past.at(-1)!);
            back(past.slice(0, -1));
            forward([d, ...future]);
            notify("");
          }}
        >
          <Undo2 />
        </button>
        <button
          title="Redo"
          disabled={!future.length}
          onClick={() => {
            set(future[0]);
            forward(future.slice(1));
            back([...past, d]);
            notify("");
          }}
        >
          <Redo2 />
        </button>
        <button onClick={() => view(!preview)}>
          <Eye />
          {preview ? "Edit" : "Preview"}
        </button>
        <button className="primary" disabled={!dirty} onClick={commit}>
          <Check /> Publish
        </button>
      </div>
      {message || busy ? (
        <div className="notice" role="status" onClick={() => notify("")}>
          {busy ? "Saving…" : message}
        </div>
      ) : null}
      <div className="workbench">
        {!preview && (
          <div className="tools" ref={panel}>
            <div className="bar">
              <strong>Sections</strong>
              <button
                className="add"
                onClick={() => {
                  panel.current?.scrollTo(0, 0);
                  add(!adding);
                  select("");
                }}
              >
                {adding ? <X /> : <Plus />} Add
              </button>
            </div>
            {adding && (
              <div className="palette">
                <small>Click to append or drag onto a section</small>
                {Object.keys(templates).map((kind) => (
                  <button
                    key={kind}
                    draggable
                    onDragStart={(e) => {
                      drag.current = "new:" + kind;
                      e.dataTransfer.setData("text/plain", drag.current);
                    }}
                    onDragEnd={() => {
                      drag.current = "";
                      over("");
                    }}
                    onClick={() => insert(kind, list.length)}
                  >
                    <GripVertical />
                    {labels[kind]}
                    <Plus />
                  </button>
                ))}
              </div>
            )}
            {!active && (
              <>
                <p>Drag to reorder or select a section to edit.</p>
                <div className="rows">
                  {list.map((s, i) => (
                    <div
                      key={s.id}
                      {...handlers(s, i)}
                      className={
                        "layer " +
                        (target === s.id ? "drop " : "") +
                        (s.hidden ? "muted" : "")
                      }
                    >
                      <GripVertical />
                      <button onClick={() => focus(s.id)}>{name(s)}</button>
                      <button
                        title="Move up"
                        disabled={!i}
                        onClick={() => move(s.id, i - 1)}
                      >
                        <ArrowUp />
                      </button>
                      <button
                        title="Move down"
                        disabled={i === list.length - 1}
                        onClick={() => move(s.id, i + 1)}
                      >
                        <ArrowDown />
                      </button>
                      {!modes.includes(s.kind) && (
                        <button
                          title={s.hidden ? "Show section" : "Hide section"}
                          onClick={() => patch(s, { hidden: !s.hidden })}
                        >
                          {s.hidden ? <EyeOff /> : <Eye />}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <button
                  className="reset"
                  onClick={() => {
                    if (
                      confirm(
                        "Reset this page’s order and remove added sections? You can undo this before publishing.",
                      )
                    )
                      layout(original(k));
                  }}
                >
                  Reset page layout
                </button>
              </>
            )}
            {active && (
              <div className="inspect" key={active.id}>
                <button onClick={() => select("")}>
                  <ChevronLeft /> All sections
                </button>
                <h3>{labels[active.kind]}</h3>
                <div className="bar">
                  <button
                    title="Move up"
                    disabled={list[0] === active}
                    onClick={() => move(active.id, list.indexOf(active) - 1)}
                  >
                    <ArrowUp />
                  </button>
                  <button
                    title="Move down"
                    disabled={list.at(-1) === active}
                    onClick={() => move(active.id, list.indexOf(active) + 1)}
                  >
                    <ArrowDown />
                  </button>
                  {!modes.includes(active.kind) && (
                    <button
                      onClick={() => patch(active, { hidden: !active.hidden })}
                    >
                      {active.hidden ? (
                        <>
                          <Eye /> Show
                        </>
                      ) : (
                        <>
                          <EyeOff /> Hide
                        </>
                      )}
                    </button>
                  )}
                  {active.data && (
                    <>
                      <button
                        title="Duplicate"
                        onClick={() =>
                          insert(active.kind, list.indexOf(active) + 1, active)
                        }
                      >
                        <Copy />
                      </button>
                      <button
                        title="Remove"
                        onClick={() => {
                          layout(list.filter((s) => s !== active));
                          select("");
                        }}
                      >
                        <Trash2 />
                      </button>
                    </>
                  )}
                </div>
                {!["photo", "home"].includes(active.kind) && (
                  <label>
                    Background
                    <select
                      value={active.background || ""}
                      onChange={(e) =>
                        patch(active, { background: e.target.value })
                      }
                    >
                      {["", "paper", "sand", "sage", "white"].map((v) => (
                        <option key={v} value={v}>
                          {v || "Default"}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                {[
                  "mast",
                  "origin",
                  "craft",
                  "region",
                  "ritual",
                  "founder",
                  "wholesale",
                  "feature",
                ].includes(active.kind) && (
                  <button
                    className="add"
                    onClick={() => patch(active, { flip: !active.flip })}
                  >
                    Swap image and text
                  </button>
                )}
                {active.kind === "home" && (
                  <p>
                    Choose a tea page above to edit its name, note, bowl photo
                    and brewed cup. The three landscape images here appear
                    inside Our Story.
                  </p>
                )}
                {block && !active.data && (
                  <p>Text and photos update wherever this content is used.</p>
                )}
                {block &&
                  Object.entries(block).map(([f, v]) => {
                    if (
                      f === "related" ||
                      (active.kind === "collection" &&
                        f !== "body" &&
                        f !== "title") ||
                      (active.kind === "article" &&
                        !["heading", "detail"].includes(f))
                    )
                      return null;
                    if (/image$/i.test(f))
                      return (
                        <label key={f}>
                          {f}
                          {v && <img src={v} alt="" />}
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp,image/avif"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) upload(file, f);
                              e.target.value = "";
                            }}
                          />
                        </label>
                      );
                    return (
                      <label key={f}>
                        {f}
                        {f === "link" ? (
                          <select
                            value={v}
                            onChange={(e) => edit(f, e.target.value)}
                          >
                            {Object.keys(routes).map((url) => (
                              <option key={url} value={url}>
                                {title(url)}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <textarea
                            value={v}
                            rows={
                              v.length > 100
                                ? 5
                                : v.length > 32 || f === "title"
                                  ? 2
                                  : 1
                            }
                            onChange={(e) => edit(f, e.target.value)}
                          />
                        )}
                      </label>
                    );
                  })}
                {!block && (
                  <p>
                    This section uses the site’s existing{" "}
                    {active.kind === "form"
                      ? "enquiry form"
                      : active.kind === "products"
                        ? "tea profiles"
                        : "journal articles"}
                    .
                  </p>
                )}
              </div>
            )}
            <small>{dirty ? "Unpublished changes" : "Up to date"}</small>
          </div>
        )}
        <div className="stage">
          {ready && (
            <iframe
              title="Website preview"
              className={mobile ? "mobile" : ""}
              srcDoc={
                '<!doctype html><html lang="en"><head><meta charset="utf-8"></head><body><div id="canvas"></div></body></html>'
              }
              onLoad={({ currentTarget }) => {
                // The editor owns the preview DOM. A second Next root would
                // hydrate over the portal if it starts after the load event.
                const doc = currentTarget.contentDocument;
                const root = doc?.getElementById("canvas");
                if (!doc || !root) return;
                document.head
                  .querySelectorAll('link[rel="stylesheet"],style')
                  .forEach((sheet) => {
                    doc.head.appendChild(doc.importNode(sheet, true));
                  });
                mount(root);
              }}
            />
          )}
          {canvas &&
            createPortal(
              <div
                onClickCapture={(e) => {
                  if ((e.target as HTMLElement).closest("a"))
                    e.preventDefault();
                }}
                onSubmitCapture={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
              >
                <Site
                  key={path}
                  path={path}
                  c={d.c}
                  sections={list}
                  wrap={
                    preview
                      ? undefined
                      : (s, node) => (
                          <div
                            className={
                              "editable " +
                              (s.id === picked ? "editing " : "") +
                              (target === s.id ? "drop" : "")
                            }
                            {...handlers(s, list.indexOf(s))}
                            onClick={() => focus(s.id, false)}
                          >
                            <div inert>{node}</div>
                            <span>
                              <GripVertical size={16} />
                              {labels[s.kind]}
                            </span>
                          </div>
                        )
                  }
                />
              </div>,
              canvas,
            )}
        </div>
      </div>
    </div>
  );
}
