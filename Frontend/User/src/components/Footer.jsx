import React from "react";
import { Link } from "react-router-dom";
import {
  CarFront,
  Mail,
  Phone,
  MapPin,
  Heart,
  ShieldCheck,
} from "lucide-react";

import "./Footer.css";

const Footer = () => {
  return (
    <footer className="footer">
      {/* Newsletter Header */}
      <div className="footer-newsletter">
        <div className="newsletter-content">
          <h2>Stay Updated with GearSwap</h2>
          <p>
            Discover verified cars, connect directly with buyers and sellers,
            and manage your listings effortlessly.
          </p>
        </div>
      </div>

      {/* Main Footer */}
      <div className="footer-main">
        {/* Brand */}
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <CarFront size={34} />
            <span>
              Gear<span>Swap</span>
            </span>
          </Link>

          <p>
            Your trusted destination for buying and selling cars. Discover
            great deals, connect with genuine buyers and sellers, and make your
            car journey easier.
          </p>

          <div className="footer-contact-mini">
            <div className="contact-item">
              <Mail size={16} />
              <span>support@gearswap.com</span>
            </div>
            <div className="contact-item">
              <Phone size={16} />
              <span>+91 98765 43210</span>
            </div>
            <div className="contact-item">
              <MapPin size={16} />
              <span>New Delhi, India</span>
            </div>
          </div>

          <div className="footer-trust">
            <ShieldCheck size={18} />
            <span>Safe & Trusted Marketplace</span>
          </div>
        </div>

        {/* Company */}
        <div className="footer-column">
          <h3>Company</h3>
          <ul>
            <li><Link to="/about">About GearSwap</Link></li>
            <li><Link to="/buy-cars">Buy Cars</Link></li>
            <li><Link to="/sell-car">Sell Your Car</Link></li>
            <li><Link to="/contact">Contact Us</Link></li>
          </ul>
        </div>

        {/* Explore */}
        <div className="footer-column">
          <h3>Explore</h3>
          <ul>
            <li><Link to="/buy-cars">Browse All Cars</Link></li>
            <li><Link to="/buy-cars?category=suv">SUV</Link></li>
            <li><Link to="/buy-cars?category=sedan">Sedan</Link></li>
            <li><Link to="/buy-cars?category=hatchback">Hatchback</Link></li>
            <li><Link to="/buy-cars?category=luxury">Luxury Cars</Link></li>
            <li><Link to="/buy-cars?category=electric">Electric Cars</Link></li>
          </ul>
        </div>

        {/* Support */}
        <div className="footer-column">
          <h3>Support</h3>
          <ul>
            <li><Link to="/help-center">Help Center</Link></li>
            <li><Link to="/faq">Frequently Asked Questions (FAQ)</Link></li>
            <li><Link to="/contact">Contact Support</Link></li>
            <li><Link to="/how-it-works">How It Works</Link></li>
          </ul>
        </div>

        {/* Legal */}
        <div className="footer-column">
          <h3>Legal</h3>
          <ul>
            <li><Link to="/privacy-policy">Privacy Policy</Link></li>
            <li><Link to="/terms-and-conditions">Terms & Conditions</Link></li>
            <li><Link to="/cookie-policy">Cookie Policy</Link></li>
            <li><Link to="/disclaimer">Disclaimer</Link></li>
          </ul>
        </div>

        {/* Account */}
        <div className="footer-column">
          <h3>Account</h3>
          <ul>
            <li><Link to="/login">Login</Link></li>
            <li><Link to="/register">Create Account</Link></li>
            <li><Link to="/user/dashboard">My Dashboard</Link></li>
          </ul>
        </div>
      </div>

      {/* Footer Bottom */}
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} GearSwap. All Rights Reserved.</p>

        <p className="footer-made">
          Made with <Heart size={15} fill="currentColor" /> for Car Lovers
        </p>
      </div>
    </footer>
  );
};

export default Footer;
