import React, { useState, useRef, useEffect } from "react";
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  Camera,
  Pencil,
  Save,
  X,
  ShieldCheck,
  CheckCircle,
  KeyRound,
  HelpCircle,
} from "lucide-react";
import { toast } from "react-toastify";
import { useAuth } from "../../../context/AuthContext";
import { DEFAULT_AVATAR } from "../../../utils/formatters";
import { SECURITY_QUESTIONS } from "../../../utils/securityQuestions";
import CustomSelect from "../../../components/CustomSelect";
import "./MyProfile.css";

const MyProfile = () => {
  const { user, updateUserProfile, uploadAvatar, updateSecurityQuestion } = useAuth();
  const fileInputRef = useRef(null);

  const [isEditing, setIsEditing] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [savingSecurity, setSavingSecurity] = useState(false);

  const [avatarPreview, setAvatarPreview] = useState(
    user?.avatar || DEFAULT_AVATAR
  );

  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    city: user?.city || "",
    address: user?.address || "",
    bio: user?.bio || "",
  });

  const [securityForm, setSecurityForm] = useState({
    securityQuestion: user?.securityQuestion || "",
    securityAnswer: "",
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        city: user.city || "",
        address: user.address || "",
        bio: user.bio || "",
      });
      setAvatarPreview(user.avatar || DEFAULT_AVATAR);
      setSecurityForm((prev) => ({
        ...prev,
        securityQuestion: user.securityQuestion || prev.securityQuestion,
      }));
    }
  }, [user]);

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      return;
    }

    try {
      setUploadingAvatar(true);
      const updated = await uploadAvatar(file);
      setAvatarPreview(updated.avatar || DEFAULT_AVATAR);
      toast.success("Profile photo updated!");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to upload profile image."
      );
    } finally {
      setUploadingAvatar(false);
      e.target.value = "";
    }
  };

  const validateProfile = () => {
    const nextErrors = {};
    if (!formData.name.trim()) nextErrors.name = "Full name is required.";
    if (!formData.email.trim()) {
      nextErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!formData.phone.trim()) nextErrors.phone = "Mobile number is required.";
    if (!formData.city.trim()) nextErrors.city = "City / location is required.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!validateProfile()) {
      toast.error("Please fix the highlighted profile fields.");
      return;
    }

    try {
      setSavingProfile(true);
      await updateUserProfile(formData);
      setIsEditing(false);
      toast.success("Profile updated successfully!");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update profile."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCancelEdit = () => {
    setFormData({
      name: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || "",
      city: user?.city || "",
      address: user?.address || "",
      bio: user?.bio || "",
    });
    setErrors({});
    setIsEditing(false);
  };

  const handleSecuritySubmit = async (e) => {
    e.preventDefault();
    if (!securityForm.securityQuestion || !securityForm.securityAnswer.trim()) {
      toast.error("Please select a security question and enter an answer.");
      return;
    }

    try {
      setSavingSecurity(true);
      await updateSecurityQuestion({
        securityQuestion: securityForm.securityQuestion,
        securityAnswer: securityForm.securityAnswer.trim(),
      });
      setSecurityForm((prev) => ({ ...prev, securityAnswer: "" }));
      toast.success("Security question updated successfully!");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update security question."
      );
    } finally {
      setSavingSecurity(false);
    }
  };

  return (
    <div className="gs-profile-page">
      <div className="gs-page-head">
        <div>
          <h1>My Profile</h1>
          <p>
            Manage your personal details, contact information, and account
            security.
          </p>
        </div>

        {!isEditing && (
          <button
            type="button"
            className="gs-primary-btn"
            onClick={() => setIsEditing(true)}
          >
            <Pencil size={17} />
            Edit Profile
          </button>
        )}
      </div>

      <div className="gs-profile-grid">
        {/* LEFT PROFILE CARD */}
        <aside className="gs-profile-card">
          <div className="gs-profile-cover" />
          <div className="gs-profile-avatar-wrap">
            <img src={avatarPreview} alt={formData.name || "Profile"} />
            <button
              type="button"
              className="gs-avatar-upload-btn"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingAvatar}
              title="Change profile photo"
              aria-label="Change profile photo"
            >
              <Camera size={16} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              hidden
            />
          </div>

          <div className="gs-profile-summary">
            <h2>{user?.name || formData.name}</h2>
            <p className="gs-profile-city">
              <MapPin size={14} /> {user?.city || formData.city || "India"}
            </p>
            <span className="gs-verified-pill">
              <CheckCircle size={13} /> Verified GearSwap Member
            </span>

            {formData.bio && <p className="gs-profile-bio">{formData.bio}</p>}
          </div>

          <div className="gs-profile-quick-info">
            <div>
              <Mail size={15} />
              <span>{user?.email || formData.email}</span>
            </div>
            <div>
              <Phone size={15} />
              <span>{user?.phone || formData.phone || "Not added"}</span>
            </div>
          </div>
        </aside>

        {/* RIGHT FORMS */}
        <div className="gs-profile-forms">
          <form className="gs-profile-panel" onSubmit={handleSaveProfile}>
            <div className="gs-panel-title-row">
              <div>
                <h3>Personal Information</h3>
                <p>Keep your contact details accurate for buyers & sellers.</p>
              </div>
              {isEditing && (
                <span className="gs-editing-badge">Editing Mode</span>
              )}
            </div>

            <div className="gs-form-grid">
              <div className="gs-field">
                <label htmlFor="profile-name">Full Name</label>
                <div className="gs-input-box">
                  <UserRound size={17} />
                  <input
                    id="profile-name"
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={!isEditing}
                    placeholder="Enter full name"
                  />
                </div>
                {errors.name && <span className="gs-err">{errors.name}</span>}
              </div>

              <div className="gs-field">
                <label htmlFor="profile-email">Email Address</label>
                <div className="gs-input-box">
                  <Mail size={17} />
                  <input
                    id="profile-email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={!isEditing}
                    placeholder="Enter email address"
                  />
                </div>
                {errors.email && <span className="gs-err">{errors.email}</span>}
              </div>

              <div className="gs-field">
                <label htmlFor="profile-phone">Mobile Number</label>
                <div className="gs-input-box">
                  <Phone size={17} />
                  <input
                    id="profile-phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={!isEditing}
                    placeholder="+91 9876543210"
                  />
                </div>
                {errors.phone && <span className="gs-err">{errors.phone}</span>}
              </div>

              <div className="gs-field">
                <label htmlFor="profile-city">City / Location</label>
                <div className="gs-input-box">
                  <MapPin size={17} />
                  <input
                    id="profile-city"
                    name="city"
                    type="text"
                    value={formData.city}
                    onChange={handleChange}
                    disabled={!isEditing}
                    placeholder="Enter your city"
                  />
                </div>
                {errors.city && <span className="gs-err">{errors.city}</span>}
              </div>

              <div className="gs-field gs-field-full">
                <label htmlFor="profile-address">Address</label>
                <div className="gs-input-box">
                  <MapPin size={17} />
                  <input
                    id="profile-address"
                    name="address"
                    type="text"
                    value={formData.address}
                    onChange={handleChange}
                    disabled={!isEditing}
                    placeholder="Street / Sector"
                  />
                </div>
              </div>

              <div className="gs-field gs-field-full">
                <label htmlFor="profile-bio">About Me</label>
                <textarea
                  id="profile-bio"
                  name="bio"
                  rows={3}
                  value={formData.bio}
                  onChange={handleChange}
                  disabled={!isEditing}
                  placeholder="Tell buyers or sellers a little about yourself"
                />
              </div>
            </div>

            {isEditing && (
              <div className="gs-form-actions">
                <button
                  type="button"
                  className="gs-secondary-btn"
                  onClick={handleCancelEdit}
                  disabled={savingProfile}
                >
                  <X size={16} />
                  Cancel
                </button>
                <button
                  type="submit"
                  className="gs-primary-btn"
                  disabled={savingProfile}
                >
                  <Save size={16} />
                  {savingProfile ? "Saving..." : "Save Changes"}
                </button>
              </div>
            )}
          </form>

          {/* ACCOUNT RECOVERY SECURITY QUESTION */}
          <form className="gs-profile-panel" onSubmit={handleSecuritySubmit}>
            <div className="gs-panel-title-row">
              <div>
                <h3>Account Recovery Security Question</h3>
                <p>
                  {user?.hasSecurityQuestion
                    ? "Update your security question used for password recovery."
                    : "Set a security question so you can recover your account via Forgot Password."}
                </p>
              </div>
              <span className="gs-editing-badge">
                {user?.hasSecurityQuestion ? "Configured" : "Not Set"}
              </span>
            </div>

            <div className="gs-form-grid">
              <div className="gs-field gs-field-full">
                <label htmlFor="sec-question">Security Question</label>
                <CustomSelect
                  id="sec-question"
                  value={securityForm.securityQuestion}
                  onChange={(val) =>
                    setSecurityForm((p) => ({
                      ...p,
                      securityQuestion: val,
                    }))
                  }
                  options={SECURITY_QUESTIONS}
                  placeholder="Select a security question"
                />
              </div>

              <div className="gs-field gs-field-full">
                <label htmlFor="sec-answer">Security Answer</label>
                <div className="gs-input-box">
                  <KeyRound size={17} />
                  <input
                    id="sec-answer"
                    type="text"
                    value={securityForm.securityAnswer}
                    onChange={(e) =>
                      setSecurityForm((p) => ({
                        ...p,
                        securityAnswer: e.target.value,
                      }))
                    }
                    placeholder="Enter new security answer"
                  />
                </div>
              </div>
            </div>

            <div className="gs-form-actions">
              <button
                type="submit"
                className="gs-dark-btn"
                disabled={savingSecurity}
              >
                <ShieldCheck size={15} />
                {savingSecurity ? "Saving..." : "Save Security Question"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default MyProfile;
