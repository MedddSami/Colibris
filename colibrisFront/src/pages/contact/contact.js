import React, { useState } from "react";
import "./contact.css";
import "@fortawesome/fontawesome-free/css/all.min.css";

const Contact = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [responseMessage, setResponseMessage] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResponseMessage("");

    try {
      const response = await fetch("http://localhost:5001/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const result = await response.json();
      if (response.ok) {
        setResponseMessage("✅ Message envoyé avec succès !");
        setFormData({
          firstName: "",
          lastName: "",
          email: "",
          phone: "",
          subject: "",
          message: "",
        });
      } else {
        setResponseMessage(`❌ Erreur: ${result.error}`);
      }
    } catch (error) {
      console.error("Erreur lors de l'envoi du message:", error);
      setResponseMessage("❌ Une erreur est survenue. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="contact-main-container">
      <div className="contact-page-header">
        <h1 className="contact-page-title">Contactez-nous</h1>
        <p className="contact-page-subtitle">Nous sommes à votre écoute.</p>
      </div>

      <div className="contact-main-section">
        <div className="contact-info-panel">
          <h2 className="contact-info-title">Informations de contact</h2>
          <p className="contact-info-description">
            Écrivez-nous, on vous répond !
          </p>
          <div className="contact-details-list">
            <div className="contact-detail-item">
              <i className="fas fa-phone contact-detail-icon"></i>
              <span>(+216) 58 330 734</span>
            </div>
            <div className="contact-detail-item">
              <i className="fas fa-envelope contact-detail-icon"></i>
              <span>contact@colibris.tn</span>
            </div>
            <div className="contact-detail-item">
              <i className="fas fa-map-marker-alt contact-detail-icon"></i>
              <span>Adresse : Tunis, Tunisie</span>
            </div>
          </div>
          <div className="contact-social-media">
            <a
              href="https://www.facebook.com/colibristunisie"
              className="contact-social-link"
            >
              <i className="fab fa-facebook"></i>
            </a>
            <a
              href="https://www.instagram.com/colibristunisie/"
              className="contact-social-link"
            >
              <i className="fab fa-instagram"></i>
            </a>
            <a
              href="https://wa.me/21658330734"
              target="_blank"
              rel="noopener noreferrer"
              className="contact-social-link"
            >
              <i className="fab fa-whatsapp"></i>
            </a>
            <a
              href="https://www.linkedin.com/in/colibristunisie"
              target="_blank"
              rel="noopener noreferrer"
              className="contact-social-link"
            >
              <i className="fab fa-linkedin"></i>
            </a>
          </div>
        </div>

        <div className="contact-form-panel">
          <form onSubmit={handleSubmit} className="contact-form-wrapper">
            <div className="contact-form-group">
              <input
                type="text"
                name="firstName"
                placeholder="Nom"
                className="contact-form-input"
                value={formData.firstName}
                onChange={handleChange}
                required
              />
              <input
                type="text"
                name="lastName"
                placeholder="Prénom"
                className="contact-form-input"
                value={formData.lastName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="contact-form-group">
              <input
                type="email"
                name="email"
                placeholder="Email"
                className="contact-form-input"
                value={formData.email}
                onChange={handleChange}
                required
              />
              <input
                type="tel"
                name="phone"
                placeholder="Numéro de téléphone"
                className="contact-form-input"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>

            <div className="contact-form-group contact-form-column">
              <label className="contact-form-label">Sujet :</label>
              <div className="contact-radio-group">
                <label className="contact-radio-option">
                  <input
                    type="radio"
                    name="subject"
                    value="Demande générale"
                    checked={formData.subject === "Demande générale"}
                    onChange={handleChange}
                    className="contact-radio-input"
                    required
                  />
                  <span className="contact-radio-text">Demande générale</span>
                </label>
                <label className="contact-radio-option">
                  <input
                    type="radio"
                    name="subject"
                    value="Support"
                    checked={formData.subject === "Support"}
                    onChange={handleChange}
                    className="contact-radio-input"
                  />
                  <span className="contact-radio-text">Support</span>
                </label>
                <label className="contact-radio-option">
                  <input
                    type="radio"
                    name="subject"
                    value="Avis"
                    checked={formData.subject === "Avis"}
                    onChange={handleChange}
                    className="contact-radio-input"
                  />
                  <span className="contact-radio-text">Avis</span>
                </label>
              </div>
            </div>

            <div className="contact-form-group contact-form-column">
              <textarea
                name="message"
                placeholder="Message"
                className="contact-form-textarea"
                value={formData.message}
                onChange={handleChange}
                required
              ></textarea>
            </div>

            <button
              type="submit"
              className="contact-submit-button"
              disabled={loading}
            >
              {loading ? "Envoi en cours..." : "Envoyer un message"}
            </button>

            {responseMessage && (
              <p className="contact-response-message">{responseMessage}</p>
            )}
          </form>
        </div>
      </div>

      <div className="contact-map-section">
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3168.3948489028266!2d10.165525315005236!3d36.80184697994743!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1302e8d9146ff3c1%3A0x8b0575b2c713b69e!2s123%20Rue%20de%20Colibris%2C%20Tunis%2C%20TN!5e0!3m2!1sen!2stn!4v1642204797361!5m2!1sen!2stn"
          className="contact-map-iframe"
          allowFullScreen=""
          loading="lazy"
        ></iframe>
      </div>
    </div>
  );
};

export default Contact;
