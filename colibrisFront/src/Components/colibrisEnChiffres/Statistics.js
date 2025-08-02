import React, { useState, useEffect } from "react";
import CountUp from "react-countup";
import { useInView } from "react-intersection-observer";
import "../../fonts.css";
import "./Statistics.css";
import axios from "axios";
import PickupIcon from "../../assets/images/pickups.png";
import QuantityIcon from "../../assets/images/qtés.png";
import HouseIcon from "../../assets/images/ménages.png";
import EnterpriseIcon from "../../assets/images/entreprises.png";
import RecycleIcon from "../../assets/images/taux.png";

const Statistics = () => {
  const { ref, inView } = useInView({ triggerOnce: true });
  const [hasStarted, setHasStarted] = useState(false);
  const [chiffres, setChiffres] = useState([]);

  const staticIcons = {
    1: PickupIcon,
    2: QuantityIcon,
    3: HouseIcon,
    4: EnterpriseIcon,
    5: RecycleIcon,
  };

  useEffect(() => {
    const fetchChiffres = async () => {
      try {
        const response = await axios.get(
          "http://localhost:5001/admin/chiffres"
        );
        const data = response.data.chiffres.map((chiffre) => ({
          ...chiffre,
          icon: staticIcons[chiffre.id] || "/placeholder.svg",
        }));
        setChiffres(data);
      } catch (error) {
        console.error(
          "Error fetching chiffres:",
          error.response?.data || error.message
        );
      }
    };
    fetchChiffres();
  }, []);

  if (inView && !hasStarted) {
    setHasStarted(true);
  }

  return (
    <div className="statistics" ref={ref}>
      <h2 className="statisticsTitle">Colibris en chiffres</h2>
      <div className="stats-container">
        {chiffres.map((chiffre) => (
          <div key={chiffre.id} className="stat-item">
            <h3>
              {hasStarted ? (
                <CountUp start={0} end={chiffre.numericValue} duration={4} />
              ) : (
                "200"
              )}
              {chiffre.suffix}
            </h3>
            <img src={chiffre.icon} alt={chiffre.label} />
            <p>{chiffre.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Statistics;
