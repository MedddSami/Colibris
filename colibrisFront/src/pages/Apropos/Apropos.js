import React from "react";
import "./Apropos.css";
import { FaTruck, FaStore, FaHeadset } from "react-icons/fa";
import {
  FaRecycle,
  FaCalendarAlt,
  FaShoppingCart,
  FaNewspaper,
  FaChartLine,
} from "react-icons/fa";

function Apropos() {
  return (
    <div className="App">
      {/* About Us Section */}
      <section className="about-us">
        <div className="about-us-content">
          <h1>À propos</h1>
          <p>
            Colibris organise la collecte, en porte à porte, des déchets
            recyclables des ménages et des entreprises.
          </p>
        </div>
      </section>

      {/* Our Services Section */}
      <section className="our-services">
        <div className="section-header">
          <h2>Nos Services</h2>
          <div className="section-divider"></div>
        </div>

        <div className="services-container">
          <div className="service">
            <div className="service-icon-container">
              <FaRecycle className="service-icon" />
            </div>
            <h3 className="service-title">Collecte des Déchets</h3>
            <p className="service-description">
              Organisation professionnelle de la collecte des déchets
              recyclables et non dangereux avec prise de rendez-vous
              personnalisée.
            </p>
          </div>

          <div className="service">
            <div className="service-icon-container">
              <FaCalendarAlt className="service-icon" />
            </div>
            <h3 className="service-title">Gestion des Rendez-vous</h3>
            <p className="service-description">
              Planification et organisation des rendez-vous de ramassage pour
              une collecte efficace et adaptée à vos besoins.
            </p>
          </div>

          <div className="service">
            <div className="service-icon-container">
              <FaShoppingCart className="service-icon" />
            </div>
            <h3 className="service-title">Boutique en Ligne</h3>
            <p className="service-description">
              Vente d'articles et produits éco-responsables pour soutenir votre
              transition vers une consommation durable.
            </p>
          </div>
        </div>
      </section>

      {/* Our Staff Section */}
      <section className="our-staff">
        <h2>Notre équipe</h2>
        <div className="staff-container">
          <div className="staff-member">
            <div className="staff-photo">
              <img
                src="https://dam.malt.com/quvkjiaszkczgcvffwpy?gravity=face&func=face&face_margin=60&w=360&h=360&q=90"
                alt="Project Manager"
                className="staff-photo"
              />
            </div>
            <p>Chef de projet</p>
          </div>
          <div className="staff-member">
            <div className="staff-photo">
              <img
                src="https://dam.malt.com/quvkjiaszkczgcvffwpy?gravity=face&func=face&face_margin=60&w=360&h=360&q=90"
                alt="Project Manager"
                className="staff-photo"
              />
            </div>
            <p>Fondateur</p>
          </div>
          <div className="staff-member">
            <div className="staff-photo">
              <img
                src="https://dam.malt.com/quvkjiaszkczgcvffwpy?gravity=face&func=face&face_margin=60&w=360&h=360&q=90"
                alt="Project Manager"
                className="staff-photo"
              />
            </div>
            <p>Cofondateur</p>
          </div>
        </div>
      </section>

      {/* Contact Us Section */}
      <section className="contact-us">
        <h2>Contactez-Nous</h2>
        <p>
          Notre équipe se met à votre disposition pour répondre à toutes vos
          questions et/ou vous guider dans la prise de rdv pour la collecte ou
          en apprendre plus sur Colibris.
        </p>
        <button className="contact-button">
          <a href="/Contact">Voir plus</a>
        </button>
      </section>
    </div>
  );
}

export default Apropos;
