import React, { useState } from "react";
import CountUp from "react-countup";
import { useInView } from "react-intersection-observer";
import "../../fonts.css";
import "./Statistics.css";
import PickupIcon from "../../assets/images/pickups.png"; 
import QuantityIcon from "../../assets/images/qtés.png";
import HouseIcon from "../../assets/images/ménages.png";
import EnterpriseIcon from "../../assets/images/entreprises.png";
import RecycleIcon from "../../assets/images/taux.png";

const Statistics = () => {
  const { ref, inView } = useInView({ triggerOnce: true });
  const [hasStarted, setHasStarted] = useState(false);

  if (inView && !hasStarted) {
    setHasStarted(true);
  }

  return (
    <div className="statistics" ref={ref}>
      <h2 className="statisticsTitle">Colibris en chiffres</h2>
      <div className="stats-container">
        <div className="stat-item">
          <h3>
            {hasStarted ? (
              <CountUp start={200} end={21000} duration={2} />
            ) : (
              "200"
            )}
          </h3>
          <img src={PickupIcon} alt="Pickup Icon" />

          <p>Pickups</p>
        </div>
        <div className="stat-item">
          <h3>
            {hasStarted ? (
              <CountUp start={200} end={380} duration={2} />
            ) : (
              "200"
            )}{" "}
            tonnes
          </h3>
          <img src={QuantityIcon} alt="Quantity Icon" />
          <p>Quantités</p>
        </div>
        <div className="stat-item">
          <h3>
            {hasStarted ? (
              <CountUp start={200} end={3000} duration={2} />
            ) : (
              "200"
            )}
          </h3>
          <img src={HouseIcon} alt="House Icon" />
          <p>Ménages engagés</p>
        </div>
        <div className="stat-item">
          <h3>
            {hasStarted ? <CountUp start={200} end={34} duration={2} /> : "200"}
          </h3>
          <img src={EnterpriseIcon} alt="Enterprise Icon" />
          <p>Entreprises engagées</p>
        </div>
        <div className="stat-item">
          <h3>
            {hasStarted ? <CountUp start={200} end={70} duration={2} /> : "200"}
            %
          </h3>
          <img src={RecycleIcon} alt="Recycle Icon" />
          <p>Taux de recyclage</p>
        </div>
      </div>
    </div>
  );
};

export default Statistics;
