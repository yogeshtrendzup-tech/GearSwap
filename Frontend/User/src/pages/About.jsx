import React from "react";
import {
  CarFront,
  ShieldCheck,
  Users,
  Award,
  Target,
  Eye,
  Heart,
  CheckCircle,
  ArrowRight,
  Search,
  Handshake,
  TrendingUp,
  Clock,
  BadgeCheck,
} from "lucide-react";

import { Link } from "react-router-dom";
import "./About.css";

import { assest } from "../assets/assests";

const About = () => {
  const features = [
    {
      icon: <ShieldCheck />,
      title: "Trusted Marketplace",
      description:
        "We focus on building a reliable platform where buyers and sellers can connect with confidence.",
    },
    {
      icon: <BadgeCheck />,
      title: "Verified Listings",
      description:
        "We encourage accurate vehicle information and transparent listings to make car shopping easier.",
    },
    {
      icon: <Handshake />,
      title: "Direct Connection",
      description:
        "Connect directly with sellers and buyers without unnecessary complications.",
    },
    {
      icon: <Clock />,
      title: "Save Your Time",
      description:
        "Explore multiple cars, compare options and find your preferred vehicle in one place.",
    },
  ];

  const values = [
    {
      icon: <ShieldCheck />,
      title: "Trust",
      description:
        "Building confidence through honest information and transparent interactions.",
    },
    {
      icon: <Heart />,
      title: "Customer First",
      description:
        "Making every buying and selling experience simple and convenient.",
    },
    {
      icon: <Target />,
      title: "Transparency",
      description:
        "Providing clear information so users can make informed decisions.",
    },
    {
      icon: <TrendingUp />,
      title: "Innovation",
      description:
        "Continuously improving the car marketplace experience through technology.",
    },
  ];

  const stats = [
    { number: "1,000+", label: "Cars Listed" },
    { number: "500+", label: "Happy Customers" },
    { number: "300+", label: "Verified Sellers" },
    { number: "50+", label: "Cities Covered" },
  ];

  return (
    <div className="about-page">

      {/* HERO SECTION */}
     <section className="about-hero">
      {/* Background Video */}
      <video
        className="about-hero-video"
        src={assest.video1}
        autoPlay
        muted
        loop
        playsInline
      />

      {/* Dark Overlay for Text Readability */}
      <div className="about-hero-overlay" />

      {/* Hero Foreground Content */}
      <div className="about-hero-content">
        <span className="about-label">
          <CarFront size={17} />
          ABOUT GEARSWAP
        </span>

        <h1>
          Making Car Buying & Selling
          <span> Simple and Smarter.</span>
        </h1>

        <p>
          GearSwap is a modern car marketplace designed to connect
          buyers and sellers. We make discovering, buying and selling
          cars easier, more transparent and more convenient.
        </p>

        <div className="about-hero-buttons">
          <Link to="/buy-cars" className="about-primary-btn">
            Explore Cars <ArrowRight size={18} />
          </Link>

          <Link to="/sell-car" className="about-secondary-btn">
            Sell Your Car
          </Link>
        </div>
      </div>
    </section>

      {/* STATS */}
      <section className="about-stats">
        {stats.map((item, index) => (
          <div className="about-stat-card" key={index}>
            <h2>{item.number}</h2>
            <p>{item.label}</p>
          </div>
        ))}
      </section>

      {/* OUR STORY */}
      <section className="about-story section-container">
      <div className="story-image">
        <video
          className="story-video"
          src={assest.video2}
          autoPlay
          muted
          loop
          playsInline
        />

        <div className="story-video-overlay" />

        <div className="story-image-badge">
          <CarFront size={25} />
          <div>
            <strong>Drive Your Dreams</strong>
            <span>With GearSwap</span>
          </div>
        </div>
      </div>

      <div className="story-content">
        <span className="section-tag">OUR STORY</span>

        <h2>
          More Than Just a
          <span> Car Marketplace.</span>
        </h2>

        <p>
          Finding the right car or the right buyer should not be
          complicated. GearSwap was created with a simple idea:
          bring buyers and sellers together through one easy-to-use
          digital platform.
        </p>

        <p>
          Whether you are searching for your first car, upgrading
          your vehicle or looking to sell your current car, GearSwap
          aims to make the journey smoother.
        </p>

        <div className="story-points">
          <div>
            <CheckCircle size={19} />
            Easy car discovery
          </div>

          <div>
            <CheckCircle size={19} />
            Convenient selling process
          </div>

          <div>
            <CheckCircle size={19} />
            Transparent communication
          </div>
        </div>
      </div>
    </section>

      {/* MISSION & VISION */}
      <section className="mission-section">
        <div className="section-container mission-grid">

          <div className="mission-card">
            <div className="mission-icon">
              <Target size={28} />
            </div>

            <span>OUR MISSION</span>

            <h2>
              Simplifying Every
              <span> Car Journey.</span>
            </h2>

            <p>
              Our mission is to make buying and selling cars accessible,
              convenient and transparent by connecting people through
              technology.
            </p>
          </div>

          <div className="mission-card vision-card">
            <div className="mission-icon">
              <Eye size={28} />
            </div>

            <span>OUR VISION</span>

            <h2>
              A Smarter Future
              <span> for Mobility.</span>
            </h2>

            <p>
              We envision a trusted digital car marketplace where
              everyone can discover the right vehicle and connect
              with the right people.
            </p>
          </div>

        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="about-features section-container">
        <div className="section-heading">
          <span className="section-tag">WHY GEARSWAP</span>

          <h2>
            Why Choose <span>GearSwap?</span>
          </h2>

          <p>
            Everything you need for a better car buying and selling
            experience.
          </p>
        </div>

        <div className="features-grid">
          {features.map((item, index) => (
            <div className="about-feature-card" key={index}>
              <div className="feature-icon">
                {item.icon}
              </div>

              <h3>{item.title}</h3>

              <p>{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="about-process">
        <div className="section-container">

          <div className="section-heading">
            <span className="section-tag">SIMPLE PROCESS</span>

            <h2>
              How <span>GearSwap Works</span>
            </h2>

            <p>
              Get started in just a few simple steps.
            </p>
          </div>

          <div className="process-grid">

            <div className="process-card">
              <div className="process-number">01</div>
              <div className="process-icon">
                <Search size={27} />
              </div>

              <h3>Explore Cars</h3>

              <p>
                Browse available cars and discover vehicles that
                match your needs and budget.
              </p>
            </div>

            <div className="process-card">
              <div className="process-number">02</div>
              <div className="process-icon">
                <Users size={27} />
              </div>

              <h3>Connect</h3>

              <p>
                Connect with buyers or sellers and discuss the
                vehicle details directly.
              </p>
            </div>

            <div className="process-card">
              <div className="process-number">03</div>
              <div className="process-icon">
                <Handshake size={27} />
              </div>

              <h3>Make It Happen</h3>

              <p>
                Take the next step towards your car buying or
                selling journey.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* OUR VALUES */}
      <section className="about-values section-container">

        <div className="section-heading">
          <span className="section-tag">WHAT WE BELIEVE</span>

          <h2>
            The Values Behind <span>GearSwap</span>
          </h2>
        </div>

        <div className="values-grid">
          {values.map((item, index) => (
            <div className="value-card" key={index}>
              <div className="value-icon">
                {item.icon}
              </div>

              <h3>{item.title}</h3>

              <p>{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="about-cta">
        <div className="about-cta-content">
          <span>YOUR NEXT JOURNEY STARTS HERE</span>

          <h2>
            Ready to Make Your
            <span> Next Move?</span>
          </h2>

          <p>
            Find your dream car or connect with the right buyer
            today with GearSwap.
          </p>

          <div className="about-cta-buttons">
            <Link to="/buy-cars">
              Explore Cars <ArrowRight size={18} />
            </Link>

            <Link to="/sell-car">
              Sell Your Car
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
};

export default About;