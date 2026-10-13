import Link from "next/link";
import { BRAND_NAME } from "@cleardebt/shared";

const features = [
  {
    title: "Understand your options",
    description:
      "Learn about possible approaches to managing outstanding personal loans and credit card debt.",
  },
  {
    title: "A clear process",
    description:
      "Understand the steps involved, the information needed, and what to expect along the way.",
  },
  {
    title: "Guidance with care",
    description:
      "Get information to help you make informed decisions about your individual circumstances.",
  },
];

export default function Home() {
  return (
    <div className="site-shell">
      <header className="site-header">
        <Link className="brand" href="/" aria-label={`${BRAND_NAME} home`}>
          {BRAND_NAME}
        </Link>
        <a className="header-link" href="#how-we-help">
          Explore our approach
        </a>
      </header>

      <main>
        <section className="hero">
          <p className="eyebrow">Debt guidance, with clarity</p>
          <h1>A clearer path to understanding your debt options.</h1>
          <p className="hero-copy">
            Explore information about debt advisory and settlement support,
            understand the process, and learn what questions to ask before
            deciding on your next step.
          </p>
        </section>

        <section className="section" id="how-we-help">
          <p className="eyebrow">A considered approach</p>
          <h2>Start with clarity. Take the next step informed.</h2>
          <div className="feature-grid">
            {features.map((feature) => (
              <article className="feature-card" key={feature.title}>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        {BRAND_NAME} · Information and support for your debt journey
      </footer>
    </div>
  );
}
