import React, { useState } from "react";
import {
  CarFront,
  ChevronRight,
  ChevronLeft,
  Check,
  Upload,
  X,
  MapPin,
  User,
  IndianRupee,
  ImagePlus,
} from "lucide-react";

import "./SellCars.css";

const SellCar = () => {
  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    brand: "",
    model: "",
    variant: "",
    year: "",
    km: "",
    fuel: "",
    transmission: "",
    ownership: "",
    price: "",
    negotiable: false,
    city: "",
    state: "",
    pincode: "",
    name: "",
    phone: "",
    email: "",
  });

  const [images, setImages] = useState([]);

  const updateField = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);

    const imageUrls = files.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));

    setImages((prev) => [...prev, ...imageUrls].slice(0, 8));
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const nextStep = () => {
    if (step < 5) {
      setStep((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const previousStep = () => {
    if (step > 1) {
      setStep((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    console.log("Car Listing:", formData);
    console.log("Images:", images);

    alert("Your car listing has been submitted!");
  };

  return (
    <div className="sell-car-page">

      {/* HERO */}
      <section className="sell-hero">
        <div className="sell-hero-content">
          <div className="sell-hero-text">
            <span className="sell-badge">
              <CarFront size={16} />
              Sell with GearSwap
            </span>

            <h1>
              Sell Your Car
              <span> at the Best Price</span>
            </h1>

            <p>
              List your car on GearSwap and connect with genuine buyers.
              Simple, secure and hassle-free.
            </p>

            <div className="sell-benefits">
              <div>
                <Check size={17} />
                Free Listing
              </div>

              <div>
                <Check size={17} />
                Verified Buyers
              </div>

              <div>
                <Check size={17} />
                Quick & Easy
              </div>
            </div>
          </div>

          
        </div>
      </section>

      {/* MAIN */}
      <main className="sell-main">

        {/* PROGRESS */}
        <div className="sell-progress">
          {[
            "Car Details",
            "Price",
            "Location",
            "Photos",
            "Seller Details",
          ].map((title, index) => {
            const stepNumber = index + 1;

            return (
              <div
                className={`progress-step ${
                  step >= stepNumber ? "completed" : ""
                } ${step === stepNumber ? "active" : ""}`}
                key={title}
              >
                <div className="progress-circle">
                  {step > stepNumber ? (
                    <Check size={17} />
                  ) : (
                    stepNumber
                  )}
                </div>

                <span>{title}</span>
              </div>
            );
          })}
        </div>

        <form className="sell-form" onSubmit={handleSubmit}>

          {/* STEP 1 */}
          {step === 1 && (
            <div className="sell-step">

              <div className="step-heading">
                <div className="step-icon">
                  <CarFront size={23} />
                </div>

                <div>
                  <h2>Tell Us About Your Car</h2>
                  <p>
                    Enter the basic details of your car.
                  </p>
                </div>
              </div>

              <div className="form-grid">

                <div className="form-group">
                  <label>Brand *</label>

                  <select
                    value={formData.brand}
                    onChange={(e) =>
                      updateField("brand", e.target.value)
                    }
                  >
                    <option value="">Select Brand</option>
                    <option>Maruti Suzuki</option>
                    <option>Hyundai</option>
                    <option>Tata</option>
                    <option>Honda</option>
                    <option>Kia</option>
                    <option>Mahindra</option>
                    <option>Toyota</option>
                    <option>BMW</option>
                    <option>Mercedes-Benz</option>
                    <option>Audi</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Model *</label>

                  <input
                    type="text"
                    placeholder="e.g. Creta"
                    value={formData.model}
                    onChange={(e) =>
                      updateField("model", e.target.value)
                    }
                  />
                </div>

                <div className="form-group">
                  <label>Variant</label>

                  <input
                    type="text"
                    placeholder="e.g. SX(O)"
                    value={formData.variant}
                    onChange={(e) =>
                      updateField("variant", e.target.value)
                    }
                  />
                </div>

                <div className="form-group">
                  <label>Manufacturing Year *</label>

                  <select
                    value={formData.year}
                    onChange={(e) =>
                      updateField("year", e.target.value)
                    }
                  >
                    <option value="">Select Year</option>

                    {Array.from(
                      { length: 20 },
                      (_, i) => 2026 - i
                    ).map((year) => (
                      <option key={year}>{year}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>KM Driven *</label>

                  <input
                    type="number"
                    placeholder="e.g. 32000"
                    value={formData.km}
                    onChange={(e) =>
                      updateField("km", e.target.value)
                    }
                  />
                </div>

                <div className="form-group">
                  <label>Fuel Type *</label>

                  <select
                    value={formData.fuel}
                    onChange={(e) =>
                      updateField("fuel", e.target.value)
                    }
                  >
                    <option value="">Select Fuel</option>
                    <option>Petrol</option>
                    <option>Diesel</option>
                    <option>CNG</option>
                    <option>Electric</option>
                    <option>Hybrid</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Transmission *</label>

                  <select
                    value={formData.transmission}
                    onChange={(e) =>
                      updateField(
                        "transmission",
                        e.target.value
                      )
                    }
                  >
                    <option value="">Select Transmission</option>
                    <option>Manual</option>
                    <option>Automatic</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Ownership *</label>

                  <select
                    value={formData.ownership}
                    onChange={(e) =>
                      updateField(
                        "ownership",
                        e.target.value
                      )
                    }
                  >
                    <option value="">Select Ownership</option>
                    <option>1st Owner</option>
                    <option>2nd Owner</option>
                    <option>3rd Owner</option>
                    <option>4th Owner or More</option>
                  </select>
                </div>

              </div>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="sell-step">

              <div className="step-heading">
                <div className="step-icon">
                  <IndianRupee size={23} />
                </div>

                <div>
                  <h2>Set Your Selling Price</h2>
                  <p>
                    Tell buyers how much you expect for your car.
                  </p>
                </div>
              </div>

              <div className="price-card">

                <label>Expected Selling Price *</label>

                <div className="price-input">
                  <IndianRupee size={21} />

                  <input
                    type="number"
                    placeholder="Enter expected price"
                    value={formData.price}
                    onChange={(e) =>
                      updateField("price", e.target.value)
                    }
                  />
                </div>

                <p className="price-hint">
                  Example: ₹ 8,50,000
                </p>

                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formData.negotiable}
                    onChange={(e) =>
                      updateField(
                        "negotiable",
                        e.target.checked
                      )
                    }
                  />

                  Price is negotiable
                </label>

              </div>
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div className="sell-step">

              <div className="step-heading">
                <div className="step-icon">
                  <MapPin size={23} />
                </div>

                <div>
                  <h2>Where Is Your Car Located?</h2>
                  <p>
                    Buyers nearby can find your listing easily.
                  </p>
                </div>
              </div>

              <div className="form-grid">

                <div className="form-group">
                  <label>City *</label>

                  <input
                    type="text"
                    placeholder="e.g. Delhi"
                    value={formData.city}
                    onChange={(e) =>
                      updateField("city", e.target.value)
                    }
                  />
                </div>

                <div className="form-group">
                  <label>State *</label>

                  <select
                    value={formData.state}
                    onChange={(e) =>
                      updateField("state", e.target.value)
                    }
                  >
                    <option value="">Select State</option>
                    <option>Delhi</option>
                    <option>Haryana</option>
                    <option>Uttar Pradesh</option>
                    <option>Maharashtra</option>
                    <option>Karnataka</option>
                    <option>Punjab</option>
                    <option>Rajasthan</option>
                    <option>Gujarat</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Pincode *</label>

                  <input
                    type="text"
                    maxLength="6"
                    placeholder="e.g. 110001"
                    value={formData.pincode}
                    onChange={(e) =>
                      updateField("pincode", e.target.value)
                    }
                  />
                </div>

              </div>
            </div>
          )}

          {/* STEP 4 */}
          {step === 4 && (
            <div className="sell-step">

              <div className="step-heading">
                <div className="step-icon">
                  <ImagePlus size={23} />
                </div>

                <div>
                  <h2>Add Photos of Your Car</h2>
                  <p>
                    Upload clear photos to attract more buyers.
                  </p>
                </div>
              </div>

              <label className="upload-box">

                <Upload size={40} />

                <h3>Upload Car Photos</h3>

                <p>
                  Click to browse or drag & drop your images
                </p>

                <span>
                  JPG, PNG or WEBP • Maximum 8 photos
                </span>

                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                />

              </label>

              {images.length > 0 && (
                <div className="image-preview-grid">

                  {images.map((image, index) => (
                    <div
                      className="image-preview"
                      key={index}
                    >
                      <img
                        src={image.url}
                        alt={`Car ${index + 1}`}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          removeImage(index)
                        }
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}

                </div>
              )}

              <div className="photo-tips">
                <strong>Photo Tips</strong>

                <ul>
                  <li>Take photos in good daylight.</li>
                  <li>Show front, rear and both sides.</li>
                  <li>Keep the car clean before taking photos.</li>
                  <li>Add interior and dashboard photos.</li>
                </ul>
              </div>

            </div>
          )}

          {/* STEP 5 */}
          {step === 5 && (
            <div className="sell-step">

              <div className="step-heading">
                <div className="step-icon">
                  <User size={23} />
                </div>

                <div>
                  <h2>Your Contact Details</h2>
                  <p>
                    Buyers will use these details to contact you.
                  </p>
                </div>
              </div>

              <div className="form-grid">

                <div className="form-group">
                  <label>Full Name *</label>

                  <input
                    type="text"
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={(e) =>
                      updateField("name", e.target.value)
                    }
                  />
                </div>

                <div className="form-group">
                  <label>Phone Number *</label>

                  <input
                    type="tel"
                    placeholder="Enter phone number"
                    value={formData.phone}
                    onChange={(e) =>
                      updateField("phone", e.target.value)
                    }
                  />
                </div>

                <div className="form-group">
                  <label>Email Address *</label>

                  <input
                    type="email"
                    placeholder="Enter email address"
                    value={formData.email}
                    onChange={(e) =>
                      updateField("email", e.target.value)
                    }
                  />
                </div>

              </div>

              {/* LISTING SUMMARY */}
              <div className="listing-summary">

                <h3>Listing Summary</h3>

                <div className="summary-content">

                  {images.length > 0 ? (
                    <img
                      src={images[0].url}
                      alt="Car preview"
                    />
                  ) : (
                    <div className="summary-placeholder">
                      <CarFront size={40} />
                    </div>
                  )}

                  <div>
                    <h4>
                      {formData.brand || "Your Brand"}{" "}
                      {formData.model || "Your Model"}
                    </h4>

                    <p>
                      {formData.year || "Year"} •{" "}
                      {formData.km || "0"} km •{" "}
                      {formData.fuel || "Fuel"}
                    </p>

                    <strong>
                      ₹{" "}
                      {formData.price
                        ? Number(
                            formData.price
                          ).toLocaleString("en-IN")
                        : "0"}
                    </strong>
                  </div>

                </div>
              </div>

              <div className="terms-box">
                <input type="checkbox" required />

                <p>
                  I confirm that the information provided is
                  accurate and I agree to GearSwap's terms and
                  conditions.
                </p>
              </div>

            </div>
          )}

          {/* BUTTONS */}
          <div className="sell-form-actions">

            {step > 1 && (
              <button
                type="button"
                className="previous-btn"
                onClick={previousStep}
              >
                <ChevronLeft size={18} />
                Previous
              </button>
            )}

            {step < 5 ? (
              <button
                type="button"
                className="next-btn"
                onClick={nextStep}
              >
                Continue
                <ChevronRight size={18} />
              </button>
            ) : (
              <button
                type="submit"
                className="submit-listing-btn"
              >
                List My Car
                <Check size={18} />
              </button>
            )}

          </div>

        </form>
      </main>
    </div>
  );
};

export default SellCar;