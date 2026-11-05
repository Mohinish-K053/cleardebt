import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Read the Clear DebtWay Terms of Service provided for the website.",
};

export default function TermsOfServicePage() {
  return (
    <main className="legal-page">
      <div className="legal-page-inner">
        <Link className="legal-back-link" href="/">
          <span aria-hidden="true">←</span> Back to Clear DebtWay
        </Link>

        <header className="legal-page-header">
          <p className="eyebrow">Please read carefully</p>
          <h1>Terms of Service</h1>
          <p>
            These terms are based on the document supplied for Clear DebtWay.
            Review them before using the website or any service described on
            it.
          </p>
        </header>

        <div className="legal-content">
          <section>
            <h2>Overview</h2>
            <p>
              This website is operated by Sarg softech. Throughout the site,
              the terms “we”, “us” and “our” refer to Sarg softech. Sarg softech
              offers this website, including all information, tools and
              services available from this site to you, the user, conditioned
              upon your acceptance of all terms, conditions, policies and
              notices stated here.
            </p>
            <p>
              By visiting our site and/or purchasing something from us, you
              engage in our “Service” and agree to be bound by the following
              terms and conditions (“Terms of Service”, “Terms”), including
              those additional terms and conditions and policies referenced
              herein and/or available by hyperlink. These Terms of Service
              apply to all users of the site, including without limitation
              users who are browsers, vendors, customers, merchants and/or
              contributors of content.
            </p>
            <p>
              Please read these Terms of Service carefully before accessing or
              using our website. By accessing or using any part of the site,
              you agree to be bound by these Terms of Service. If you do not
              agree to all the terms and conditions of this agreement, then
              you may not access the website or use any services. If these
              Terms of Service are considered an offer, acceptance is
              expressly limited to these Terms of Service.
            </p>
            <p>
              Any new features or tools which are added to the current store
              shall also be subject to the Terms of Service. You can review
              the most current version of the Terms of Service at any time on
              this page. We reserve the right to update, change or replace any
              part of these Terms of Service by posting updates and/or changes
              to our website. It is your responsibility to check this page
              periodically for changes. Your continued use of or access to the
              website following the posting of any changes constitutes
              acceptance of those changes.
            </p>
          </section>

          <section>
            <h2>Section 1 — Online store terms</h2>
            <p>
              By agreeing to these Terms of Service, you represent that you
              are at least the age of majority in your state or province of
              residence, or that you are the age of majority in your state or
              province of residence and you have given us your consent to
              allow any of your minor dependents to use this site.
            </p>
            <p>
              You may not use our products for any illegal or unauthorized
              purpose nor may you, in the use of the Service, violate any laws
              in your jurisdiction (including but not limited to copyright
              laws).
            </p>
            <p>
              You must not transmit any worms or viruses or any code of a
              destructive nature.
            </p>
            <p>
              A breach or violation of any of the Terms will result in an
              immediate termination of your Services.
            </p>
          </section>

          <section>
            <h2>Section 2 — General conditions</h2>
            <p>
              We reserve the right to refuse service to anyone for any reason
              at any time.
            </p>
            <p>
              You understand that your content (not including credit card
              information) may be transferred unencrypted and involve (a)
              transmissions over various networks; and (b) changes to conform
              and adapt to technical requirements of connecting networks or
              devices. Credit card information is always encrypted during
              transfer over networks.
            </p>
            <p>
              You agree not to reproduce, duplicate, copy, sell, resell or
              exploit any portion of the Service, use of the Service, or
              access to the Service or any contact on the website through
              which the service is provided, without express written permission
              by us.
            </p>
            <p>
              The headings used in this agreement are included for convenience
              only and will not limit or otherwise affect these Terms.
            </p>
          </section>

          <section>
            <h2>Section 20 — Contact information</h2>
            <p>
              Questions about the Terms of Service should be sent to{" "}
              <a href="mailto:info@clearurdebt.com">
                info@clearurdebt.com
              </a>
              .
            </p>
          </section>

          <aside className="legal-review-note">
            <strong>Review required before publishing</strong>
            <p>
              The supplied PDF includes Sections 1, 2 and 20, but does not
              include the intervening sections. They have not been invented
              for this page. Obtain and review the complete, current terms
              before treating this page as the final legal document.
            </p>
            <p>
              The source names “Sarg softech” as the operator. Confirm the
              correct legal entity and contact details for the new website.
            </p>
          </aside>
        </div>

        <div className="legal-page-bottom">
          <Link href="/privacy-policy">Read the Privacy Policy →</Link>
          <Link href="/">Return to homepage</Link>
        </div>
      </div>
    </main>
  );
}
