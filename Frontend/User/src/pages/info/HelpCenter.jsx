import React from "react";
import { Link } from "react-router-dom";
import {
  UserPlus,
  CarFront,
  Search,
  Heart,
  Coins,
  ShieldCheck,
  ArrowRight,
  LifeBuoy,
} from "lucide-react";
import { usePageMeta } from "../../utils/usePageMeta";
import "./InfoPages.css";

const HELP_TOPICS = [
  {
    icon: UserPlus,
    title: "Creating an Account",
    description:
      "Register for free with email & password (plus a security question for recovery) or sign in quickly with Google.",
    linkText: "Go to Register",
    to: "/register",
  },
  {
    icon: Search,
    title: "Browsing & Contacting Sellers",
    description:
      "Browse active listings for free by category, brand, price, fuel, transmission, and city, then send direct enquiries to sellers.",
    linkText: "Browse Cars",
    to: "/buy-cars",
  },
  {
    icon: CarFront,
    title: "Listing Your Car",
    description:
      "Submit your car details and photos from Sell a Car. Every new listing starts in Pending Approval for admin verification.",
    linkText: "Sell a Car",
    to: "/sell-car",
  },
  {
    icon: Heart,
    title: "Managing Favourites & Enquiries",
    description:
      "Save cars you like to My Favourites and track all sent and received buyer/seller enquiries from your User Dashboard.",
    linkText: "Open Dashboard",
    to: "/user/dashboard",
  },
  {
    icon: Coins,
    title: "Listing Credits & Packages",
    description:
      "New sellers receive 2 free lifetime listing credits. Need more? Purchase the GearSwap Seller Pack (5 credits for ₹5,000) via Razorpay.",
    linkText: "Buy Listing Credits",
    to: "/user/buy-credits",
  },
  {
    icon: ShieldCheck,
    title: "Account & Password Recovery",
    description:
      "Forgot your password? Use your registered email and security question on the Forgot Password page to reset your password securely.",
    linkText: "Reset Password",
    to: "/forgot-password",
  },
];

const HelpCenter = () => {
  usePageMeta(
    "Help Center | GearSwap",
    "Get started with GearSwap: account setup, buying cars, listing cars, listing credits, and support."
  );

  return (
    <main className="gs-info-page">
      <section className="gs-info-hero">
        <div className="gs-info-hero-inner">
          <nav className="gs-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>Help Center</span>
          </nav>
          <span className="gs-info-kicker">GEARSWAP SUPPORT</span>
          <h1>Help Center</h1>
          <p>
            Everything you need to know about buying, selling, managing listing
            credits, and keeping your GearSwap account secure.
          </p>
        </div>
      </section>

      <div className="gs-info-container">
        <div className="gs-info-grid">
          {HELP_TOPICS.map((topic) => {
            const Icon = topic.icon;
            return (
              <article className="gs-info-card" key={topic.title}>
                <div className="gs-info-icon">
                  <Icon size={21} />
                </div>
                <h2>{topic.title}</h2>
                <p>{topic.description}</p>
                <Link to={topic.to} className="gs-info-link">
                  {topic.linkText} <ArrowRight size={15} />
                </Link>
              </article>
            );
          })}
        </div>

        <div className="gs-info-cta">
          <div>
            <h2>Still need help?</h2>
            <p>
              Check our Frequently Asked Questions or send a support request to
              the GearSwap team.
            </p>
          </div>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <Link to="/faq" className="gs-info-btn">
              Read FAQs <ArrowRight size={16} />
            </Link>
            <Link to="/contact-support" className="gs-info-btn">
              <LifeBuoy size={16} />
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
};

export default HelpCenter;
