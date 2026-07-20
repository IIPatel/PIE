import Link from "next/link";

export default function Home() {
  return (
    <main className="shell">
      <header className="hero" aria-labelledby="page-title">
        <p className="eyebrow">GroundedListings</p>
        <h1 id="page-title">Product intelligence before product marketing.</h1>
        <p className="lede">
          GroundedListings helps Print-on-Demand sellers turn supplier product
          text into grounded listing intelligence before generating customer-facing
          assets.
        </p>
        <div className="actions">
          <Link className="primary-action" href="/new">
            Start Product Intake
          </Link>
        </div>
      </header>

      <section className="panel" aria-labelledby="workflow-title">
        <h2 id="workflow-title">Sprint 1 MVP workflow</h2>
        <ol className="steps">
          <li>Paste supplier product details.</li>
          <li>Analyze the product with AI.</li>
          <li>Review an evidence-backed report and practical infographic plan.</li>
        </ol>
      </section>
    </main>
  );
}
