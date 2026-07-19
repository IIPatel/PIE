import Link from "next/link";
import { NewProjectForm } from "@/components/NewProjectForm";

export default function NewProjectPage() {
  return (
    <main className="shell compact-shell">
      <header className="hero compact-hero" aria-labelledby="page-title">
        <Link className="text-link" href="/">
          GroundedListings
        </Link>
        <h1 id="page-title">Start a product intake project.</h1>
        <p className="lede">
          Name the project now. The supplier intake workspace comes next, after
          this project is saved locally in your browser.
        </p>
      </header>

      <NewProjectForm />
    </main>
  );
}
