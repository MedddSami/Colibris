import "./Contact.css";

const Contact = () => {
  return (
    <div className="contact-container">
      <div className="contact-header">
        <h1>Contactez-nous</h1>
        <p>Lorem lorel lorel lorel lorel</p>
      </div>
      <div className="contact-section">
        <div className="contact-info">
          <h2>Informations de contact</h2>
          <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
          <div className="contact-details">
            <div className="detail">
              <i className="fas fa-phone"></i>&nbsp;&nbsp;
              <span>(+216) 58 330 734</span>
            </div>
            <div className="detail">
              <i className="fas fa-envelope"></i>&nbsp;&nbsp;
              <span>contact@colibris.tn</span>
            </div>
            <div className="detail">
              <i className="fas fa-map-marker-alt"></i>&nbsp;&nbsp;
              <span>Adresse : Tunis, Tunisie</span>
            </div>
          </div>
          <div className="social-media">
            <a href="https://www.facebook.com/colibristunisie">
              <i className="fab fa-facebook"></i>
            </a>
            <a href="https://www.instagram.com/colibristunisie/">
              <i className="fab fa-instagram"></i>
            </a>
            <a
              href="https://wa.me/21658330734"
              target="_blank"
              rel="noopener noreferrer"
            >
              <i className="fab fa-whatsapp"></i>
            </a>
            <a
              href="https://www.linkedin.com/in/colibristunisie"
              target="_blank"
              rel="noopener noreferrer"
            >
              <i className="fab fa-linkedin"></i>
            </a>
          </div>
        </div>
        <div className="contact-form">
          <form>
            <div className="form-group">
              <input
                type="text"
                placeholder="Nom"
                className="custom-input"
                required
                style={{
                  width: "100%",
                  padding: "8px",
                  borderBottom: "1px solid #ccc",
                  backgroundColor: "white",
                }}
              />
              <input
                type="text"
                placeholder="Prénom"
                className="form-control custom-input"
                required
              />
            </div>
            <div className="form-group">
              <input
                type="email"
                placeholder="Email"
                className="form-control custom-input"
                required
              />
              <input
                type="tel"
                placeholder="Numéro de téléphone"
                className="form-control custom-input"
                required
              />
            </div>
            <div className="form-group">
              <label>Sujet :</label>
              <div className="radio-group">
                <label>
                  <input
                    type="radio"
                    name="subject"
                    value="general inquiry"
                    required
                  />
                  Demande générale
                </label>
                <label>
                  <input type="radio" name="subject" value="support" />
                  Support
                </label>
                <label>
                  <input type="radio" name="subject" value="feedback" />
                  Avis
                </label>
              </div>
            </div>
            <div className="form-group">
              <textarea placeholder="Message" required></textarea>
            </div>
            <button type="submit" className="submit-button">
              Envoyer un message
            </button>
          </form>
        </div>
      </div>
      <div className="map">
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3168.3948489028266!2d10.165525315005236!3d36.80184697994743!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1302e8d9146ff3c1%3A0x8b0575b2c713b69e!2s123%20Rue%20de%20Colibris%2C%20Tunis%2C%20TN!5e0!3m2!1sen!2stn!4v1642204797361!5m2!1sen!2stn"
          width="950"
          height="450"
          style={{ border: 0 }}
          allowFullScreen=""
          loading="lazy"
        ></iframe>
      </div>
    </div>
  );
};

export default Contact;
