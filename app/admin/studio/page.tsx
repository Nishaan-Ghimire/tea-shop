import { Login } from "../../forms";
import { authenticated, design, version } from "../../store";
import Studio from "./studio";
export const metadata = {
  title: "Site editor | Simana Tea",
  robots: { index: false },
};
export default async function Page() {
  if (!(await authenticated()))
    return (
      <main className="login">
        <h1>Site editor</h1>
        <Login studio />
      </main>
    );
  const initial = await design();
  return <Studio initial={initial} revision={version(initial)} />;
}
