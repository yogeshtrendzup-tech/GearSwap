import React from "react";
import { Link } from "react-router-dom";
import { usePageMeta } from "../../utils/usePageMeta";
import "./InfoPages.css";

const PrivacyPolicy = () => {
  usePageMeta(
    "Privacy Policy | GearSwap",
    "Learn how GearSwap collects, uses, stores, and protects your account, listing, enquiry, and payment data."
  );

  return (
    <main className="gs-info-page">
      <section className="gs-info-hero">
        <div className="gs-info-hero-inner">
          <nav className="gs-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>Privacy Policy</span>
          </nav>
          <span className="gs-info-kicker">LEGAL</span>
          <h1>Privacy Policy</h1>
          <p>
            How GearSwap collects, uses, and protects your personal information
            across our car buying and selling marketplace.
          </p>
        </div>
      </section>

      <div className="gs-info-container">
        <article className="gs-legal-doc">
          <div className="gs-review-notice">
            <strong>Notice for Owner Review:</strong> This Privacy Policy
            reflects GearSwap's current technical implementation and should be
            reviewed by a qualified legal professional and updated with your
            registered business entity details before production launch.
          </div>

          <section className="gs-legal-section">
            <h2>1. Information Collected During Registration</h2>
            <p>
              When you register on GearSwap, we collect your full name, email
              address, optional phone number, city, encrypted password (or
              Google OAuth identifier if you sign in with Google), and a hashed
              security question answer for password recovery.
            </p>
          </section>

          <section className="gs-legal-section">
            <h2>2. Profile & Contact Information</h2>
            <p>
              You may update your profile image, phone number, city, and bio in
              your User Dashboard. Permitted seller contact details may be
              displayed on active car listings so prospective buyers can reach
              out.
            </p>
          </section>

          <section className="gs-legal-section">
            <h2>3. Car Listing Information & Uploaded Images</h2>
            <p>
              When you list a vehicle, we store vehicle details (brand, model,
              year, price, kilometres driven, fuel type, transmission,
              ownership, registration location, city, and description) along
              with uploaded vehicle photos hosted via Cloudinary.
            </p>
          </section>

          <section className="gs-legal-section">
            <h2>4. Enquiries & Support Requests</h2>
            <p>
              Messages sent through car enquiries, the Contact Us form, or the
              Contact Support form are stored in our database so participants
              and administrators can respond and resolve requests.
            </p>
          </section>

          <section className="gs-legal-section">
            <h2>5. Payment Information & Gateway Processing</h2>
            <p>
              Listing package purchases are processed via Razorpay. GearSwap
              stores order IDs, payment IDs, package details, and verification
              status in MongoDB. Card, UPI, or banking credentials are entered
              directly in Razorpay's checkout interface and are not stored by
              GearSwap.
            </p>
          </section>

          <section className="gs-legal-section">
            <h2>6. Cookies & Authentication Sessions</h2>
            <p>
              GearSwap uses HTTP-only JWT authentication cookies (`userToken`
              and `adminToken`) to maintain secure login sessions. See our{" "}
              <Link to="/cookie-policy">Cookie Policy</Link> for more details.
            </p>
          </section>

          <section className="gs-legal-section">
            <h2>7. How Information Is Used & Shared</h2>
            <ul>
              <li>To operate marketplace listings, favourites, and enquiries.</li>
              <li>To verify listing package payments and manage listing credits.</li>
              <li>
                With infrastructure service providers strictly required to run
                the platform (MongoDB Atlas for database storage, Cloudinary for
                image hosting, Google Identity Services for OAuth, and Razorpay
                for payment processing).
              </li>
            </ul>
          </section>

          <section className="gs-legal-section">
            <h2>8. Data Security & User Rights</h2>
            <p>
              Passwords and security answers are hashed using bcrypt, and
              authentication tokens are stored in HTTP-only cookies. You can
              update your profile details or delete your own car listings from
              your dashboard. For account or privacy-related requests, please
              reach out via <Link to="/contact-support">Contact Support</Link>{" "}
              or email <strong>support@gearswap.com</strong>.
            </p>
          </section>
        </article>
      </div>
    </main>
  );
};

export default PrivacyPolicy;
