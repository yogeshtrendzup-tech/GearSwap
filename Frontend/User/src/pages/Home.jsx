import React, { useState, useRef, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import {
  Search,
  ArrowRight,
  CarFront,
  Tag,
  MapPin,
  ShieldCheck,
  Users,
  Zap,
  Headset,
  CalendarDays,
  Quote,
  Layers,
  ChevronDown,
  Check,
  ArrowUpRight, MessageCircle ,Wallet ,ClipboardCheck ,Star , Car
} from "lucide-react";
import "./Home.css";
import carPhoto2 from "../assets/carPhoto2.jpg";
import { assest } from "../assets/assests";
import { TESTIMONIALS } from "../data/testimonials";
import api from "../utils/api";
// import {motion} from "motion/react"

/* Custom Dropdown Component to replace native <select> */
const CustomSelect = ({ icon: Icon, placeholder, value, options, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div
      className={`search-field custom-select-wrapper ${isOpen ? "open" : ""}`}
      ref={dropdownRef}
      onClick={() => setIsOpen((prev) => !prev)}
    >
      <Icon size={19} className="field-leading-icon" />

      <div className="custom-select-trigger">
        <span className={selectedOption ? "selected-text" : "placeholder-text"}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          size={16}
          className={`select-chevron ${isOpen ? "rotate" : ""}`}
        />
      </div>

      {isOpen && (
        <ul
          className="custom-select-menu"
          onClick={(e) => e.stopPropagation()}
        >
          <li
            className={`custom-select-option ${value === "" ? "active" : ""}`}
            onClick={() => {
              onChange("");
              setIsOpen(false);
            }}
          >
            <span>{placeholder}</span>
          </li>

          {options.map((option) => (
            <li
              key={option.value}
              className={`custom-select-option ${
                value === option.value ? "active" : ""
              }`}
              onClick={() => {
                onChange(option.value);
                setIsOpen(false);
              }}
            >
              <span>{option.label}</span>
              {value === option.value && <Check size={15} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const TestimonialCard = ({ item, index }) => {
  const cardRef = useRef(null);
  const [isVisible, setIsVisible] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || false;
  });

  useEffect(() => {
    if (isVisible) return;
    const node = cardRef.current;
    if (!node || !("IntersectionObserver" in window)) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isVisible]);

  const directionClass = index % 2 === 0 ? "slide-from-left" : "slide-from-right";

  return (
    <article
      ref={cardRef}
      className={`story-card ${directionClass} ${isVisible ? "is-visible" : ""}`}
    >
      <div className="story-media">
        <img
          src={item.image}
          alt={`${item.name} with ${item.car}`}
          loading="lazy"
        />
        <span className="story-car-pill">
          <CarFront size={14} />
          {item.car}
        </span>
      </div>

      <div className="story-body">
        <div className="story-top-row">
          <div
            className="story-stars"
            aria-label={`${item.rating} out of 5 stars`}
          >
            {Array.from({ length: item.rating }).map((_, idx) => (
              <Star
                key={idx}
                size={15}
                fill="#ffc900"
                color="#ffc900"
              />
            ))}
          </div>
          <Quote size={20} className="story-quote-icon" />
        </div>

        <p className="story-review">“{item.review}”</p>

        <div className="story-footer">
          <div>
            <h3>{item.name}</h3>
            <span className="story-meta">
              <MapPin size={13} />
              {item.location}
            </span>
          </div>

          <span className="story-date">
            <CalendarDays size={13} />
            {item.purchaseDate}
          </span>
        </div>
      </div>
    </article>
  );
};

const Home = () => {
  const navigate = useNavigate();
  const homeRef = useRef(null);
  const heroRef = useRef(null);
  const [activeTab, setActiveTab] = useState("buy");

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const shouldReduceMotion = useReducedMotion();

  const heroFilter = useTransform(
    scrollYProgress,
    [0, 1],
    ["blur(0px)", "blur(10px)"]
  );
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const heroContentY = useTransform(scrollYProgress, [0, 1], [0, 60]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);
  const [liveCars, setLiveCars] = useState([]);

  const [filters, setFilters] = useState({
    brand: "",
    model: "",
    price: "",
    location: "",
  });

  useEffect(() => {
    let active = true;
    api
      .get("/cars?limit=50")
      .then((res) => {
        if (active && res.data?.success) {
          setLiveCars(res.data.cars || []);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const brandOptions = useMemo(() => {
    const uniqueBrands = Array.from(
      new Set(liveCars.map((c) => c.brand?.trim()).filter(Boolean))
    ).sort();
    const list =
      uniqueBrands.length > 0
        ? uniqueBrands
        : ["Maruti Suzuki", "Hyundai", "Tata", "Honda", "Kia", "BMW"];
    return list.map((b) => ({ value: b, label: b }));
  }, [liveCars]);

  const modelOptions = useMemo(() => {
    const matchingCars = filters.brand
      ? liveCars.filter(
          (c) =>
            c.brand?.trim().toLowerCase() ===
            filters.brand.trim().toLowerCase()
        )
      : liveCars;

    const uniqueModels = Array.from(
      new Set(matchingCars.map((c) => c.model?.trim()).filter(Boolean))
    ).sort();

    return uniqueModels.map((m) => ({ value: m, label: m }));
  }, [liveCars, filters.brand]);

  const priceOptions = [
    { value: "0-500000", label: "Below ₹5 Lakh" },
    { value: "500000-1000000", label: "₹5 - 10 Lakh" },
    { value: "1000000-2000000", label: "₹10 - 20 Lakh" },
    { value: "2000000-", label: "Above ₹20 Lakh" },
  ];

  const locationOptions = useMemo(() => {
    const uniqueCities = Array.from(
      new Set(liveCars.map((c) => c.city?.trim()).filter(Boolean))
    ).sort();
    const list =
      uniqueCities.length > 0
        ? uniqueCities
        : ["Delhi", "Mumbai", "Bangalore", "Chandigarh"];
    return list.map((city) => ({ value: city, label: city }));
  }, [liveCars]);

  const categories = [
    {
    name: "SUV",
    image : `${assest.car}`,
    alt: "SUV category icon",
    count: "120+ Cars",
  }, {
    name : "SEDAN" ,
    image : `${assest.sedan}` ,
    count : "85+ Cars"
  } , {
    name : "HATCHBACK" , 
    image : `${assest.hatchBack}` ,
    count : "95+ Cars"
  } , {
    name : "LUXURY",
    image : `${assest.luxury}` ,
    count : "45+ Cars"
  }
  ]

  const handleSelectChange = (name, value) => {
    setFilters((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "brand" ? { model: "" } : {}),
    }));
  };

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (filters.brand) params.set("brand", filters.brand);
    if (filters.model) params.set("search", filters.model);
    if (filters.location) params.set("city", filters.location);

    if (filters.price) {
      const [minPrice, maxPrice] = filters.price.split("-");
      if (minPrice) params.set("minPrice", minPrice);
      if (maxPrice) params.set("maxPrice", maxPrice);
    }

    const queryString = params.toString();
    navigate(queryString ? `/buy-cars?${queryString}` : "/buy-cars");
  };

  useEffect(() => {
    const root = homeRef.current;
    if (!root) return;

    const sectionTargets = root.querySelectorAll(
      ".car-search-section, .features-section, .stories-header, .category-section .section-heading, .how-section .section-title-center, .why-content, .testimonial-section .section-title-center, .seller-cta"
    );

    const cardGroups = [
      ".features-section .feature-item",
      ".category-grid .category-card",
      ".how-grid .how-card",
      ".why-stats .stat-card",
      ".testimonial-grid .testimonial-card",
    ];

    const allTargets = [];

    sectionTargets.forEach((el) => {
      el.classList.add("gs-reveal");
      allTargets.push(el);
    });

    cardGroups.forEach((selector) => {
      root.querySelectorAll(selector).forEach((el, idx) => {
        el.classList.add("gs-reveal");
        el.style.setProperty("--reveal-delay", `${Math.min(idx * 90, 360)}ms`);
        allTargets.push(el);
      });
    });

    if (!("IntersectionObserver" in window)) {
      allTargets.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    allTargets.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <main ref={homeRef} className="home-page">
      {/* ================= HERO SECTION ================= */}
      {/* ================= HERO SECTION ================= */}
<section ref={heroRef} className="hero-section">

  <motion.div
    className="hero-bg-image"
    style={{
      backgroundImage: `url(${carPhoto2})`,
      filter: heroFilter,
      scale: heroScale,
    }}
  />

  <div className="hero-overlay" />

  <motion.div
    className="hero-container"
    style={{ y: heroContentY, opacity: heroOpacity }}
  >

    {/* Hero Content */}
    <div className="hero-content">

      <span className="hero-tag">
        PREMIUM CAR MARKETPLACE
      </span>

      <h1>
        Buy or Sell Cars.
        <br />
        <span>Drive Your Dreams.</span>
      </h1>

      <p>
        Find your dream car or sell your vehicle to
        <br className="desktop-break" />
        thousands of genuine buyers.
      </p>

    </div>

    {/* ================= ROTATING 100% BADGE ================= */}

    <div className="hero-badge">

      {/* Rotating Border */}
      <div className="badge-rotating-border"></div>

      {/* Rotating Circular Text */}
      <svg
        className="badge-circle-text"
        viewBox="0 0 200 200"
      >
        <defs>
          <path
            id="circlePath"
            d="
              M 100,100
              m -78,0
              a 78,78 0 1,1 156,0
              a 78,78 0 1,1 -156,0
            "
          />
        </defs>

        <text>
          <textPath href="#circlePath">
            TRUSTED CARS • PREMIUM DEALS • GEARSWAP •
          </textPath>
        </text>
      </svg>

      {/* Fixed Center */}
      <div className="badge-center">
        <h2>100<span>%</span></h2>
        <p>TRUSTED</p>
      </div>

    </div>

  </motion.div>
</section>

      {/* ================= CAR SEARCH ================= */}
      <section className="car-search-section">
        <div className="search-tabs">
          <button
            className={activeTab === "buy" ? "tab active" : "tab"}
            onClick={() => setActiveTab("buy")}
          >
            <CarFront size={18} />
            Buy a Car
          </button>

          <button
            className={activeTab === "sell" ? "tab active" : "tab"}
            onClick={() => setActiveTab("sell")}
          >
            <Tag size={18} />
            Sell a Car
          </button>
        </div>

        <div className="search-box">
          {activeTab === "buy" ? (
            <>
              <CustomSelect
                icon={CarFront}
                placeholder="Select Brand"
                value={filters.brand}
                options={brandOptions}
                onChange={(val) => handleSelectChange("brand", val)}
              />

              <CustomSelect
                icon={Layers}
                placeholder="Select Model"
                value={filters.model}
                options={modelOptions}
                onChange={(val) => handleSelectChange("model", val)}
              />

              <CustomSelect
                icon={Tag}
                placeholder="Price Range"
                value={filters.price}
                options={priceOptions}
                onChange={(val) => handleSelectChange("price", val)}
              />

              <CustomSelect
                icon={MapPin}
                placeholder="Location"
                value={filters.location}
                options={locationOptions}
                onChange={(val) => handleSelectChange("location", val)}
              />

              <button className="search-btn" onClick={handleSearch}>
                <Search size={18} />
                Search Cars
              </button>
            </>
          ) : (
            <div className="sell-search-content">
              <p>Ready to sell your car?</p>
              <a href="/sell-car" className="search-btn">
                <Tag size={18} />
                List Your Car
              </a>
            </div>
          )}
        </div>
      </section>

      {/* ================= FEATURES SECTION ================= */}
    <section className="features-section">
  <div className="feature-item">
    <div className="feature-icon">
      <ShieldCheck size={28} />
    </div>
    <div>
      <h4>Verified Listings</h4>
      <p>100% genuine car listings</p>
    </div>
  </div>

  <div className="feature-item">
    <div className="feature-icon">
      <Users size={28} />
    </div>
    <div>
      <h4>Trusted Sellers</h4>
      <p>Connect with verified sellers</p>
    </div>
  </div>

  <div className="feature-item feature-dark-side">
    <div className="feature-icon">
      <Zap size={28} />
    </div>
    <div>
      <h4>Quick & Easy</h4>
      <p>Buy or sell cars in minutes</p>
    </div>
  </div>

  <div className="feature-item feature-dark-side">
    <div className="feature-icon">
      <Headset size={28} />
    </div>
    <div>
      <h4>24/7 Support</h4>
      <p>We're always here to help</p>
    </div>
  </div>
</section>

{/* MOVING TEXT SECTION */}
<section className="marquee-section">
  <div className="marquee-track">
    {[1, 2].map((item) => (
      <div className="marquee-content" key={item}>
        <span>BUY YOUR DREAM CAR</span>
        <span className="marquee-dot">✦</span>
        <span>SELL YOUR CAR WITH EASE</span>
        <span className="marquee-dot">✦</span>
        <span>TRUSTED CAR MARKETPLACE</span>
        <span className="marquee-dot">✦</span>
        <span>FIND THE PERFECT DRIVE</span>
        <span className="marquee-dot">✦</span>
        <span>YOUR JOURNEY STARTS HERE</span>
        <span className="marquee-dot">✦</span>
      </div>
    ))}
  </div>
</section>

      {/* ================= REAL STORIES, REAL CONNECTIONS ================= */}
      <section className="stories-section">
        <div className="stories-container">
          <div className="stories-header">
            <span className="stories-kicker">CUSTOMER STORIES</span>
            <h2>Real Stories, Real Connections</h2>
            <p>
              Discover the experiences of customers who found their dream cars
              with GearSwap.
            </p>
          </div>

          <div className="stories-grid">
            {TESTIMONIALS.map((item, index) => (
              <TestimonialCard key={item.id} item={item} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* ================= BROWSE BY CATEGORY ================= */}

<section className="category-section">

  <div className="section-heading">
    <div>
      <span className="section-subtitle">FIND YOUR PERFECT RIDE</span>
      <h2>Browse by Category</h2>
      <p>Explore cars according to your lifestyle.</p>
    </div>

    <a href="/buy-cars" className="section-link">
      Explore All <ArrowRight size={18} />
    </a>
  </div>

  <div className="category-grid">

{categories.map((item) => (
  <a href="/buy-cars" className="category-card" key={item.name}>
    <img
      src={item.image}
      alt={`${item.name} category`}
      className="category-img"
    />
    <h3>{item.name}</h3>
    <p>{item.count}</p>
    <ArrowUpRight size={20} />
  </a>
))}
    

  </div>

</section>

    {/* ================= HOW IT WORKS ================= */}

<section className="how-section">

  <div className="section-title-center">
    <span className="section-subtitle">SIMPLE PROCESS</span>
    <h2>How GearSwap Works</h2>
    <p>Buying or selling your car has never been easier.</p>
  </div>

  <div className="how-grid">

    <div className="how-card">

      <div className="how-icon">
        <Search size={30} />
      </div>

      <span className="step-number">01</span>

      <h3>Find Your Car</h3>

      <p>
        Browse thousands of car listings and find
        the perfect vehicle for your needs.
      </p>

    </div>

    <div className="how-card">

      <div className="how-icon">
        <MessageCircle size={30} />
      </div>

      <span className="step-number">02</span>

      <h3>Connect with Seller</h3>

      <p>
        Contact verified sellers, ask questions
        and schedule a vehicle inspection.
      </p>

    </div>

    <div className="how-card">

      <div className="how-icon">
        <Wallet size={30} />
      </div>

      <span className="step-number">03</span>

      <h3>Close the Deal</h3>

      <p>
        Discuss the price, complete the necessary
        paperwork and drive your dream car.
      </p>

    </div>

  </div>

</section>

{/* ================= WHY CHOOSE US ================= */}

<section className="why-section">

  <div className="why-content">

    <span className="section-subtitle">WHY GEARSWAP</span>

    <h2>
      Your Trusted Partner for
      <span> Every Car Journey.</span>
    </h2>

    <p>
      We make buying and selling pre-owned cars
      simple, transparent and convenient.
      Find your next car with confidence.
    </p>

    <div className="why-points">

      <div>
        <ShieldCheck size={23} />
        <span>Verified Car Listings</span>
      </div>

      <div>
        <Users size={23} />
        <span>Trusted Buyers & Sellers</span>
      </div>

      <div>
        <ClipboardCheck size={23} />
        <span>Transparent Process</span>
      </div>

      <div>
        <Headset size={23} />
        <span>Dedicated Customer Support</span>
      </div>

    </div>

    <a href="/about" className="hero-primary-btn">
      Learn More <ArrowRight size={18} />
    </a>

  </div>

  <div className="why-stats">

    <div className="stat-card">
      <h3>10K+</h3>
      <p>Happy Customers</p>
    </div>

    <div className="stat-card">
      <h3>5K+</h3>
      <p>Cars Listed</p>
    </div>

    <div className="stat-card">
      <h3>98%</h3>
      <p>Customer Satisfaction</p>
    </div>

    <div className="stat-card">
      <h3>24/7</h3>
      <p>Customer Support</p>
    </div>

  </div>

</section>

{/* ================= TESTIMONIALS ================= */}

<section className="testimonial-section">

  <div className="section-title-center">

    <span className="section-subtitle">CUSTOMER STORIES</span>

    <h2>What Our Customers Say</h2>

    <p>Real experiences from people who chose GearSwap.</p>

  </div>

  <div className="testimonial-grid">

    {[
      {
        name: "Rahul Sharma",
        role: "Car Buyer",
        review: "I found my dream Hyundai Creta through GearSwap. The experience was smooth and simple.",
        rating: 5,
      },
      {
        name: "Priya Verma",
        role: "Car Seller",
        review: "Selling my old car was easier than I expected. I connected with genuine buyers.",
        rating: 5,
      },
      {
        name: "Amit Kumar",
        role: "Car Buyer",
        review: "The platform is easy to use and offers great car options. Highly recommended!",
        rating: 5,
      },
    ].map((item) => (

      <div className="testimonial-card" key={item.name}>

        <div className="testimonial-stars">
          {[...Array(item.rating)].map((_, i) => (
            <Star key={i} size={17} fill="currentColor" />
          ))}
        </div>

        <p>"{item.review}"</p>

        <div className="testimonial-user">

          <div className="user-avatar">
            {item.name.charAt(0)}
          </div>

          <div>
            <h4>{item.name}</h4>
            <span>{item.role}</span>
          </div>

        </div>

      </div>

    ))}

  </div>

</section>

{/* ================= SELLER CTA ================= */}

<section className="seller-cta">
  <div className="seller-cta-content">
    <span>READY TO SELL?</span>

    <h2>
      Your Car Deserves
      <br />
      The Right Buyer.
    </h2>

    <p>
      List your car on GearSwap and connect with
      potential buyers. Start your selling journey today.
    </p>

    <a href="/sell-car" className="cta-button">
      Sell Your Car <ArrowRight size={19} />
    </a>
  </div>

  <div className="seller-cta-icon">
    <img
      src={assest.luxury}
      alt="Luxury car"
      width="300"
    />
  </div>
</section>
   
   
    </main>
  );
};

export default Home;