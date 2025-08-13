import React, { useEffect, useState } from "react";
import "./MobileAppPopup.css";

const MobileAppPopup = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    const showTimer = setTimeout(() => {
      setIsVisible(true);
    }, 500);

    const fadeTimer = setTimeout(() => {
      setIsFading(true);
    }, 6000);

    const hideTimer = setTimeout(() => {
      setIsVisible(false);
    }, 7000);

    return () => {
      clearTimeout(showTimer);
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <div className={`colibris-popup ${isFading ? "colibris-popup--fade" : ""}`}>
      <div className="colibris-popup__container">
        <button
          className="colibris-popup__close"
          onClick={() => setIsVisible(false)}
          aria-label="Close popup"
        >
          ×
        </button>
        <h3 className="colibris-popup__title">
          Application mobile bientôt disponible!
        </h3>
        <p className="colibris-popup__text">
          Découvrez une gestion de collection et des achats fluides avec notre
          application mobile à venir !
        </p>
      </div>
    </div>
  );
};

export default MobileAppPopup;
