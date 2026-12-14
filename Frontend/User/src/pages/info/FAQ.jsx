import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { Search, ChevronDown, ArrowRight } from "lucide-react";
import { usePageMeta } from "../../utils/usePageMeta";
import "./InfoPages.css";

const FAQ_CATEGORIES = [
  {
    category: "General Questions",
    items: [
      {
        q: "What is GearSwap?",
        a: "GearSwap is an online car buying and selling marketplace that connects buyers and sellers directly across India.",
      },
      {
        q: "Is registration free?",
        a: "Yes. Creating a GearSwap account is completely free, and every newly registered user receives 2 free listing credits.",
      },
      {
        q: "How does GearSwap work?",
        a: "Buyers can browse active listings and send enquiries to sellers for free. Sellers submit car details and photos for admin review; once approved, listings appear publicly.",
      },
      {
        q: "Can I browse cars without creating an account?",
        a: "Yes. Anyone can browse active car listings and view car details without logging in. You only need an account to save favourites, send enquiries, or list a car.",
      },
    ],
  },
  {
    category: "Buying Cars",
    items: [
      {
        q: "Is browsing cars free?",
        a: "Yes. Browsing active listings, filtering cars, and viewing car details on GearSwap is completely free.",
      },
      {
        q: "How can I contact a seller?",
        a: "Open any car listing on Buy Cars or Car Details and click Contact Seller or Send Direct Enquiry while logged in.",
      },
      {
        q: "Can I save cars to my favourites?",
        a: "Yes. Logged-in users can save active cars to My Favourites and manage them anytime from the User Dashboard.",
      },
      {
        q: "Does GearSwap charge buyers any fees?",
        a: "No. GearSwap does not currently charge buyers any subscription fee, transaction fee, or platform commission.",
      },
    ],
  },
  {
    category: "Selling Cars",
    items: [
      {
        q: "How can I list my car?",
        a: "Go to Sell a Car (or Sell a Car inside your User Dashboard), fill in your vehicle details, category, price, location, and photos, and submit for admin approval.",
      },
      {
        q: "How many free listings do I get?",
        a: "Every newly registered user receives 2 free listing credits, and free credits never expire.",
      },
      {
        q: "What happens when my free listing credits are exhausted?",
        a: "Once your free credits reach zero, submitting additional listings requires purchasing a seller listing credit package.",
      },
      {
        q: "How can I purchase additional listing credits?",
        a: "Visit Buy Credits (/user/buy-credits) in your User Dashboard and purchase the GearSwap Seller Pack using Razorpay Checkout.",
      },
      {
        q: "Can I purchase listing packages multiple times?",
        a: "Yes. You can purchase the GearSwap Seller Pack as many times as needed, and paid credits do not expire.",
      },
      {
        q: "What happens if my listing is rejected?",
        a: "If an admin rejects your listing, 1 listing credit is automatically refunded to your account (once per rejected listing). Deleting a listing yourself does not refund a credit.",
      },
    ],
  },
  {
    category: "Account & Security",
    items: [
      {
        q: "How can I reset my password?",
        a: "Click Forgot Password on the Login page (/forgot-password), enter your email, verify your security question answer, and set a new password.",
      },
      {
        q: "How can I update my profile?",
        a: "Log in and open My Profile (/user/profile) in your User Dashboard to update your name, phone number, city, or profile image.",
      },
      {
        q: "What should I do if I cannot log in?",
        a: "Double-check your email and password, use Forgot Password if needed, or contact support if your account is restricted.",
      },
    ],
  },
  {
    category: "Payments",
    items: [
      {
        q: "What is the price of the seller listing package?",
        a: "The GearSwap Seller Pack is priced at ₹5,000 and provides 5 additional lifetime listing credits (configurable by admins).",
      },
      {
        q: "How can I check my payment history?",
        a: "Go to Buy Credits (/user/buy-credits) in your User Dashboard to view your Payment History and Credit Usage History.",
      },
      {
        q: "What happens if a payment fails?",
        a: "If a payment fails or is cancelled, no credits are added to your account and you can safely retry the purchase.",
      },
    ],
  },
];

const FAQ = () => {
  usePageMeta(
    "Frequently Asked Questions | GearSwap",
    "Find answers about buying cars, selling cars, listing credits, Razorpay payments, and GearSwap accounts."
  );

  const [query, setQuery] = useState("");
  const [openKey, setOpenKey] = useState("General Questions-0");

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return FAQ_CATEGORIES;
    return FAQ_CATEGORIES.map((cat) => ({
      ...cat,
      items: cat.items.filter(
        (item) =>
          item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q)
      ),
    })).filter((cat) => cat.items.length > 0);
  }, [query]);

  return (
    <main className="gs-info-page">
      <section className="gs-info-hero">
        <div className="gs-info-hero-inner">
          <nav className="gs-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>FAQ</span>
          </nav>
          <span className="gs-info-kicker">ANSWERS & GUIDE</span>
          <h1>Frequently Asked Questions</h1>
          <p>
            Quick answers on buying cars, selling cars, free and paid listing
            credits, and account security on GearSwap.
          </p>
        </div>
      </section>

      <div className="gs-info-container">
        <div className="gs-faq-search">
          <Search size={18} color="#71717a" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search FAQs (e.g. credits, Razorpay, password, seller)..."
            aria-label="Search frequently asked questions"
          />
        </div>

        {filteredCategories.length === 0 ? (
          <div className="gs-info-card" style={{ marginBottom: "28px" }}>
            <h2>No matching questions found</h2>
            <p>
              Try a different keyword or reach out directly via Contact Support.
            </p>
          </div>
        ) : (
          filteredCategories.map((group) => (
            <section className="gs-faq-category" key={group.category}>
              <h2>{group.category}</h2>
              <div className="gs-faq-list">
                {group.items.map((item, idx) => {
                  const key = `${group.category}-${idx}`;
                  const isOpen = openKey === key;
                  return (
                    <div
                      className={`gs-faq-item ${isOpen ? "is-open" : ""}`}
                      key={key}
                    >
                      <button
                        type="button"
                        className="gs-faq-q"
                        aria-expanded={isOpen}
                        onClick={() => setOpenKey(isOpen ? "" : key)}
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          size={18}
                          style={{
                            transform: isOpen ? "rotate(180deg)" : "rotate(0)",
                            transition: "transform 0.2s ease",
                            flexShrink: 0,
                          }}
                        />
                      </button>
                      {isOpen && <div className="gs-faq-a">{item.a}</div>}
                    </div>
                  );
                })}
              </div>
            </section>
          ))
        )}

        <div className="gs-info-cta">
          <div>
            <h2>Can't find what you're looking for?</h2>
            <p>Submit a support request and our team will assist you.</p>
          </div>
          <Link to="/contact" className="gs-info-btn">
            Contact Support <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </main>
  );
};

export default FAQ;
