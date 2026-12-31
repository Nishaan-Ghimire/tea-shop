"use client";
import { useActionState } from "react";
import { Block, teas } from "./content";
import { enquire, login, save } from "./actions";
import { ArrowRight } from "lucide-react";
function Submit({
  pending,
  status,
  label,
}: {
  pending: boolean;
  status: string;
  label: string;
}) {
  return (
    <div className="full">
      <button className="btn" disabled={pending}>
        {pending ? "Please wait…" : label}
        <ArrowRight size={17} />
      </button>
      <p role="status">{status}</p>
    </div>
  );
}
export function Login({ studio = false }: { studio?: boolean }) {
  const [status, action, pending] = useActionState(login, "");
  return (
    <form action={action}>
      {studio && <input type="hidden" name="studio" value="yes" />}
      <label>
        Admin password
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          required
        />
      </label>
      <Submit {...{ status, pending }} label="Sign in" />
    </form>
  );
}
export function Editor({ section, block }: { section: string; block: Block }) {
  const [status, action, pending] = useActionState(
    save.bind(null, section),
    "",
  );
  return (
    <form action={action}>
      {Object.entries(block).map(([field, v]) =>
        field === "related" ? null : /image$/i.test(field) ? (
          <div key={field}>
            {v && <img className="preview" src={v} alt="Current image" />}
            <label>
              Replace {field} (up to 10 MB)
              <input
                name={field}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/avif"
              />
            </label>
            <label>
              <input type="checkbox" name={"reset-" + field} /> Restore default
              image
            </label>
          </div>
        ) : (
          <label key={field}>
            {field.replace(/([A-Z])/g, " $1")}
            {["body", "detail", "title", "brewing"].includes(field) ? (
              <textarea
                rows={field === "title" ? 2 : 5}
                name={field}
                defaultValue={v}
              />
            ) : (
              <input name={field} defaultValue={v} />
            )}
          </label>
        ),
      )}
      <Submit {...{ status, pending }} label="Save changes" />
    </form>
  );
}
export function Enquiry({
  business,
  names,
  tea,
}: {
  business: boolean;
  names: string[];
  tea?: string;
}) {
  const [status, action, pending] = useActionState(
    enquire.bind(null, business),
    "",
  );
  if (status.startsWith("Thank")) return <h2 role="status">{status}</h2>;
  return (
    <form className="enquiry" action={action}>
      <input hidden name="website" tabIndex={-1} autoComplete="off" />
      {[
        "Name",
        "Email",
        "Phone",
        ...(business
          ? ["Business", "Business type", "Destination", "Quantity"]
          : []),
      ].map((field) => {
        const optional =
          field === "Quantity" || (!business && field === "Phone");
        return (
          <label key={field}>
            {field === "Quantity" ? "Estimated quantity" : field}
            {optional ? " (optional)" : ""}
            <input
              name={field}
              maxLength={200}
              type={
                field === "Email" ? "email" : field === "Phone" ? "tel" : "text"
              }
              required={!optional}
            />
          </label>
        );
      })}
      {business ? (
        <fieldset className="full">
          <legend>Tea varieties</legend>
          {teas.map((k, i) => (
            <label key={k}>
              <input type="checkbox" name="tea" value={k} /> {names[i]}
            </label>
          ))}
        </fieldset>
      ) : (
        <>
          <label>
            Enquiry type
            <select name="Enquiry type">
              {[
                "Product",
                "Retail purchase",
                "Wholesale",
                "Partnership",
                "Other",
              ].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label className="full">
            Tea variety (optional)
            <select name="tea" defaultValue={tea}>
              <option value="">Any variety</option>
              {teas.map((k, i) => (
                <option key={k} value={k}>
                  {names[i]}
                </option>
              ))}
            </select>
          </label>
        </>
      )}
      <label className="full">
        Message
        <textarea name="Message" required maxLength={3000} rows={5} />
      </label>
      <Submit
        {...{ status, pending }}
        label={business ? "Send Wholesale Enquiry" : "Send Enquiry"}
      />
    </form>
  );
}
