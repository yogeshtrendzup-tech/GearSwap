import React from "react";
import { Link } from "react-router-dom";
import { usePageMeta } from "../../utils/usePageMeta";
import "./InfoPages.css";

const TermsAndConditions = () => {
  usePageMeta(
    "Terms & Conditions | GearSwap",
    "Review the terms and conditions governing buying, selling, listing credits, and payments on GearSwap."
  );

  return (
    <main className="gs-info-page">
      <section className="gs-info-hero">
        <div className="gs-info-hero-inner">
          <nav className="gs-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>Terms & Conditions</span>
          </nav>
          <span className="gs-info-kicker">LEGAL</span>
          <h1>Terms & Conditions</h1>
          <p>
            Rules and responsibilities for using the GearSwap car buying and
            selling marketplace.
          </p>
        </div>
      </section>

      <div className="gs-info-container">
        <article className="gs-legal-doc">
          <div className="gs-review-notice">
            <strong>Legal Review Required:</strong> These Terms & Conditions
            are provided as a structured template aligned with GearSwap's
            current features and must be reviewed by a qualified legal
            professional before production use.
          </div>

          <section className="gs-legal-section">
            <h2>1. Acceptance of Terms</h2>
            <p>
              By accessing or using GearSwap, you agree to comply with these
              Terms & Conditions. If you do not agree, please discontinue use of
              the platform.
            </p>
          </section>

          <section className="gs-legal-section">
            <h2>2. User Eligibility & Account Responsibilities</h2>
            <p>
              You must provide accurate registration details and keep your login
              credentials secure. You are responsible for all activity under
              your account.
            </p>
          </section>

          <section className="gs-legal-section">
            <h2>3. Buyer & Seller Responsibilities</h2>
            <ul>
              <li>
                <strong>Buyers</strong> can browse active listings and contact
                sellers without platform charges under the current business
                model. Buyers are solely responsible for inspecting vehicles and
                verifying registration, insurance, and ownership documents.
              </li>
              <li>
                <strong>Sellers</strong> must provide truthful, accurate
                descriptions, pricing, kilometres driven, and genuine photos of
                vehicles they are authorized to sell.
              </li>
            </ul>
          </section>

          <section className="gs-legal-section">
            <h2>4. Prohibited Listings & Fraudulent Activity</h2>
            <p>
              Misleading listings, stolen vehicles, manipulated odometer claims,
              spam, or abusive behaviour are strictly prohibited and may result
              in listing rejection or account suspension.
            </p>
          </section>

          <section className="gs-legal-section">
            <h2>5. Listing Credits, Packages & Payments</h2>
            <ul>
              <li>
                Every newly registered user receives 2 free listing credits
                (non-expiring).
              </li>
              <li>
                Paid seller package: 5 additional listing credits for ₹5,000
                (lifetime validity, no expiry, purchasable multiple times),
                processed via Razorpay.
              </li>
              <li>
                Submitting a listing consumes 1 credit (free credits are used
                first, then paid credits). Editing an existing listing does not
                consume additional credits.
              </li>
              <li>
                Deleting a listing does not refund credits. If an admin rejects a
                listing, 1 credit is refunded once for that rejected listing.
              </li>
              <li>
                Failed or cancelled payments do not add credits. [Owner review:
                insert applicable monetary refund/cancellation policy if offered.]
              </li>
            </ul>
          </section>

          <section className="gs-legal-section">
            <h2>6. Listing Approval, Rejection & Account Suspension</h2>
            <p>
              All new listings enter Pending Approval and are reviewed by
              administrators before appearing publicly. GearSwap reserves the
              right to reject listings or block/suspend accounts that violate
              platform rules.
            </p>
          </section>

          <section className="gs-legal-section">
            <h2>7. Marketplace Limitations & Liability</h2>
            <p>
              GearSwap is an online marketplace connecting buyers and sellers.
              GearSwap does not inspect vehicles, hold escrow, process vehicle
              sale payments, or handle RC/ownership transfers. To the extent
              permitted by law, GearSwap is not liable for disputes, losses, or
              damages arising from direct transactions between users.
            </p>
          </section>

          <section className="gs-legal-section">
            <h2>8. Changes & Contact</h2>
            <p>
              These terms may be updated from time to time. Questions may be
              submitted via <Link to="/contact-support">Contact Support</Link>.
            </p>
          </section>
        </article>
      </div>
    </main>
  );
};

export default TermsAndConditions;
