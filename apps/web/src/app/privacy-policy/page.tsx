import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Read the Clear DebtWay privacy statement covering personal information, consent, payments, third-party services, security and cookies.",
};

export default function PrivacyPolicyPage() {
  return (
    <main className="legal-page">
      <div className="legal-page-inner">
        <Link className="legal-back-link" href="/">
          <span aria-hidden="true">←</span> Back to Clear DebtWay
        </Link>

        <header className="legal-page-header">
          <p className="eyebrow">Your information matters</p>
          <h1>Privacy Policy</h1>
          <p>
            This privacy statement is based on the policy supplied for Clear
            Debtway. Please review it to understand how information is
            described as being collected, used and disclosed.
          </p>
        </header>

        <div className="legal-content">
          <section>
            <h2>Section 1 — What do we do with your information?</h2>
            <p>
              When you purchase something from our store, as part of the buying
              and selling process, we collect the personal information you give
              us such as your name, address and email address.
            </p>
            <p>
              When you browse our store, we also automatically receive your
              computer’s internet protocol (IP) address in order to provide us
              with information that helps us learn about your browser and
              operating system.
            </p>
            <p>
              <strong>Email marketing (if applicable):</strong> With your
              permission, we may send you emails about our store, new products
              and other updates.
            </p>
          </section>

          <section>
            <h2>Section 2 — Consent</h2>
            <h3>How do you get my consent?</h3>
            <p>
              When you provide us with personal information to complete a
              transaction, verify your credit card, place an order, arrange for
              a delivery or return a purchase, we imply that you consent to our
              collecting it and using it for that specific reason only.
            </p>
            <p>
              If we ask for your personal information for a secondary reason,
              like marketing, we will either ask you directly for your
              expressed consent, or provide you with an opportunity to say no.
            </p>
            <h3>How do I withdraw my consent?</h3>
            <p>
              If after you opt in, you change your mind, you may withdraw your
              consent for us to contact you, for the continued collection, use
              or disclosure of your information, at any time, by contacting us
              at{" "}
              <a href="mailto:info@clearurdebt.com">info@clearurdebt.com</a>.
            </p>
          </section>

          <section>
            <h2>Section 3 — Disclosure</h2>
            <p>
              We may disclose your personal information if we are required by
              law to do so or if you violate our Terms of Service.
            </p>
          </section>

          <section>
            <h2>Section 4 — Payment</h2>
            <p>
              The supplied policy states that Razorpay is used for processing
              payments and that card data is not stored on the company’s
              servers. It describes payment data as encrypted through the
              Payment Card Industry Data Security Standard (PCI-DSS) when
              processing payment.
            </p>
            <p>
              It also states that purchase transaction data is used only as
              long as necessary to complete the transaction and is not saved
              after completion.
            </p>
            <p>
              The policy describes PCI-DSS requirements as helping ensure the
              secure handling of credit card information by the store and its
              service providers.
            </p>
            <p>
              For more information, the supplied policy refers readers to{" "}
              <a
                href="https://razorpay.com"
                target="_blank"
                rel="noreferrer"
              >
                Razorpay
              </a>
              .
            </p>
          </section>

          <section>
            <h2>Section 5 — Third-party services</h2>
            <p>
              In general, the third-party providers used by us will only
              collect, use and disclose your information to the extent
              necessary to allow them to perform the services they provide to
              us.
            </p>
            <p>
              However, certain third-party service providers, such as payment
              gateways and other payment transaction processors, have their
              own privacy policies in respect to the information we are
              required to provide to them for your purchase-related
              transactions.
            </p>
            <p>
              For these providers, we recommend that you read their privacy
              policies so you can understand the manner in which your personal
              information will be handled by these providers.
            </p>
            <p>
              Certain providers may be located in, or have facilities located
              in, a different jurisdiction than either you or us. If you elect
              to proceed with a transaction that involves a third-party
              service provider, your information may become subject to the laws
              of the jurisdiction or jurisdictions in which that provider or
              its facilities are located.
            </p>
            <p>
              Once you leave our store’s website or are redirected to a
              third-party website or application, you are no longer governed by
              this Privacy Policy or our website’s Terms of Service.
            </p>
            <h3>Links</h3>
            <p>
              When you click on links on our store, they may direct you away
              from our site. We are not responsible for the privacy practices
              of other sites and encourage you to read their privacy
              statements.
            </p>
          </section>

          <section>
            <h2>Section 6 — Security</h2>
            <p>
              To protect your personal information, we take reasonable
              precautions and follow industry best practices to make sure it
              is not inappropriately lost, misused, accessed, disclosed,
              altered or destroyed.
            </p>
          </section>

          <section>
            <h2>Section 7 — Cookies</h2>
            <p>
              We use cookies to maintain session of your user. It is not used
              to personally identify you on other websites.
            </p>
          </section>

          <section>
            <h2>Section 8 — Age of consent</h2>
            <p>
              By using this site, you represent that you are at least the age
              of majority in your state or province of residence, or that you
              are the age of majority in your state or province of residence
              and you have given us your consent to allow any of your minor
              dependents to use this site.
            </p>
          </section>

          <section>
            <h2>Section 9 — Changes to this Privacy Policy</h2>
            <p>
              We reserve the right to modify this privacy policy at any time,
              so please review it frequently. Changes and clarifications will
              take effect immediately upon their posting on the website. If we
              make material changes to this policy, we will notify you here
              that it has been updated, so that you are aware of what
              information we collect, how we use it, and under what
              circumstances, if any, we use and/or disclose it.
            </p>
            <p>
              If our store is acquired or merged with another company, your
              information may be transferred to the new owners so that we may
              continue to sell products to you.
            </p>
          </section>

          <section>
            <h2>Questions and contact information</h2>
            <p>
              If you would like to access, correct, amend or delete any
              personal information we have about you, register a complaint, or
              simply want more information, contact the Privacy Compliance
              Officer at{" "}
              <a href="mailto:info@clearurdebt.com">
                info@clearurdebt.com
              </a>
              .
            </p>
          </section>

          <aside className="legal-review-note">
            <strong>Before publishing</strong>
            <p>
              This page reflects the supplied policy, which refers to store
              purchases and Razorpay. Confirm that the named operator,
              contact details, data practices and payment provider accurately
              describe the current Clear DebtWay website before launch.
            </p>
          </aside>
        </div>

        <div className="legal-page-bottom">
          <Link href="/terms-of-service">Read the Terms of Service →</Link>
          <Link href="/">Return to homepage</Link>
        </div>
      </div>
    </main>
  );
}
