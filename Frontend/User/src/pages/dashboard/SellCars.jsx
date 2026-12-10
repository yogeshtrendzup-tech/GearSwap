import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  CarFront,
  ImagePlus,
  X,
  CheckCircle2,
  Loader2,
  IndianRupee,
  MapPin,
  Coins,
  CreditCard,
  AlertTriangle,
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../../utils/api";
import { useDashboard } from "../../context/DashboardContext";
import CustomSelect from "../../components/CustomSelect";
import "./SellCars.css";

const FUEL_TYPES = ["Petrol", "Diesel", "CNG", "Electric", "Hybrid"];
const TRANSMISSIONS = ["Manual", "Automatic", "AMT", "CVT", "DCT"];
const OWNERSHIPS = ["1st Owner", "2nd Owner", "3rd Owner", "4th+ Owner"];

const INITIAL_FORM = {
  brand: "",
  model: "",
  category: "",
  year: "",
  price: "",
  km: "",
  fuel: "",
  transmission: "",
  ownership: "",
  registrationLocation: "",
  city: "",
  description: "",
};

const DashboardSellCar = () => {
  const { addListing, credits } = useDashboard();
  const navigate = useNavigate();
  const hasCredits = (credits?.totalAvailableCredits ?? 0) > 0;

  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [images, setImages] = useState([]);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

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

  const currentYear = new Date().getFullYear();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const validFiles = files.filter((file) => file.type.startsWith("image/"));
    if (validFiles.length !== files.length) {
      toast.error("Some selected files were skipped because they are not images.");
    }

    const mapped = validFiles.map((file) => ({
      id: `${Date.now()}-${Math.random()}`,
      file,
      name: file.name,
      url: URL.createObjectURL(file),
    }));

    setImages((prev) => [...prev, ...mapped].slice(0, 8));
    if (errors.images) {
      setErrors((prev) => ({ ...prev, images: "" }));
    }
    e.target.value = "";
  };

  const removeImage = (id) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const validate = () => {
    const next = {};
    if (!formData.brand.trim()) next.brand = "Brand is required.";
    if (!formData.model.trim()) next.model = "Model is required.";
    if (!formData.category) next.category = "Car category is required.";

    const yearNum = Number(formData.year);
    if (!formData.year) {
      next.year = "Manufacturing year is required.";
    } else if (yearNum < 1990 || yearNum > currentYear) {
      next.year = `Enter a valid year between 1990 and ${currentYear}.`;
    }

    if (!formData.price || Number(formData.price) <= 0) {
      next.price = "Enter a valid selling price.";
    }

    if (formData.km === "" || Number(formData.km) < 0) {
      next.km = "Enter valid kilometres driven.";
    }

    if (!formData.fuel) next.fuel = "Select fuel type.";
    if (!formData.transmission) next.transmission = "Select transmission.";
    if (!formData.ownership) next.ownership = "Select ownership.";
    if (!formData.registrationLocation.trim()) {
      next.registrationLocation = "Registration location is required.";
    }
    if (!formData.city.trim()) next.city = "City is required.";
    if (!formData.description.trim() || formData.description.trim().length < 15) {
      next.description = "Please provide a description (at least 15 characters).";
    }
    if (images.length === 0) {
      next.images = "Please upload at least one car image.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fill all required fields correctly.");
      return;
    }

    try {
      setSubmitting(true);
      const payload = new FormData();
      Object.entries(formData).forEach(([key, val]) => {
        payload.append(key, val);
      });
      images.forEach((img) => {
        payload.append("images", img.file);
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
    <div className="gs-sell-page">
      <div className="gs-page-head">
        <div>
          <h1>Sell a Car</h1>
          <p>
            Submit your vehicle details for review. New listings start as{" "}
            <strong>Pending Approval</strong>.
          </p>
        </div>
      </div>

      {/* Listing Credits Info Card */}
      <div className={`gs-credit-banner ${!hasCredits ? "gs-credit-empty" : ""}`}>
        <div className="gs-credit-banner-left">
          <div className="gs-credit-icon">
            {hasCredits ? <Coins size={20} /> : <AlertTriangle size={20} />}
          </div>
          <div>
            <h3>Listing Credits Balance</h3>
            <div className="gs-credit-counts">
              <span>
                Available Free Credits: <strong>{credits?.freeListingCredits ?? 0}</strong>
              </span>
              <span>•</span>
              <span>
                Available Paid Credits: <strong>{credits?.paidListingCredits ?? 0}</strong>
              </span>
              <span>•</span>
              <span>
                Total Available Credits: <strong>{credits?.totalAvailableCredits ?? 0}</strong>
              </span>
            </div>
            {!hasCredits && (
              <p className="gs-credit-warn">
                You have 0 listing credits remaining. Purchase a GearSwap Seller
                Pack to submit more car listings.
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          className="gs-credit-buy-btn"
          onClick={() => navigate("/user/buy-credits")}
        >
          <CreditCard size={16} />
          {hasCredits ? "Buy More Credits" : "Buy Listing Credits"}
        </button>
      </div>

      <form className="gs-sell-card" onSubmit={handleSubmit} noValidate>
        {/* SECTION 1: VEHICLE DETAILS */}
        <div className="gs-sell-section">
          <div className="gs-sell-section-head">
            <CarFront size={19} />
            <h2>Vehicle Details</h2>
          </div>

          <div className="gs-sell-grid">
            <div className="gs-sell-field">
              <label htmlFor="sell-brand">Brand *</label>
              <input
                id="sell-brand"
                name="brand"
                type="text"
                value={formData.brand}
                onChange={handleChange}
                placeholder="e.g. Hyundai, Tata, Honda"
              />
              {errors.brand && <span className="gs-err">{errors.brand}</span>}
            </div>

            <div className="gs-sell-field">
              <label htmlFor="sell-model">Model *</label>
              <input
                id="sell-model"
                name="model"
                type="text"
                value={formData.model}
                onChange={handleChange}
                placeholder="e.g. Creta SX, Nexon XZ+"
              />
              {errors.model && <span className="gs-err">{errors.model}</span>}
            </div>

            <div className="gs-sell-field">
              <label htmlFor="sell-category">Car Category *</label>
              <CustomSelect
                id="sell-category"
                name="category"
                value={formData.category}
                onChange={(val) =>
                  handleChange({ target: { name: "category", value: val } })
                }
                options={categories.map((cat) => ({
                  value: cat._id,
                  label: cat.name,
                }))}
                placeholder={
                  categoriesLoading ? "Loading categories..." : "Select car category"
                }
                disabled={categoriesLoading}
                error={errors.category}
              />
            </div>

            <div className="gs-sell-field">
              <label htmlFor="sell-year">Manufacturing Year *</label>
              <input
                id="sell-year"
                name="year"
                type="number"
                min="1990"
                max={currentYear}
                value={formData.year}
                onChange={handleChange}
                placeholder="e.g. 2022"
              />
              {errors.year && <span className="gs-err">{errors.year}</span>}
            </div>

            <div className="gs-sell-field">
              <label htmlFor="sell-km">Kilometres Driven *</label>
              <input
                id="sell-km"
                name="km"
                type="number"
                min="0"
                value={formData.km}
                onChange={handleChange}
                placeholder="e.g. 28000"
              />
              {errors.km && <span className="gs-err">{errors.km}</span>}
            </div>

            <div className="gs-sell-field">
              <label htmlFor="sell-fuel">Fuel Type *</label>
              <CustomSelect
                id="sell-fuel"
                name="fuel"
                value={formData.fuel}
                onChange={(val) =>
                  handleChange({ target: { name: "fuel", value: val } })
                }
                options={FUEL_TYPES}
                placeholder="Select fuel type"
                error={errors.fuel}
              />
            </div>

            <div className="gs-sell-field">
              <label htmlFor="sell-transmission">Transmission *</label>
              <CustomSelect
                id="sell-transmission"
                name="transmission"
                value={formData.transmission}
                onChange={(val) =>
                  handleChange({ target: { name: "transmission", value: val } })
                }
                options={TRANSMISSIONS}
                placeholder="Select transmission"
                error={errors.transmission}
              />
            </div>

            <div className="gs-sell-field">
              <label htmlFor="sell-ownership">Ownership *</label>
              <CustomSelect
                id="sell-ownership"
                name="ownership"
                value={formData.ownership}
                onChange={(val) =>
                  handleChange({ target: { name: "ownership", value: val } })
                }
                options={OWNERSHIPS}
                placeholder="Select ownership"
                error={errors.ownership}
              />
            </div>

            <div className="gs-sell-field">
              <label htmlFor="sell-price">Expected Price (INR) *</label>
              <div className="gs-sell-icon-input">
                <IndianRupee size={16} />
                <input
                  id="sell-price"
                  name="price"
                  type="number"
                  min="1"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="e.g. 950000"
                />
              </div>
              {errors.price && <span className="gs-err">{errors.price}</span>}
            </div>
          </div>
        </div>

        {/* SECTION 2: LOCATION & DESCRIPTION */}
        <div className="gs-sell-section">
          <div className="gs-sell-section-head">
            <MapPin size={19} />
            <h2>Location & Description</h2>
          </div>

          <div className="gs-sell-grid">
            <div className="gs-sell-field">
              <label htmlFor="sell-reg">Registration Location *</label>
              <input
                id="sell-reg"
                name="registrationLocation"
                type="text"
                value={formData.registrationLocation}
                onChange={handleChange}
                placeholder="e.g. DL-03 (South Delhi)"
              />
              {errors.registrationLocation && (
                <span className="gs-err">{errors.registrationLocation}</span>
              )}
            </div>

            <div className="gs-sell-field">
              <label htmlFor="sell-city">City *</label>
              <input
                id="sell-city"
                name="city"
                type="text"
                value={formData.city}
                onChange={handleChange}
                placeholder="e.g. New Delhi"
              />
              {errors.city && <span className="gs-err">{errors.city}</span>}
            </div>

            <div className="gs-sell-field gs-sell-full">
              <label htmlFor="sell-desc">Description *</label>
              <textarea
                id="sell-desc"
                name="description"
                rows={4}
                value={formData.description}
                onChange={handleChange}
                placeholder="Mention service history, condition, insurance validity, accessories..."
              />
              {errors.description && (
                <span className="gs-err">{errors.description}</span>
              )}
            </div>
          </div>
        </div>

        {/* SECTION 3: MULTIPLE IMAGES */}
        <div className="gs-sell-section">
          <div className="gs-sell-section-head">
            <ImagePlus size={19} />
            <h2>Car Photos (Up to 8 images) *</h2>
          </div>

          <label className="gs-upload-zone" htmlFor="car-images-input">
            <ImagePlus size={28} />
            <span>Click to upload car images</span>
            <small>PNG, JPG, or WEBP • Multiple photos supported</small>
            <input
              id="car-images-input"
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              hidden
            />
          </label>
          {errors.images && <span className="gs-err">{errors.images}</span>}

          {images.length > 0 && (
            <div className="gs-preview-grid">
              {images.map((img, index) => (
                <div key={img.id} className="gs-preview-item">
                  <img src={img.url} alt={`Upload preview ${index + 1}`} />
                  <button
                    type="button"
                    className="gs-remove-img"
                    onClick={() => removeImage(img.id)}
                    aria-label="Remove image"
                  >
                    <X size={14} />
                  </button>
                  {index === 0 && (
                    <span className="gs-cover-tag">Cover</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="gs-sell-submit-row">
          <button
            type="submit"
            className="gs-primary-btn gs-submit-btn"
            disabled={submitting || !hasCredits}
          >
            {submitting ? (
              <>
                <Loader2 size={18} className="gs-spin" />
                Submitting Listing...
              </>
            ) : !hasCredits ? (
              <>
                <AlertTriangle size={18} />
                No Credits Available
              </>
            ) : (
              <>
                <CheckCircle2 size={18} />
                Submit Car Listing
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default DashboardSellCar;
