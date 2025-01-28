import React from 'react';
import './Apropos.css';
import { FaTruck, FaStore, FaHeadset } from 'react-icons/fa';

function Apropos() {
  return (
    <div className="App">
      {/* About Us Section */}
      <section className="about-us">
        <div className="about-us-content">
          <h1>About Us</h1>
          <p>
            Colibris organise la collecte, en porte à porte, des déchets recyclables des ménages et des entreprises.
          </p>
        </div>
      </section>

      {/* Our Services Section */}
      <section className="our-services">
        <h2>Our Services</h2>
        <div className="services-container">
          <div className="service">
            <FaTruck className="service-icon" />
            <p>lorem ipsum Lorem ipsum dolor sit amet, consectetur adipiscing Lorem ipsum dolor sit amet, consectetur adipiscing Lorem ipsum dolor sit amet, consectetur</p>
          </div>
          <div className="service">
            <FaStore className="service-icon" />
            <p>lorem ipsum Lorem ipsum dolor sit amet, consectetur adipiscing Lorem ipsum dolor sit amet, consectetur adipiscing Lorem ipsum dolor sit amet, consectetur</p>
          </div>
          <div className="service"><FaHeadset className="service-icon" />
            <p>lorem ipsum Lorem ipsum dolor sit amet, consectetur adipiscing Lorem ipsum dolor sit amet, consectetur adipiscing Lorem ipsum dolor sit amet, consectetur</p>
          </div>
        </div>
      </section>

      {/* Our Staff Section */}
      <section className="our-staff">
        <h2>Our Staff</h2>
        <div className="staff-container">
          <div className="staff-member">
            <div className="staff-photo">
               <img src="https://dam.malt.com/quvkjiaszkczgcvffwpy?gravity=face&func=face&face_margin=60&w=360&h=360&q=90" alt="Project Manager" className="staff-photo" />
            </div>
            <p>Project manager</p>
          </div>
          <div className="staff-member">
            <div className="staff-photo">
               <img src="https://dam.malt.com/quvkjiaszkczgcvffwpy?gravity=face&func=face&face_margin=60&w=360&h=360&q=90" alt="Project Manager" className="staff-photo" />
            </div>
            <p>Founder</p>
          </div>
          <div className="staff-member">
            <div className="staff-photo">
               <img src="https://dam.malt.com/quvkjiaszkczgcvffwpy?gravity=face&func=face&face_margin=60&w=360&h=360&q=90" alt="Project Manager" className="staff-photo" />
            </div>
            <p>Co-founder</p>
          </div>
        </div>
      </section>

      {/* Contact Us Section */}
      <section className="contact-us">
        <h2>Contact Us</h2>
        <p>
            Notre équipe se met à votre disposition pour répondre à toutes vos questions et/ou vous guider dans la prise de rdv pour la collecte ou en apprendre plus sur Colibris.
        </p>
        <button className="contact-button"><a href="/Contact">Voir plus</a></button>
      </section>
    </div>
  );
}

export default Apropos;
