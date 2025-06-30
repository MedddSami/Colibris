import React, { useEffect, useState } from "react";
import "./slider.css";
import Slide1 from "../../assets/images/Slide1.png";
import Slide2 from "../../assets/images/Slide2.png";
import Slide3 from "../../assets/images/Slide3.png";
import Slideentreprises from "../../assets/images/Slideentreprises.png";
import "../../fonts.css";
import { useNavigate } from "react-router-dom";

const Slider = () => {
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState(false);

  const handleLearnMore = () => {
    navigate("/Apropos");
  };

  const handleSignUp = () => {
    navigate("/signup");
  };

  useEffect(() => {
    setIsVisible(true);

    let counter = 1;
    const interval = setInterval(() => {
      document.getElementById("radio" + counter).checked = true;
      counter++;
      if (counter > 4) {
        counter = 1;
      }
      setIsVisible(false);
      setTimeout(() => setIsVisible(true), 100);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="slider">
      <div className="slides">
        <input type="radio" name="radio-btn" id="radio1" defaultChecked />
        <input type="radio" name="radio-btn" id="radio2" />
        <input type="radio" name="radio-btn" id="radio3" />
        <input type="radio" name="radio-btn" id="radio4" />

        <div className="slide first">
          <img src={Slide1} alt="Slide 1" className="slide-img" />
        </div>
        <div className="slide">
          <img src={Slide2} alt="Slide 2" className="slide-img" />
        </div>
        <div className="slide">
          <img src={Slide3} alt="Slide 3" className="slide-img" />
        </div>
        <div className="slide">
          <img src={Slideentreprises} alt="Slide 4" className="slide-img" />
        </div>
      </div>

      <div
        className={`fixed-content left-aligned ${isVisible ? "visible" : ""}`}
      >
        <h2 className="title-animate">
          Votre engagement change{" "}
          <span className="highlight-text">des vies</span> et sauve{" "}
          <span className="highlight-text">la planète</span>
        </h2>

        <div className="cta-buttons">
          <button
            className="learn-more-btn btn-animate"
            onClick={handleLearnMore}
          >
            Apprendre plus
          </button>
          <button className="sign-up-btn btn-animate" onClick={handleSignUp}>
            Inscrivez-vous
          </button>
        </div>
      </div>

      <div className="navigation-manual">
        <label htmlFor="radio1" className="manual-btn"></label>
        <label htmlFor="radio2" className="manual-btn"></label>
        <label htmlFor="radio3" className="manual-btn"></label>
        <label htmlFor="radio4" className="manual-btn"></label>
      </div>
    </div>
  );
};

export default Slider;
