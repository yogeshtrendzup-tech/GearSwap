import React from "react";
import {
  CarFront,
  Mail,
  Phone,
  MapPin,
  ArrowRight,
  Heart,
  ShieldCheck,
  Globe,
} from "lucide-react";

import {
  FaFacebookF,
  FaInstagram,
  FaTwitter,
  FaLinkedinIn
} from "react-icons/fa";

import "./Footer.css";

const Footer = () => {
  return (
    <footer className="footer">

      {/* Newsletter Section */}

      <div className="footer-newsletter">

        <div className="newsletter-content">
          <h2>Stay Updated with GearSwap</h2>
          <p>
            Get the latest car deals, new listings and exclusive offers
            directly in your inbox.
          </p>
        </div>

        <form
          className="newsletter-form"
          onSubmit={(e) => e.preventDefault()}
        >
          <input
            type="email"
            placeholder="Enter your email address"
            aria-label="Email address"
            required
          />

          <button type="submit">
            Subscribe <ArrowRight size={18} />
          </button>
        </form>

      </div>


      {/* Main Footer */}

      <div className="footer-main">

        {/* Brand */}

        <div className="footer-brand">

          <a href="/" className="footer-logo">
            <CarFront size={34} />
            <span>
              Gear<span>Swap</span>
            </span>
          </a>

          <p>
            Your trusted destination for buying and selling cars.
            Discover great deals, connect with genuine buyers and
            sellers, and make your car journey easier.
          </p>

         <div className="footer-socials">

  <a href="#" aria-label="Facebook">
    <FaFacebookF size={19} />
  </a>

  <a href="#" aria-label="Instagram">
    < FaInstagram size={19} />
  </a>

  <a href="#" aria-label="Twitter">
    <FaTwitter size={19} />
  </a>

  <a href="#" aria-label="LinkedIn">
    <FaLinkedinIn size={19} />
  </a>

</div>

        </div>


        {/* Quick Links */}

        <div className="footer-column">

          <h3>Quick Links</h3>

          <ul>
            <li><a href="/">Home</a></li>
            <li><a href="/buy-cars">Buy Cars</a></li>
            <li><a href="/sell-car">Sell Your Car</a></li>
            <li><a href="/about">About Us</a></li>
            <li><a href="/contact">Contact Us</a></li>
          </ul>

        </div>


        {/* Car Categories */}

        <div className="footer-column">

          <h3>Car Categories</h3>

          <ul>
            <li><a href="/buy-cars?category=suv">SUV</a></li>
            <li><a href="/buy-cars?category=sedan">Sedan</a></li>
            <li><a href="/buy-cars?category=hatchback">Hatchback</a></li>
            <li><a href="/buy-cars?category=luxury">Luxury Cars</a></li>
            <li><a href="/buy-cars?category=electric">Electric Cars</a></li>
          </ul>

        </div>


        {/* Support */}

        <div className="footer-column">

          <h3>Support</h3>

          <ul>
            <li><a href="/faq">FAQs</a></li>
            <li><a href="/privacy-policy">Privacy Policy</a></li>
            <li><a href="/terms">Terms & Conditions</a></li>
            <li><a href="/help">Help Center</a></li>
            <li><a href="/safety">Safety Tips</a></li>
          </ul>

        </div>


        {/* Contact */}

        <div className="footer-column footer-contact">

          <h3>Get in Touch</h3>

          <div className="contact-item">
            <Mail size={18} />
            <span>support@gearswap.com</span>
          </div>

          <div className="contact-item">
            <Phone size={18} />
            <span>+91 98765 43210</span>
          </div>

          <div className="contact-item">
            <MapPin size={18} />
            <span>New Delhi, India</span>
          </div>

          <div className="footer-trust">
            <ShieldCheck size={20} />
            <span>Safe & Trusted Marketplace</span>
          </div>

        </div>

      </div>


      {/* Footer Bottom */}

      <div className="footer-bottom">

        <p>
          © {new Date().getFullYear()} GearSwap. All Rights Reserved.
        </p>

        <p className="footer-made">
          Made with <Heart size={15} fill="currentColor" /> for Car Lovers
        </p>

      </div>

    </footer>
  );
};

export default Footer;