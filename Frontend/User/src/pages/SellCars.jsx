import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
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
  Zap,
  ShieldCheck,
  Sparkles,
  MessageSquare,
  SlidersHorizontal,
  ClipboardCheck,
  Camera,
  BadgeCheck,
  Coins,
  CreditCard,
  AlertTriangle,
} from "lucide-react";
import { toast } from "react-toastify";

import "./SellCars.css";
import CustomSelect from "../components/CustomSelect";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";
import { useDashboard } from "../context/DashboardContext";

const SellCar = () => {
  const { isAuthenticated, user } = useAuth();
  const { addListing, credits } = useDashboard();
  const hasCredits = !isAuthenticated || (credits?.totalAvailableCredits ?? 0) > 0;
  const navigate = useNavigate();
  const location = useLocation();

  const [step, setStep] = useState(1);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    brand: "",
    model: "",
    category: "",
    variant: "",
    year: "",
    km: "",
    fuel: "",
    transmission: "",
    ownership: "",
    description: "",
    price: "",
    negotiable: false,
    city: "",
    state: "",
    pincode: "",
    name: user?.name || "",
    phone: user?.phone || "",
    email: user?.email || "",
  });

  const [images, setImages] = useState([]);

  useEffect(() => {
    let active = true;
    setCategoriesLoading(true);
    api
      .get("/categories")
      .then((res) => {
        if (active) setCategories(res.data?.categories || []);
      })
      .catch(() => {
        if (active) toast.error("Failed to load car categories.");
      })
      .finally(() => {
        if (active) setCategoriesLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: prev.name || user.name || "",
        phone: prev.phone || user.phone || "",
        email: prev.email || user.email || "",
      }));
    }
  }, [user]);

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

  const validateStep = (currentStep) => {
    const currentYear = new Date().getFullYear();

    if (currentStep === 1) {
      if (!formData.brand.trim()) {
        toast.error("Please enter the car brand.");
        return false;
      }
      if (!formData.model.trim()) {
        toast.error("Please enter the car model.");
        return false;
      }
      if (!formData.category) {
        toast.error("Please select a car category.");
        return false;
      }
      const yearNum = Number(formData.year);
      if (!formData.year || Number.isNaN(yearNum) || yearNum < 1990 || yearNum > currentYear) {
        toast.error(`Please enter a valid manufacturing year (1990 - ${currentYear}).`);
        return false;
      }
      if (formData.km === "" || Number(formData.km) < 0) {
        toast.error("Please enter valid kilometres driven.");
        return false;
      }
      if (!formData.fuel) {
        toast.error("Please select the fuel type.");
        return false;
      }
      if (!formData.transmission) {
        toast.error("Please select the transmission.");
        return false;
      }
      if (!formData.ownership) {
        toast.error("Please select the ownership.");
        return false;
      }
      return true;
    }

    if (currentStep === 2) {
      if (!formData.price || Number(formData.price) <= 0) {
        toast.error("Please enter a valid expected selling price.");
        return false;
      }
      return true;
    }

    if (currentStep === 3) {
      if (!formData.city.trim()) {
        toast.error("Please enter your city.");
        return false;
      }
      if (!formData.state) {
        toast.error("Please select your state.");
        return false;
      }
      if (!/^\d{6}$/.test(formData.pincode.trim())) {
        toast.error("Please enter a valid 6-digit pincode.");
        return false;
      }
      return true;
    }

    if (currentStep === 4) {
      if (images.length === 0) {
        toast.error("Please upload at least one car photo.");
        return false;
      }
      return true;
    }

    return true;
  };

  const nextStep = () => {
    if (!validateStep(step)) return;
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

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.info("Please login to submit your car listing.");
      navigate("/login", { state: { from: location } });
      return;
    }

    if (
      !formData.brand ||
      !formData.model.trim() ||
      !formData.category ||
      !formData.year ||
      formData.km === "" ||
      !formData.fuel ||
      !formData.transmission ||
      !formData.ownership ||
      !formData.price ||
      !formData.city.trim() ||
      !formData.state
    ) {
      toast.error("Please complete all required car, price, and location fields.");
      return;
    }

    if (images.length === 0) {
      toast.error("Please upload at least one car photo.");
      setStep(4);
      return;
    }

    try {
      setSubmitting(true);
      const payload = new FormData();
      payload.append("brand", formData.brand);
      payload.append("model", formData.model.trim());
      payload.append("category", formData.category);
      payload.append("year", formData.year);
      payload.append("price", formData.price);
      payload.append("km", formData.km);
      payload.append("fuel", formData.fuel);
      payload.append("transmission", formData.transmission);
      payload.append("ownership", formData.ownership);
      payload.append(
        "registrationLocation",
        `${formData.city.trim()}, ${formData.state}`
      );
      payload.append("city", formData.city.trim());
      payload.append(
        "description",
        formData.description.trim() ||
          `${formData.year} ${formData.brand} ${formData.model} ${formData.variant || ""} in ${formData.city}.`.trim()
      );
      images.forEach((img) => {
        if (img.file) payload.append("images", img.file);
      });

      await addListing(payload);
      toast.success("Car listing submitted! Status: Pending Approval.");
      navigate("/user/listings");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to submit car listing."
      );
    } finally {
      setSubmitting(false);
    }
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

      {/* SELLING BENEFITS SECTION */}
      <section className="sell-why-section">
        <div className="sell-section-container">
          <div className="sell-section-heading">
            <span className="sell-section-tag">WHY SELL ON GEARSWAP</span>
            <h2>Everything You Need to Sell Confidently</h2>
            <p>
              Built for car owners who want speed, verified buyers, and zero
              hassle.
            </p>
          </div>

          <div className="sell-benefits-grid">
            {[
              {
                icon: Zap,
                title: "Sell Your Car Faster",
                desc: "Structured listings and instant search visibility help your car get noticed quickly.",
              },
              {
                icon: ShieldCheck,
                title: "Reach Genuine Buyers",
                desc: "Connect directly with verified, high-intent buyers looking for their next ride.",
              },
              {
                icon: Sparkles,
                title: "Free Initial Listings",
                desc: "Post your vehicle with multiple high-res photos at zero upfront listing cost.",
              },
              {
                icon: MessageSquare,
                title: "Secure Enquiry Management",
                desc: "Review and respond to all buyer messages safely from your GearSwap dashboard.",
              },
              {
                icon: SlidersHorizontal,
                title: "Easy Listing Management",
                desc: "Edit details, track approval status, or mark your car as sold in one click.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div className="sell-benefit-card" key={item.title}>
                  <div className="sell-benefit-icon">
                    <Icon size={22} />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              );
            })}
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
          {isAuthenticated && (
            <div className={`sell-credit-card ${!hasCredits ? "is-empty" : ""}`}>
              <div className="sell-credit-info">
                <div className="sell-credit-icon">
                  {hasCredits ? <Coins size={20} /> : <AlertTriangle size={20} />}
                </div>
                <div>
                  <strong>Listing Credits Balance</strong>
                  <div className="sell-credit-nums">
                    <span>Free: <b>{credits?.freeListingCredits ?? 0}</b></span>
                    <span>•</span>
                    <span>Paid: <b>{credits?.paidListingCredits ?? 0}</b></span>
                    <span>•</span>
                    <span>Total: <b>{credits?.totalAvailableCredits ?? 0}</b></span>
                  </div>
                  {!hasCredits && (
                    <p className="sell-credit-warning">
                      You have 0 listing credits left. Buy a package to submit more cars.
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                className="sell-credit-buy-btn"
                onClick={() => navigate("/user/buy-credits")}
              >
                <CreditCard size={15} />
                {hasCredits ? "Buy Credits" : "Buy Listing Credits"}
              </button>
            </div>
          )}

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

                  <input
                    type="text"
                    placeholder="e.g. Hyundai, Tata, Maruti Suzuki"
                    value={formData.brand}
                    onChange={(e) =>
                      updateField("brand", e.target.value)
                    }
                  />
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
                  <label>Car Category *</label>

                  <CustomSelect
                    value={formData.category}
                    onChange={(val) => updateField("category", val)}
                    placeholder={
                      categoriesLoading
                        ? "Loading categories..."
                        : "Select Car Category"
                    }
                    disabled={categoriesLoading}
                    options={categories.map((cat) => ({
                      value: cat._id,
                      label: cat.name,
                    }))}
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

                  <input
                    type="number"
                    min="1990"
                    max={new Date().getFullYear()}
                    placeholder="e.g. 2022"
                    value={formData.year}
                    onChange={(e) =>
                      updateField("year", e.target.value)
                    }
                  />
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

                  <CustomSelect
                    value={formData.fuel}
                    onChange={(val) => updateField("fuel", val)}
                    placeholder="Select Fuel"
                    options={["Petrol", "Diesel", "CNG", "Electric", "Hybrid"]}
                  />
                </div>

                <div className="form-group">
                  <label>Transmission *</label>

                  <CustomSelect
                    value={formData.transmission}
                    onChange={(val) => updateField("transmission", val)}
                    placeholder="Select Transmission"
                    options={["Manual", "Automatic"]}
                  />
                </div>

                <div className="form-group">
                  <label>Ownership *</label>

                  <CustomSelect
                    value={formData.ownership}
                    onChange={(val) => updateField("ownership", val)}
                    placeholder="Select Ownership"
                    options={[
                      "1st Owner",
                      "2nd Owner",
                      "3rd Owner",
                      "4th+ Owner",
                    ]}
                  />
                </div>

                <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                  <label>Description</label>
                  <textarea
                    rows={3}
                    placeholder="Mention service history, condition, insurance validity, and key highlights..."
                    value={formData.description}
                    onChange={(e) =>
                      updateField("description", e.target.value)
                    }
                    style={{
                      width: "100%",
                      boxSizing: "border-box",
                      padding: "12px 14px",
                      borderRadius: "10px",
                      border: "1px solid rgba(8, 9, 11, 0.16)",
                      fontFamily: "inherit",
                      fontSize: "14px",
                      resize: "vertical",
                    }}
                  />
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

                  <input
                    type="text"
                    placeholder="e.g. Delhi, Maharashtra, Gujarat"
                    value={formData.state}
                    onChange={(e) =>
                      updateField("state", e.target.value)
                    }
                  />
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
                disabled={submitting || !hasCredits}
              >
                {submitting
                  ? "Submitting..."
                  : !hasCredits
                  ? "No Credits Available"
                  : "List My Car"}
                <Check size={18} />
              </button>
            )}

          </div>

        </form>
      </main>

      {/* HOW IT WORKS SECTION */}
      <section className="sell-how-it-works">
        <div className="sell-section-container">
          <div className="sell-section-heading">
            <span className="sell-section-tag">HOW IT WORKS</span>
            <h2>From Listing to Sale in 4 Simple Steps</h2>
            <p>
              Our streamlined process keeps you in complete control from day
              one.
            </p>
          </div>

          <div className="sell-steps-grid">
            {[
              {
                num: "01",
                icon: ClipboardCheck,
                title: "Add Car Details",
                desc: "Choose your category, brand, model, pricing, and key vehicle specs.",
              },
              {
                num: "02",
                icon: Camera,
                title: "Upload Clear Photos",
                desc: "Add exterior and interior photos so buyers can inspect your car.",
              },
              {
                num: "03",
                icon: BadgeCheck,
                title: "Admin Verification",
                desc: "Our team reviews your submission quickly to keep the marketplace trusted.",
              },
              {
                num: "04",
                icon: MessageSquare,
                title: "Connect & Sell",
                desc: "Manage buyer enquiries in your dashboard and mark your car as sold.",
              },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <div className="sell-how-card" key={s.num}>
                  <span className="sell-how-num">{s.num}</span>
                  <div className="sell-how-icon">
                    <Icon size={22} />
                  </div>
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

export default SellCar;