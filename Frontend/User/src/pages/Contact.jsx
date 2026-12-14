import React, { useState } from "react";
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  MessageCircle,
  Headphones,
  ChevronDown,
  CarFront,
  CheckCircle,
} from "lucide-react";

import "./Contact.css";
import { toast } from "react-toastify";
import api from "../utils/api";
import CustomSelect from "../components/CustomSelect";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeFaq, setActiveFaq] = useState(0);

  const faqs = [
    {
      question: "How can I sell my car on GearSwap?",
      answer:
        "Visit our Sell Car page, enter your vehicle details, upload car photos and submit your listing. You can connect with interested buyers once your listing is available.",
    },
    {
      question: "How can I contact a car seller?",
      answer:
        "Visit the car details page and use the available seller contact options to enquire about the vehicle.",
    },
    {
      question: "Is it free to list a car?",
      answer:
        "GearSwap aims to make listing convenient. Please check the current listing terms before submitting your vehicle.",
    },
    {
      question: "Can I edit my car listing?",
      answer:
        "Yes. Once your account and listing management features are available, you can manage and update your listed vehicle details.",
    },
    {
      question: "How long does it take to get a response?",
      answer:
        "Our support team aims to respond to enquiries as soon as possible during business hours.",
    },
  ];

  const contactInfo = [
    {
      icon: <Phone />,
      title: "Phone Number",
      detail: "+91 98765 43210",
      subtitle: "Mon - Sat, 9 AM - 6 PM",
    },
    {
      icon: <Mail />,
      title: "Email Address",
      detail: "support@gearswap.com",
      subtitle: "Send us your queries anytime",
    },
    {
      icon: <MapPin />,
      title: "Our Location",
      detail: "New Delhi, India",
      subtitle: "India",
    },
    {
      icon: <Clock />,
      title: "Working Hours",
      detail: "Monday - Saturday",
      subtitle: "9:00 AM - 6:00 PM",
    },
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const { data } = await api.post("/contact", formData);
      toast.success(data?.message || "Message sent successfully!");
      setSubmitted(true);
      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to send message. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="contact-page">

      {/* HERO SECTION */}
      <section className="contact-hero">
        <div className="contact-hero-content">

          <span className="contact-hero-tag">
            <MessageCircle size={16} />
            CONTACT GEARSWAP
          </span>

          <h1>
            We're Here to
            <span> Help You.</span>
          </h1>

          <p>
            Have a question about buying or selling a car?
            Our team is ready to help you with your GearSwap journey.
          </p>

          <div className="contact-hero-info">
            <div>
              <CheckCircle size={17} />
              Friendly Support
            </div>

            <div>
              <CheckCircle size={17} />
              Quick Response
            </div>

            <div>
              <CheckCircle size={17} />
              Customer Focused
            </div>
          </div>

        </div>

        <div className="contact-hero-visual">
          <div className="contact-visual-circle">
            <Headphones size={100} strokeWidth={1.2} />
          </div>

          <div className="contact-floating-card">
            <MessageCircle size={20} />
            <div>
              <strong>Need Help?</strong>
              <span>We're just a message away.</span>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT INFORMATION */}
      <section className="contact-info-section">

        <div className="contact-section-heading">
          <span>GET IN TOUCH</span>
          <h2>Contact Information</h2>
          <p>
            Choose your preferred way to connect with our team.
          </p>
        </div>

        <div className="contact-info-grid">
          {contactInfo.map((item, index) => (
            <div className="contact-info-card" key={index}>

              <div className="contact-info-icon">
                {item.icon}
              </div>

              <h3>{item.title}</h3>

              <strong>{item.detail}</strong>

              <p>{item.subtitle}</p>

            </div>
          ))}
        </div>

      </section>

      {/* CONTACT FORM */}
      <section className="contact-form-section">

        <div className="contact-form-container">

          <div className="contact-form-left">

            <span className="contact-form-tag">
              SEND US A MESSAGE
            </span>

            <h2>
              Let's Start a
              <span> Conversation.</span>
            </h2>

            <p>
              Fill out the form and tell us how we can help.
              Our team will get back to you as soon as possible.
            </p>

            <div className="contact-support-box">
              <div className="support-icon">
                <Headphones size={26} />
              </div>

              <div>
                <strong>Need immediate assistance?</strong>
                <p>Call our support team.</p>
                <a href="tel:+919876543210">
                  +91 98765 43210
                </a>
              </div>
            </div>

          </div>

          <div className="contact-form-right">

            {submitted ? (
              <div className="contact-success">

                <CheckCircle size={55} />

                <h2>Message Submitted!</h2>

                <p>
                  Thank you for contacting GearSwap.
                  Your message has been received in this demo.
                </p>

                <button onClick={() => setSubmitted(false)}>
                  Send Another Message
                </button>

              </div>
            ) : (

              <form onSubmit={handleSubmit}>

                <div className="contact-input-row">

                  <div className="contact-form-group">
                    <label>Full Name *</label>

                    <input
                      type="text"
                      name="name"
                      placeholder="Enter your name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="contact-form-group">
                    <label>Email Address *</label>

                    <input
                      type="email"
                      name="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>

                </div>

                <div className="contact-input-row">

                  <div className="contact-form-group">
                    <label>Phone Number</label>

                    <input
                      type="tel"
                      name="phone"
                      placeholder="Enter phone number"
                      value={formData.phone}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="contact-form-group">
                    <label>Subject *</label>

                    <CustomSelect 
                    
                      name="subject"
                      value={formData.subject}
                      onChange={(val) =>
                        setFormData((prev) => ({ ...prev, subject: val }))
                      }
                      placeholder="Select Subject"
                      options={[
                        "Buying a Car",
                        "Selling a Car",
                        "Account Support",
                        "Technical Issue",
                        "General Enquiry",
                      ]}
                    />
                  </div>

                </div>

                <div className="contact-form-group">
                  <label>Your Message *</label>

                  <textarea
                    name="message"
                    rows="5"
                    placeholder="Write your message here..."
                    value={formData.message}
                    onChange={handleChange}
                    required
                  />
                </div>

                <button type="submit" className="contact-submit-btn">
                  Send Message
                  <Send size={18} />
                </button>

              </form>

            )}

          </div>

        </div>

      </section>

      {/* FAQ SECTION */}
      <section className="contact-faq-section">

        <div className="contact-section-heading">
          <span>HAVE QUESTIONS?</span>
          <h2>Frequently Asked Questions</h2>
          <p>
            Find answers to some common questions about GearSwap.
          </p>
        </div>

        <div className="contact-faq-container">

          {faqs.map((faq, index) => (
            <div
              className={`contact-faq-item ${
                activeFaq === index ? "faq-active" : ""
              }`}
              key={index}
            >

              <button
                className="contact-faq-question"
                onClick={() =>
                  setActiveFaq(
                    activeFaq === index ? -1 : index
                  )
                }
              >
                {faq.question}

                <ChevronDown size={20} />
              </button>

              {activeFaq === index && (
                <div className="contact-faq-answer">
                  {faq.answer}
                </div>
              )}

            </div>
          ))}

        </div>

      </section>

      {/* CTA */}
      <section className="contact-cta">

        <div>
          <CarFront size={42} />

          <h2>Ready to Find Your Next Car?</h2>

          <p>
            Explore available cars or list your vehicle on GearSwap.
          </p>
        </div>

        <div className="contact-cta-buttons">
          <a href="/buy-cars">Explore Cars</a>
          <a href="/sell-car">Sell Your Car</a>
        </div>

      </section>

    </div>
  );
};

export default Contact;