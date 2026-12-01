import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Gauge,
  Fuel,
  Settings,
  MapPin,
  Heart,
  Share2,
  ShieldCheck,
  Phone,
  MessageCircle,
  CheckCircle,
  CarFront,
  Users,
  Palette,
} from "lucide-react";

import "./CarDetails.css";

const carData = [
  {
    id: "1",
    name: "Hyundai Creta SX",
    brand: "Hyundai",
    model: "Creta SX",
    year: 2023,
    price: 1250000,
    originalPrice: 1400000,
    images: [
      "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=85",
    ],
    fuel: "Petrol",
    transmission: "Automatic",
    mileage: "18,000 km",
    owners: "1st Owner",
    location: "New Delhi, India",
    color: "White",
    seats: "5 Seats",
    registration: "DL 01",
    description:
      "Experience comfort and performance with this well-maintained Hyundai Creta SX. This vehicle comes with premium interiors, advanced safety features and excellent driving performance.",
    features: [
      "Sunroof",
      "Touchscreen Display",
      "Rear Camera",
      "Cruise Control",
      "Automatic Climate Control",
      "ABS",
      "Airbags",
      "Alloy Wheels",
    ],
    seller: {
      name: "Rahul Sharma",
      type: "Individual Seller",
      location: "New Delhi",
      phone: "+919876543210",
    },
  },
];

