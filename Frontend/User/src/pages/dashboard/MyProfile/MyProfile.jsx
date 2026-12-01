import React, { useState, useRef } from "react";

import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  Camera,
  Pencil,
  Save,
  X,
  ShieldCheck,
  CheckCircle,
} from "lucide-react";

import "./MyProfile.css";

const MyProfile = () => {
  const fileInputRef = useRef(null);

  const [isEditing, setIsEditing] = useState(false);
  const [profileImage, setProfileImage] = useState(
    "https://i.pravatar.cc/300?img=12"
  );

  const [profile, setProfile] = useState({
    name: "Rahul Verma",
    email: "rahul@gmail.com",
    phone: "+91 9876543210",
    gender: "Male",
    dob: "2000-05-15",
    address: "Sector 12, Dwarka",
    city: "New Delhi",
    state: "Delhi",
    pincode: "110075",
    about: "Car enthusiast and GearSwap member.",
  });

  const [formData, setFormData] = useState(profile);

  // HANDLE INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // HANDLE PROFILE IMAGE
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      return;
    }

    const imageUrl = URL.createObjectURL(file);
    setProfileImage(imageUrl);
  };

  // EDIT PROFILE
  const handleEdit = () => {
    setFormData(profile);
    setIsEditing(true);
  };

  // SAVE PROFILE
  const handleSave = (e) => {
    e.preventDefault();

    setProfile(formData);
    setIsEditing(false);

    alert("Profile updated successfully!");
  };

  // CANCEL EDIT
  const handleCancel = () => {
    setFormData(profile);
    setIsEditing(false);
  };

  return (
    <div className="my-profile-page">

      {/* PAGE HEADER */}
      <div className="profile-page-header">
        <div>
          <h1>My Profile</h1>
          <p>
            Manage your personal information and account details.
          </p>
        </div>

        {!isEditing && (
          <button
            className="edit-profile-btn"
            onClick={handleEdit}
          >
            <Pencil size={18} />
            Edit Profile
          </button>
        )}
      </div>

      <div className="profile-layout">

        {/* LEFT PROFILE CARD */}
        <div className="profile-sidebar-card">

          <div className="profile-cover"></div>

          <div className="profile-avatar-section">

            <div className="profile-avatar-wrapper">

              <img
                src={profileImage}
                alt="Profile"
                className="profile-avatar"
              />

              {isEditing && (
                <button
                  className="profile-camera-btn"
                  type="button"
                  onClick={() => fileInputRef.current.click()}
                >
                  <Camera size={17} />
                </button>
              )}

              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                onChange={handleImageChange}
                hidden
              />

            </div>

            <h2>{profile.name}</h2>

            <p>{profile.email}</p>

            <span className="profile-verified">
              <ShieldCheck size={15} />
              Verified User
            </span>

          </div>

          <div className="profile-sidebar-info">

            <div>
              <span>Member Since</span>
              <strong>November 2026</strong>
            </div>

            <div>
              <span>Account Status</span>
              <strong className="account-active">
                <CheckCircle size={15} />
                Active
              </strong>
            </div>

          </div>

        </div>

        {/* RIGHT PROFILE FORM */}
        <div className="profile-details-card">

          <div className="profile-details-header">
            <div>
              <h2>Personal Information</h2>
              <p>
                Update your personal details below.
              </p>
            </div>
          </div>

          <form onSubmit={handleSave}>

            {/* PERSONAL INFORMATION */}
            <div className="profile-form-section">

              <h3>Basic Information</h3>

              <div className="profile-form-grid">

                {/* FULL NAME */}
                <div className="profile-form-group">
                  <label>Full Name</label>

                  <div className="profile-input-wrapper">
                    {/* <UserRound size={18} /> */}

                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      disabled={!isEditing}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>
                </div>

                {/* EMAIL */}
                <div className="profile-form-group">
                  <label>Email Address</label>

                  <div className="profile-input-wrapper">
                    {/* <Mail size={18} /> */}

                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      disabled={!isEditing}
                      placeholder="Enter your email"
                      required
                    />
                  </div>
                </div>

                {/* PHONE */}
                <div className="profile-form-group">
                  <label>Phone Number</label>

                  <div className="profile-input-wrapper">
                    {/* <Phone size={18} /> */}

                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      disabled={!isEditing}
                      placeholder="Enter phone number"
                    />
                  </div>
                </div>

                {/* DATE OF BIRTH */}
                <div className="profile-form-group">
                  <label>Date of Birth</label>

                  <div className="profile-input-wrapper">
                    {/* <CalendarDays size={18} />   */}

                    <input
                      type="date"
                      name="dob"
                      value={formData.dob}
                      onChange={handleChange}
                      disabled={!isEditing}
                    />
                  </div>
                </div>

                {/* GENDER */}
                <div className="profile-form-group">
                  <label>Gender</label>

                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    disabled={!isEditing}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                    <option value="Prefer not to say">
                      Prefer not to say
                    </option>
                  </select>
                </div>

              </div>
            </div>

            {/* ADDRESS INFORMATION */}
            <div className="profile-form-section">

              <h3>Address Information</h3>

              <div className="profile-form-grid">

                {/* ADDRESS */}
                <div className="profile-form-group full-width">
                  <label>Street Address</label>

                  <div className="profile-input-wrapper">
                    {/* <MapPin size={18} />   */}

                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      disabled={!isEditing}
                      placeholder="Enter your address"
                    />
                  </div>
                </div>

                {/* CITY */}
                <div className="profile-form-group">
                  <label>City</label>

                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    disabled={!isEditing}
                    placeholder="Enter city"
                  />
                </div>

                {/* STATE */}
                <div className="profile-form-group">
                  <label>State</label>

                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    disabled={!isEditing}
                    placeholder="Enter state"
                  />
                </div>

                {/* PINCODE */}
                <div className="profile-form-group">
                  <label>PIN Code</label>

                  <input
                    type="text"
                    name="pincode"
                    value={formData.pincode}
                    onChange={handleChange}
                    disabled={!isEditing}
                    placeholder="Enter PIN code"
                    maxLength={6}
                  />
                </div>

              </div>
            </div>

            {/* ABOUT */}
            <div className="profile-form-section">

              <h3>About Me</h3>

              <div className="profile-form-group">
                <label>About</label>

                <textarea
                  name="about"
                  value={formData.about}
                  onChange={handleChange}
                  disabled={!isEditing}
                  placeholder="Tell us something about yourself..."
                  rows={4}
                />
              </div>

            </div>

            {/* FORM ACTIONS */}
            {isEditing && (
              <div className="profile-form-actions">

                <button
                  type="button"
                  className="cancel-profile-btn"
                  onClick={handleCancel}
                >
                  <X size={18} />
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-profile-btn"
                >
                  <Save size={18} />
                  Save Changes
                </button>

              </div>
            )}

          </form>

        </div>

      </div>
    </div>
  );
};

export default MyProfile;