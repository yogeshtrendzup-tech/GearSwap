import React from "react";
import { Link } from "react-router-dom";
import { Search, CarFront, ArrowRight } from "lucide-react";
import { usePageMeta } from "../../utils/usePageMeta";
import "./InfoPages.css";

const BUYER_STEPS = [
  {
    title: "Browse Available Cars",
    desc: "Explore active listings on Buy Cars using category, brand, price, fuel, transmission, and city filters — completely free.",
  },
  {
    title: "Explore Car Details & Photos",
    desc: "Inspect vehicle specifications, kilometres driven, ownership history, and seller-uploaded photos on the Car Details page.",
  },
  {
    title: "Contact the Seller",
    desc: "Send a direct enquiry to the seller from the listing card or Car Details page while signed into your GearSwap account.",
  },
  {
    title: "Discuss Details & Arrange Inspection",
    desc: "Coordinate directly with the seller to inspect the vehicle, verify RC/insurance documents, and take a test drive.",
  },
  {
    title: "Complete the Purchase Directly",
    desc: "GearSwap connects buyers and sellers directly. Payment and vehicle ownership transfer are completed directly between buyer and seller.",
  },
];

const SELLER_STEPS = [
  {
    title: "Create a GearSwap Account",
    desc: "Register for free using email & password or Google Sign-In.",
  },
  {
    title: "Use Your 2 Free Listing Credits",
    desc: "Every new account starts with 2 free listing credits that never expire.",
  },
  {
    title: "Add Car Details & Upload Photos",
    desc: "Enter accurate car details, category, pricing, location, and upload clear vehicle photos.",
  },
  {
    title: "Submit for Admin Approval",
    desc: "New listings enter Pending Approval (consuming 1 credit) and go live once approved by an admin. Rejected listings refund 1 credit once.",
  },
  {
    title: "Respond to Buyer Enquiries",
    desc: "Manage incoming buyer messages and mark your car as Sold from My Enquiries and My Listings.",
  },
  {
    title: "Purchase Additional Credits When Needed",
    desc: "Buy the GearSwap Seller Pack (5 lifetime credits for ₹5,000) anytime from Buy Credits via Razorpay.",
  },
];

const HowItWorks = () => {
  usePageMeta(
    "How It Works | GearSwap",
    "Learn how buying and selling cars works on GearSwap for buyers and sellers."
  );

  return (
    <main className="gs-info-page">
      <section className="gs-info-hero">
        <div className="gs-info-hero-inner">
          <nav className="gs-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>How It Works</span>
          </nav>
          <span className="gs-info-kicker">MARKETPLACE GUIDE</span>
          <h1>How GearSwap Works</h1>
          <p>
            GearSwap connects car buyers and sellers directly. Here is how the
            platform works from discovery to closing a deal.
          </p>
        </div>
      </section>

      <div className="gs-info-container">
        <div className="gs-info-grid-2">
          <section>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                marginBottom: "16px",
              }}
            >
              <div className="gs-info-icon" style={{ marginBottom: 0 }}>
                <Search size={20} />
              </div>
              <h2 style={{ margin: 0, fontSize: "22px", fontWeight: 800 }}>
                For Buyers
              </h2>
            </div>

            <div className="gs-steps-list">
              {BUYER_STEPS.map((s, i) => (
                <div className="gs-step-row" key={s.title}>
                  <span className="gs-step-num">{i + 1}</span>
                  <div>
                    <h3>{s.title}</h3>
                    <p>{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                marginBottom: "16px",
              }}
            >
              <div className="gs-info-icon" style={{ marginBottom: 0 }}>
                <CarFront size={20} />
              </div>
              <h2 style={{ margin: 0, fontSize: "22px", fontWeight: 800 }}>
                For Sellers
              </h2>
            </div>

            <div className="gs-steps-list">
              {SELLER_STEPS.map((s, i) => (
                <div className="gs-step-row" key={s.title}>
                  <span className="gs-step-num">{i + 1}</span>
                  <div>
                    <h3>{s.title}</h3>
                    <p>{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="gs-info-cta">
          <div>
            <h2>Ready to get started?</h2>
            <p>
              Browse verified listings or list your car with your 2 free
              credits today.
            </p>
          </div>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <Link to="/buy-cars" className="gs-info-btn">
              Browse Cars <ArrowRight size={16} />
            </Link>
            <Link to="/sell-car" className="gs-info-btn">
              Sell Your Car <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
};

export default HowItWorks;