const CarDetail = () => {
  const { id } = useParams();

  const car = carData.find((item) => item.id === id);
      console.log(car)
  const [activeImage, setActiveImage] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);

  if (!car) {
    return (
      <div className="car-not-found">
        <CarFront size={55} />
        <h2>Car Not Found</h2>
        <p>The car you are looking for is unavailable.</p>
        <Link to="/buy-cars">Browse Available Cars</Link>
      </div>
    );
  }

  const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);

  const handleWhatsApp = () => {
    const message = `Hi, I am interested in your ${car.name} listed on GearSwap. Is it available?`;

    window.open(
      `https://wa.me/${car.seller.phone}?text=${encodeURIComponent(message)}`,
      "_blank"
    );
  };

  return (
    <div className="car-detail-page">

      {/* BREADCRUMB */}
      <div className="car-detail-breadcrumb">
        <Link to="/buy-cars">
          <ArrowLeft size={17} />
          Back to Cars
        </Link>

        <span>/</span>
        <span>{car.brand}</span>
        <span>/</span>
        <span>{car.model}</span>
      </div>

      <div className="car-detail-container">

        {/* CAR TITLE */}
        <div className="car-detail-header">

          <div>
            <span className="car-detail-condition">
              <CheckCircle size={14} />
              Verified Listing
            </span>

            <h1>{car.name}</h1>

            <p>
              <MapPin size={16} />
              {car.location}
            </p>
          </div>

          <div className="car-detail-header-actions">
            <button
              onClick={() => setIsFavorite(!isFavorite)}
              className={isFavorite ? "favorite active" : "favorite"}
            >
              <Heart
                size={20}
                fill={isFavorite ? "currentColor" : "none"}
              />
            </button>

            <button
              className="share-button"
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href);
                alert("Link copied!");
              }}
            >
              <Share2 size={19} />
            </button>
          </div>

        </div>

        {/* MAIN CONTENT */}
        <div className="car-detail-layout">

          {/* LEFT CONTENT */}
          <div className="car-detail-main">

            {/* IMAGE GALLERY */}
            <div className="car-gallery">

              <div className="car-main-image">
                <img
                  src={car.images[activeImage]}
                  alt={car.name}
                />

                <span className="image-count">
                  {activeImage + 1} / {car.images.length}
                </span>

                <button
                  className="gallery-prev"
                  onClick={() =>
                    setActiveImage(
                      (activeImage - 1 + car.images.length) %
                      car.images.length
                    )
                  }
                >
                  <ArrowLeft size={20} />
                </button>

                <button
                  className="gallery-next"
                  onClick={() =>
                    setActiveImage(
                      (activeImage + 1) % car.images.length
                    )
                  }
                >
                  <ArrowRight size={20} />
                </button>
              </div>

              <div className="car-thumbnails">
                {car.images.map((image, index) => (
                  <button
                    key={index}
                    className={
                      activeImage === index ? "active" : ""
                    }
                    onClick={() => setActiveImage(index)}
                  >
                    <img src={image} alt={`Car ${index + 1}`} />
                  </button>
                ))}
              </div>

            </div>

            {/* OVERVIEW */}
            <section className="car-detail-section">

              <div className="detail-section-heading">
                <h2>Vehicle Overview</h2>
                <span>Key Information</span>
              </div>

              <div className="car-specifications">

                <div className="spec-item">
                  <Calendar />
                  <div>
                    <span>Registration Year</span>
                    <strong>{car.year}</strong>
                  </div>
                </div>

                <div className="spec-item">
                  <Gauge />
                  <div>
                    <span>Kilometers Driven</span>
                    <strong>{car.mileage}</strong>
                  </div>
                </div>

                <div className="spec-item">
                  <Fuel />
                  <div>
                    <span>Fuel Type</span>
                    <strong>{car.fuel}</strong>
                  </div>
                </div>

                <div className="spec-item">
                  <Settings />
                  <div>
                    <span>Transmission</span>
                    <strong>{car.transmission}</strong>
                  </div>
                </div>

                <div className="spec-item">
                  <Users />
                  <div>
                    <span>Ownership</span>
                    <strong>{car.owners}</strong>
                  </div>
                </div>

                <div className="spec-item">
                  <Palette />
                  <div>
                    <span>Exterior Color</span>
                    <strong>{car.color}</strong>
                  </div>
                </div>

              </div>

            </section>

            {/* DESCRIPTION */}
            <section className="car-detail-section">

              <div className="detail-section-heading">
                <h2>Description</h2>
              </div>

              <p className="car-description">
                {car.description}
              </p>

            </section>

            {/* FEATURES */}
            <section className="car-detail-section">

              <div className="detail-section-heading">
                <h2>Features & Equipment</h2>
              </div>

              <div className="car-features">
                {car.features.map((feature, index) => (
                  <div key={index} className="car-feature-item">
                    <CheckCircle size={17} />
                    {feature}
                  </div>
                ))}
              </div>

            </section>

            {/* LOCATION */}
            <section className="car-detail-section">

              <div className="detail-section-heading">
                <h2>Vehicle Location</h2>
              </div>

              <div className="car-location">
                <MapPin size={22} />
                <div>
                  <strong>{car.location}</strong>
                  <p>Contact the seller for the exact location.</p>
                </div>
              </div>

            </section>

          </div>

          {/* RIGHT SIDEBAR */}
          <aside className="car-detail-sidebar">

            {/* PRICE CARD */}
            <div className="car-price-card">

              <span className="price-label">Asking Price</span>

              <h2>{formatPrice(car.price)}</h2>

              <p className="original-price">
                {formatPrice(car.originalPrice)}
              </p>

              <div className="price-divider"></div>

              <div className="price-detail">
                <span>Car Condition</span>
                <strong>Used</strong>
              </div>

              <div className="price-detail">
                <span>Registration</span>
                <strong>{car.registration}</strong>
              </div>

              <button
                className="contact-seller-btn"
                onClick={() =>
                  window.location.href = `tel:${car.seller.phone}`
                }
              >
                <Phone size={18} />
                Contact Seller
              </button>

              <button
                className="whatsapp-btn"
                onClick={handleWhatsApp}
              >
                <MessageCircle size={18} />
                WhatsApp Enquiry
              </button>

              <div className="safe-purchase">
                <ShieldCheck size={18} />
                <span>Always verify vehicle documents before purchase.</span>
              </div>

            </div>

            {/* SELLER CARD */}
            <div className="seller-card">

              <h3>Seller Information</h3>

              <div className="seller-profile">
                <div className="seller-avatar">
                  {car.seller.name.charAt(0)}
                </div>

                <div>
                  <strong>{car.seller.name}</strong>
                  <span>{car.seller.type}</span>
                </div>
              </div>

              <div className="seller-location">
                <MapPin size={16} />
                {car.seller.location}
              </div>

              <div className="seller-verified">
                <ShieldCheck size={17} />
                GearSwap Seller
              </div>

            </div>

          </aside>

        </div>

        {/* BOTTOM CTA */}
        <section className="car-detail-cta">
          <div>
            <h2>Interested in this car?</h2>
            <p>Contact the seller today and take the next step.</p>
          </div>

          <button onClick={handleWhatsApp}>
            Enquire Now <ArrowRight size={18} />
          </button>
        </section>

      </div>
    </div>
  );
};

export default CarDetail;