import { authenticated, content, messages } from "../store";
import { Login, Editor } from "../forms";
import { logout } from "../actions";
export const metadata = {
  title: "Simana Tea | Admin",
  robots: { index: false },
};
export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const c = await content();
  if (!(await authenticated()))
    return (
      <main className="login">
        <a href="/">
          <img width="94" src={c.brand.image} alt={c.brand.alt} />
        </a>
        <h1>Site admin</h1>
        <Login />
      </main>
    );
  const { edit = "home" } = await searchParams;
  const inbox = edit === "inbox" ? await messages() : [];
  const key = Object.hasOwn(c, edit) ? edit : "home";
  const label = (k: string) =>
    k === "brand"
      ? "Logo & contact details"
      : k === "home"
        ? "Tasting table & story"
        : k === "steps"
          ? "Brewing steps"
          : k === "buyers"
            ? "Wholesale audiences"
            : k.startsWith("post-")
              ? c[k].title
              : k.replaceAll("-", " ");
  return (
    <main className="admin wrap">
      <div className="row">
        <a href="/" target="_blank">
          View website ↗
        </a>
        <form action={logout}>
          <button>Sign out</button>
        </form>
      </div>
      <div className="workspace">
        <aside>
          <a className="btn" href="/admin/studio">
            Visual editor ↗
          </a>
          <a href="/admin?edit=inbox">Enquiry inbox</a>
          {Object.keys(c).map((k) => (
            <a
              key={k}
              className={edit === k ? "selected" : ""}
              href={"/admin?edit=" + k}
            >
              {label(k)}
            </a>
          ))}
        </aside>
        <section>
          {edit === "inbox" ? (
            <>
              <h1>Enquiries</h1>
              {inbox.length === 0 && <p>No enquiries yet.</p>}
              {inbox.map((m, i) => (
                <details key={i}>
                  <summary>
                    {m.Kind} · {m.Name} · {m.Received.slice(0, 10)}
                  </summary>
                  {Object.entries(m).map(
                    ([f, v]) =>
                      v && (
                        <p key={f}>
                          <b>{f}</b> {v}
                        </p>
                      ),
                  )}
                </details>
              ))}
            </>
          ) : (
            <>
              <h1>{label(key)}</h1>
              <Editor key={key} section={key} block={c[key]} />
            </>
          )}
        </section>
      </div>
    </main>
  );
}
