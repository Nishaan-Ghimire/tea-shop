import "@fontsource-variable/dm-sans";
import "@fontsource-variable/cormorant-garamond";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
import "./style.css";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      {/* Browser add-ons can annotate the body before React starts. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
