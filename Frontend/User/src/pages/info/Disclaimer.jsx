import React from "react";
import { Link } from "react-router-dom";
import { usePageMeta } from "../../utils/usePageMeta";
import "./InfoPages.css";

const Disclaimer = () => {
  usePageMeta(
    "Disclaimer | GearSwap",
    "Important marketplace disclaimer regarding seller-provided vehicle listings and buyer-seller transactions."
  );

  return (
    <main className="gs-info-page">
      <section className="gs-info-hero">
        <div className="gs-info-hero-inner">
          <nav className="gs-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>Disclaimer</span>
          </nav>
          <span className="gs-info-kicker">LEGAL</span>
          <h1>Marketplace Disclaimer</h1>
          <p>
            Please read this disclaimer carefully before buying or selling a
            vehicle through GearSwap.
          </p>
        </div>
      </section>

      <div className="gs-info-container">
        <article className="gs-legal-doc">
          <div className="gs-review-notice">
            <strong>Notice for Owner Review:</strong> Have this disclaimer
            reviewed by a legal professional to ensure compliance with
            applicable local regulations.
          </div>

          <section className="gs-legal-section">
            <h2>1. Online Car Marketplace</h2>
            <p>
              GearSwap is an online car buying and selling marketplace that
              connects vehicle sellers and prospective buyers. GearSwap does not
              own, inspect, certify, or sell the vehicles listed by users on the
              platform.
            </p>
          </section>

          <section className="gs-legal-section">
            <h2>2. Seller-Provided Information</h2>
            <p>
              All vehicle specifications, prices, kilometres driven, ownership
              details, descriptions, and photographs are provided by the
              respective sellers. While administrators review listings prior to
              publication, GearSwap does not guarantee the accuracy,
              completeness, mechanical condition, or legal ownership claims of
              any listing.
            </p>
          </section>

          <section className="gs-legal-section">
            <h2>3. Independent Verification & User Responsibility</h2>
            <p>
              Buyers are strongly advised to independently inspect the vehicle,
              verify original registration certificate (RC), insurance, service
              history, challan/hypothecation status, and seller identity before
              making any payment or completing a purchase.
            </p>
          </section>

          <section className="gs-legal-section">
            <h2>4. Direct Transactions</h2>
            <p>
              Buyers and sellers are solely responsible for negotiating,
              documenting, and completing vehicle sale transactions directly
              between themselves. Exercise caution and never transfer money
              without physically inspecting the car and its documents.
            </p>
          </section>
        </article>
      </div>
    </main>
  );
};

export default Disclaimer;
