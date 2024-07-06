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
              <CountUp start={0} end={21000} duration={4} />
            ) : (
              "200"
            )}
          </h3>
          <img src={PickupIcon} alt="Pickup Icon" />

          <p>Pickups</p>
        </div>
        <div className="stat-item">
          <h3 id="h1">
            {hasStarted ? (
              <CountUp start={0} end={380} duration={4} />
            ) : (
              "200"
            )}{" "}
            T
          </h3>
          <div className="center"><img id="i1" src={QuantityIcon} alt="Quantity Icon" />
          <p id="q1">Quantités</p>
        </div>
        </div>
        <div className="stat-item">
          <h3>
            {hasStarted ? (
              <CountUp start={0} end={3000} duration={4} />
            ) : (
              "200"
            )}
          </h3>
          <img src={HouseIcon} alt="House Icon" />
          <p>Ménages </p>
        </div>
        <div className="stat-item">
          <h3>
            {hasStarted ? <CountUp start={0} end={34} duration={4} /> : "200"}
          </h3>
          <img src={EnterpriseIcon} alt="Enterprise Icon" />
          <p>Entreprises </p>
        </div>
        <div className="stat-item">
          <h3>
            {hasStarted ? <CountUp start={0} end={70} duration={4} /> : "200"}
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
