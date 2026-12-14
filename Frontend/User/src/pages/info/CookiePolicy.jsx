import React from "react";
import { Link } from "react-router-dom";
import { usePageMeta } from "../../utils/usePageMeta";
import "./InfoPages.css";

const CookiePolicy = () => {
  usePageMeta(
    "Cookie Policy | GearSwap",
    "Learn about the essential authentication and session cookies used by GearSwap."
  );

  return (
    <main className="gs-info-page">
      <section className="gs-info-hero">
        <div className="gs-info-hero-inner">
          <nav className="gs-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>Cookie Policy</span>
          </nav>
          <span className="gs-info-kicker">LEGAL</span>
          <h1>Cookie Policy</h1>
          <p>
            Information about the cookies GearSwap uses to keep your account
            authenticated and secure.
          </p>
        </div>
      </section>

      <div className="gs-info-container">
        <article className="gs-legal-doc">
          <div className="gs-review-notice">
            <strong>Notice for Owner Review:</strong> This Cookie Policy
            reflects cookies currently set by GearSwap's backend and should be
            reviewed before adding any third-party analytics or marketing tools.
          </div>

          <section className="gs-legal-section">
            <h2>1. What Are Cookies?</h2>
            <p>
              Cookies are small text files stored by your browser when you visit
              a website. They allow the server to recognize your authenticated
              session securely across page loads.
            </p>
          </section>

          <section className="gs-legal-section">
            <h2>2. Essential Authentication & Session Cookies</h2>
            <p>
              GearSwap uses strictly necessary HTTP-only cookies to authenticate
              users and administrators:
            </p>
            <ul>
              <li>
                <code>userToken</code>: Stores a signed JWT for logged-in User
                Dashboard sessions (7-day expiration).
              </li>
              <li>
                <code>adminToken</code>: Stores a signed JWT for logged-in Admin
                Panel sessions (2-day expiration).
              </li>
            </ul>
            <p>
              These cookies are HTTP-only (inaccessible to client-side
              JavaScript) and are configured with <code>Secure</code> in HTTPS
              production environments.
            </p>
          </section>

          <section className="gs-legal-section">
            <h2>3. Third-Party & Analytics Cookies</h2>
            <p>
              GearSwap does not currently install third-party advertising or
              behavioral analytics tracking cookies. When you choose to sign in
              with Google or complete a package purchase through Razorpay
              Checkout, Google Identity Services or Razorpay may set cookies
              required for authentication or payment processing.
            </p>
          </section>

          <section className="gs-legal-section">
            <h2>4. Managing Cookies</h2>
            <p>
              You can clear or block cookies through your browser settings at
              any time. Disabling essential cookies will prevent you from
              staying logged into your GearSwap account. For more details, read
              our <Link to="/privacy-policy">Privacy Policy</Link>.
            </p>
          </section>
        </article>
      </div>
    </main>
  );
};

export default CookiePolicy;
