import React, { useEffect } from "react";
import "./slider.css";
import Slide1 from "../../assets/images/Slide1.png";
import Slide2 from "../../assets/images/Slide2.png";
import Slide3 from "../../assets/images/Slide3.png";
import Slideentreprises from "../../assets/images/Slideentreprises.png";
import "../../fonts.css";
import { useNavigate } from "react-router-dom";

const Slider = () => {
  const navigate = useNavigate(); 
  const handleClick = () => {
    navigate('/404');
  }
  useEffect(() => {
    let counter = 1;
    const interval = setInterval(() => {
      document.getElementById("radio" + counter).checked = true;
      counter++;
      if (counter > 4) {
        counter = 1;
      }
    }, 5000);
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
          <img src={Slide1} alt="Slide 1" />
        </div>
        <div className="slide">
          <img src={Slide2} alt="Slide 2" />
        </div>
        <div className="slide">
          <img src={Slide3} alt="Slide 3" />
        </div>
        <div className="slide">
          <img src={Slideentreprises} alt="Slide 4" />
        </div>

        <div className="navigation-auto">
          <div className="auto-btn1"></div>
          <div className="auto-btn2"></div>
          <div className="auto-btn3"></div>
          <div className="auto-btn4"></div>
        </div>
      </div>

      <div className="fixed-content">
        <h2>
          Votre engagement change{" "}
          <span style={{ color: "#39A848" }}>des vies</span> et sauve{" "}
          <span style={{ color: "#39A848" }}>la planète</span>
        </h2>

        <button className="learn-more-btn" onClick={handleClick}>Apprendre plus</button>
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
