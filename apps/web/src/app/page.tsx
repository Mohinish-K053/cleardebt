import Image from "next/image";
import Link from "next/link";
import { BRAND_NAME } from "@cleardebt/shared";

const benefits = [
  {
    number: "01",
    title: "Understand your situation",
    description:
      "Bring your outstanding personal loans and credit card balances into focus, one step at a time.",
    tag: "Start with clarity",
  },
  {
    number: "02",
    title: "Explore your options",
    description:
      "Learn about possible approaches, what they involve, and the questions worth asking before you decide.",
    tag: "Make informed choices",
  },
  {
    number: "03",
    title: "Move forward with guidance",
    description:
      "Understand the process and the information you may need as you consider your next steps.",
    tag: "Know what comes next",
  },
];

const steps = [
  {
    number: "01",
    title: "Tell us about your debt",
    description:
      "Share a few details about your situation so the conversation can start in the right place.",
  },
  {
    number: "02",
    title: "Understand the possibilities",
    description:
      "Explore relevant information and potential approaches based on your circumstances.",
  },
  {
    number: "03",
    title: "Decide on your next step",
    description:
      "Take the time to understand the process before deciding how you would like to proceed.",
  },
];

const faqs = [
  {
    question: "What does ClearDebt help with?",
    answer:
      "ClearDebt is being designed to provide debt advisory and settlement support for people dealing with personal loans and credit card outstanding balances. The options available to you depend on your individual circumstances.",
  },
  {
    question: "Does debt settlement guarantee that my debt will be cleared?",
    answer:
      "No. Debt settlement is not guaranteed, and a lender is not obligated to accept a settlement proposal. Any possible outcome depends on your circumstances, the lender, and the terms agreed.",
  },
  {
    question: "Will exploring my options affect my credit score?",
    answer:
      "The effect depends on the actions taken and your circumstances. Missed payments, settlement arrangements, and other account changes may affect your credit history. Ask for an explanation of the potential implications before proceeding.",
  },
  {
    question: "Do I need to decide straight away?",
    answer:
      "You should have an opportunity to understand the available information, possible risks, fees, and next steps before making a decision. Take time to review anything you are asked to agree to.",
  },
];

function ArrowIcon({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={diagonal ? "arrow-icon arrow-icon-diagonal" : "arrow-icon"}
      viewBox="0 0 20 20"
      fill="none"
    >
      {diagonal ? (
        <path
          d="M5.5 14.5 14.5 5.5M6.5 5.5h8v8"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="M3.5 10h12m-5-5 5 5-5 5"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

export default function Home() {
  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <header className="site-header">
        <div className="header-inner">
          <Link
            className="brand"
            href="/"
            aria-label={`${BRAND_NAME} home`}
          >
            <Image
              className="brand-logo"
              src="/logo/CD%20logo.png"
              alt=""
              width={32}
              height={36}
            />
            <span className="brand-word">{BRAND_NAME}</span>
          </Link>

          <nav className="main-nav" aria-label="Main navigation">
            <Link href="#our-approach">Our approach</Link>
            <Link href="#how-it-works">How it works</Link>
            <Link href="#faq">FAQs</Link>
          </nav>

          <Link className="button button-small button-header" href="#get-started">
            Explore your options
            <ArrowIcon />
          </Link>
          <Link className="button button-small button-header" href="/register">Register <ArrowIcon/></Link>
        </div>
      </header>

      <main id="main-content">
        <section className="hero-section">
          <div className="hero-glow hero-glow-one" aria-hidden="true" />
          <div className="hero-glow hero-glow-two" aria-hidden="true" />

          <div className="hero-inner page-container">
            <div className="hero-copy">
              <div className="eyebrow">
                <span className="eyebrow-dot" />
                A more considered approach to debt
              </div>

              <h1>
                A clearer way
                <br />
                forward<span className="headline-period">.</span>
              </h1>

              <p className="hero-description">
                Debt can feel complicated. Understanding your options
                shouldn&apos;t. Get clear information, thoughtful guidance,
                and a better sense of what to consider next.
              </p>

              <div className="hero-actions">
                <Link className="button button-primary" href="#get-started">
                  Take the first step
                  <ArrowIcon />
                </Link>
                <Link className="text-link" href="#how-it-works">
                  See how it works
                  <span className="text-link-icon">
                    <ArrowIcon diagonal />
                  </span>
                </Link>
              </div>

              <div className="hero-note">
                <span className="note-check" aria-hidden="true">
                  <svg viewBox="0 0 20 20" fill="none">
                    <path
                      d="m5 10 3.2 3.2L15.5 6"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span>Understand first. Decide at your own pace.</span>
              </div>
            </div>

            <div className="hero-visual" aria-label="Illustration of a clear, step-by-step financial overview">
              <div className="visual-orbit visual-orbit-outer" aria-hidden="true" />
              <div className="visual-orbit visual-orbit-inner" aria-hidden="true" />

              <div className="visual-spark visual-spark-one" aria-hidden="true">✳</div>
              <div className="visual-spark visual-spark-two" aria-hidden="true">✳</div>

              <div className="overview-card">
                <div className="overview-topline">
                  <div>
                    <span className="overview-kicker">YOUR NEXT CHAPTER</span>
                    <h2>A little more clarity.</h2>
                  </div>
                  <span className="overview-symbol" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none">
                      <path
                        d="M5 17.5 10 12l3.5 3.5L20 8"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M15.5 8H20v4.5"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </div>

                <div className="overview-divider" />

                <p className="overview-label">Start by understanding</p>

                <div className="overview-item">
                  <span className="overview-item-icon loan-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none">
                      <rect
                        x="3.5"
                        y="5.5"
                        width="17"
                        height="13"
                        rx="2.5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M3.5 10h17M7 14.5h3"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                  <span className="overview-item-copy">
                    <strong>Personal loans</strong>
                    <span>Understand your outstanding balance</span>
                  </span>
                  <span className="overview-item-arrow" aria-hidden="true">
                    <ArrowIcon diagonal />
                  </span>
                </div>

                <div className="overview-item">
                  <span className="overview-item-icon card-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none">
                      <rect
                        x="3.5"
                        y="4.5"
                        width="17"
                        height="15"
                        rx="2.5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M3.5 9h17M7 14h4"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                  <span className="overview-item-copy">
                    <strong>Credit cards</strong>
                    <span>Get a clearer picture of what is due</span>
                  </span>
                  <span className="overview-item-arrow" aria-hidden="true">
                    <ArrowIcon diagonal />
                  </span>
                </div>

                <div className="overview-bottom">
                  <span className="overview-bottom-icon" aria-hidden="true">
                    <svg viewBox="0 0 20 20" fill="none">
                      <path
                        d="m5 10 3 3 7-7"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <span>One step at a time. On your terms.</span>
                </div>
              </div>

              <div className="floating-note floating-note-top">
                <span className="floating-note-icon" aria-hidden="true">✦</span>
                <span>
                  <strong>Clarity over pressure</strong>
                  <small>Make informed decisions</small>
                </span>
              </div>

              <div className="floating-note floating-note-bottom">
                <span className="floating-note-icon floating-note-icon-light" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 3.5 19 6v5.2c0 4.2-2.8 7.4-7 9.3-4.2-1.9-7-5.1-7-9.3V6l7-2.5Z"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                    <path
                      d="m9 11.8 2 2 4-4.2"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span>
                  <strong>Your circumstances matter</strong>
                  <small>Guidance starts with understanding</small>
                </span>
              </div>
            </div>
          </div>

          <div className="hero-bottom page-container">
            <span>PERSONAL LOANS</span>
            <span className="hero-bottom-divider" aria-hidden="true" />
            <span>CREDIT CARDS</span>
            <span className="hero-bottom-divider" aria-hidden="true" />
            <span>DEBT GUIDANCE</span>
          </div>
        </section>

        <section className="intro-section section-space" id="our-approach">
          <div className="page-container">
            <div className="section-heading intro-heading">
              <p className="eyebrow">A different kind of conversation</p>
              <h2>
                Less overwhelm.
                <br />
                <span>More understanding.</span>
              </h2>
            </div>

            <div className="intro-content">
              <p className="intro-lead">
                Your financial situation is personal. The information you
                receive should be thoughtful, clear, and relevant to you.
              </p>
              <p className="intro-support">
                We want to make it easier to understand the landscape, ask
                better questions, and consider your options without pressure
                or unrealistic promises.
              </p>
              <Link className="underlined-link" href="#how-it-works">
                Get to know our approach
                <ArrowIcon />
              </Link>
            </div>
          </div>
        </section>

        <section className="benefits-section section-space">
          <div className="page-container">
            <div className="section-heading section-heading-centered">
              <p className="eyebrow">Built around your needs</p>
              <h2>
                Clarity at every
                <br />
                <span>step of the journey.</span>
              </h2>
              <p className="section-description">
                No two financial situations are the same. Start with the
                information you need to make sense of yours.
              </p>
            </div>

            <div className="benefit-grid">
              {benefits.map((benefit) => (
                <article className="benefit-card" key={benefit.number}>
                  <div className="benefit-card-top">
                    <span className="benefit-number">{benefit.number}</span>
                    <span className="benefit-mark" aria-hidden="true">
                      <ArrowIcon diagonal />
                    </span>
                  </div>
                  <div className="benefit-card-body">
                    <p className="benefit-tag">{benefit.tag}</p>
                    <h3>{benefit.title}</h3>
                    <p className="benefit-description">{benefit.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="process-section section-space" id="how-it-works">
          <div className="page-container process-layout">
            <div className="process-intro">
              <p className="eyebrow eyebrow-light">A clear way forward</p>
              <h2>
                Small steps.
                <br />
                <span>A clearer picture.</span>
              </h2>
              <p>
                You don&apos;t need to have all the answers before you begin.
                Start with what you know and take it from there.
              </p>
              <Link className="button button-light" href="/register">
                Register
                <ArrowIcon />
              </Link>
            </div>

            <div className="process-list">
              {steps.map((step) => (
                <article className="process-step" key={step.number}>
                  <span className="process-step-number">{step.number}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </div>
                  <span className="process-step-mark" aria-hidden="true">
                    <ArrowIcon diagonal />
                  </span>
                </article>
              ))}
              <p className="process-disclaimer">
                The right approach depends on your circumstances. No particular
                outcome is guaranteed.
              </p>
            </div>
          </div>
        </section>

        <section className="faq-section section-space" id="faq">
          <div className="page-container faq-layout">
            <div className="faq-intro">
              <p className="eyebrow">Good questions deserve clear answers</p>
              <h2>
                Before you
                <br />
                <span>take the next step.</span>
              </h2>
              <p>
                Understanding the details can help you make decisions with
                greater confidence.
              </p>
              <Link className="underlined-link" href="#get-started">
                Explore your options
                <ArrowIcon />
              </Link>
            </div>

            <div className="faq-list">
              {faqs.map((faq) => (
                <details className="faq-item" key={faq.question}>
                  <summary>
                    <span>{faq.question}</span>
                    <span className="faq-toggle" aria-hidden="true" />
                  </summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="closing-section" id="get-started">
          <div className="closing-decoration closing-decoration-one" aria-hidden="true" />
          <div className="closing-decoration closing-decoration-two" aria-hidden="true" />
          <div className="closing-inner page-container">
            <p className="eyebrow eyebrow-light">Your next step starts here</p>
            <h2>
              You don&apos;t have to
              <br />
              figure it all out today.
            </h2>
            <p>
              Start by understanding your situation. Take your time, ask
              questions, and make decisions when you feel informed.
            </p>
            <Link className="button button-light closing-button" href="#how-it-works">
              See how the process works
              <ArrowIcon />
            </Link>
            <span className="closing-note">
              Clear information. Thoughtful guidance. No unrealistic promises.
            </span>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="page-container footer-main">
          <div className="footer-brand-column">
            <Link className="brand footer-brand" href="/" aria-label={`${BRAND_NAME} home`}>
              <Image
              className="brand-logo"
              src="/logo/CD%20logo.png"
              alt=""
              width={32}
              height={36}
            />
              <span className="brand-word">{BRAND_NAME}</span>
            </Link>
            <p>
              A clearer perspective on debt, designed to help you understand
              your options and consider your next step.
            </p>
          </div>

          <div className="footer-links-column">
            <span className="footer-heading">Explore</span>
            <Link href="#our-approach">Our approach</Link>
            <Link href="#how-it-works">How it works</Link>
            <Link href="#faq">Frequently asked questions</Link>
          </div>

          <div className="footer-links-column">
            <span className="footer-heading">A note on debt</span>
            <p>
              Debt solutions can have financial and credit implications.
              Review the risks, costs, and terms carefully before making a
              decision.
            </p>
          </div>

<div className="footer-links-column footer-support-column">
            <span className="footer-heading">Support</span>
            <a className="footer-support-email" href="mailto:support@clearurdebt.com">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="2"
                  stroke="currentColor" strokeWidth="1.8" />
                <path d="m4 7 8 6 8-6" stroke="currentColor"
                  strokeWidth="1.8" strokeLinecap="round"
                  strokeLinejoin="round" />
              </svg>
              <span>support@clearurdebt.com</span>
            </a>
            <p>
              Office No:141, B-wing, 1st floor Ganesh Vision,
              Akurdi,Pune Maharashtra.
            </p>
          </div>
        </div>

        <div className="footer-bottom page-container">
          <span>© {new Date().getFullYear()} {BRAND_NAME}. All rights reserved.</span>
          <span>Thoughtful guidance starts with clear information.</span>
        </div>
            <div className="footer-legal-links page-container">
        <span className="footer-legal-label">Legal &amp; policies</span>
        <Link href="/privacy-policy">Privacy Policy</Link>
        <Link href="/terms-of-service">Terms of Service</Link>
      </div>

      </footer>
    </div>
  );
}
