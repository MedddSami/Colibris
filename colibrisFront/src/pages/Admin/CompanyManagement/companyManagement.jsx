/*import React, { useState } from "react";
import { Building2, Check, X } from "lucide-react";
import "./companyManagement.css";

const CompanyManagement = () => {
  const [entreprises, setEntreprises] = useState([
    {
      id: 1,
      nom: "Tech Solutions",
      siret: "12345678901234",
      email: "contact@techsolutions.fr",
      statut: "en_attente",
      dateInscription: "2024-01-25",
    },
    {
      id: 2,
      nom: "Digital Services",
      siret: "98765432109876",
      email: "info@digitalservices.fr",
      statut: "en_attente",
      dateInscription: "2024-01-26",
    },
  ]);

  const gererDemande = (id, decision) => {
    setEntreprises(
      entreprises.map((entreprise) =>
        entreprise.id === id ? { ...entreprise, statut: decision } : entreprise
      )
    );
  };

  return (
    <div className="company-container">
      <div className="company-header">
        <h2>
          <Building2 className="header-icon" /> Demandes d'Inscription
          Entreprises
        </h2>
      </div>

      <table className="company-table">
        <thead>
          <tr>
            <th>Entreprise</th>
            <th>SIRET</th>
            <th>Email</th>
            <th>Date d'inscription</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {entreprises
            .filter((e) => e.statut === "en_attente")
            .map((entreprise) => (
              <tr key={entreprise.id}>
                <td>{entreprise.nom}</td>
                <td>{entreprise.siret}</td>
                <td>{entreprise.email}</td>
                <td>
                  {new Date(entreprise.dateInscription).toLocaleDateString()}
                </td>
                <td>
                  <div className="action-buttons">
                    <button
                      className="accept-btn"
                      onClick={() => gererDemande(entreprise.id, "accepté")}
                    >
                      <Check size={18} />
                    </button>
                    <button
                      className="reject-btn"
                      onClick={() => gererDemande(entreprise.id, "refusé")}
                    >
                      <X size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
        </tbody>
      </table>

      {!entreprises.some((e) => e.statut === "en_attente") && (
        <div className="no-requests">Aucune demande en attente</div>
      )}
    </div>
  );
};

export default CompanyManagement;*/

import React, { useState, useEffect } from "react";
import { Building2, Check, X } from "lucide-react";
import axios from "axios";
import "./companyManagement.css";

const API_BASE_URL = "http://localhost:5001/admin";

const CompanyManagement = () => {
  const [entreprises, setEntreprises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refresh, setRefresh] = useState(false); // Force re-render trigger

  // Get auth token from local storage
  const authToken = localStorage.getItem("authToken");

  useEffect(() => {
    if (!authToken) {
      console.error("No auth token found!");
      setError("Authentication error. Please log in again.");
      setLoading(false);
      return;
    }

    const fetchEnterprises = async () => {
      try {
        console.log("Fetching enterprises...");
        const response = await axios.get(
          "http://localhost:5001/admin/enterprises",
          {
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
          }
        );
        console.log("Received data:", response.data);

        // Ensure status consistency
        setEntreprises(response.data.map((e) => ({ ...e, statut: e.status })));
      } catch (err) {
        console.error("Error fetching enterprises:", err);
        setError("Failed to load enterprises.");
      } finally {
        setLoading(false);
      }
    };

    fetchEnterprises();
  }, [authToken, refresh]); // Refresh dependency forces re-fetch

  // Handle Accept or Reject
  const gererDemande = async (id, status, email) => {
    try {
      console.log(`Updating entreprise ${id} to status: ${status}`);
      await axios.put(
        `${API_BASE_URL}/accept-or-refuse`,
        { status, email },
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      setEntreprises((prev) =>
        prev.map((entreprise) =>
          entreprise.id === id ? { ...entreprise, statut: status } : entreprise
        )
      );
      setRefresh((prev) => !prev); // Force re-render
    } catch (err) {
      alert("Failed to update status. Try again.");
      console.error(err);
    }
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <div className="company-container">
      <div className="company-header">
        <h2>
          <Building2 className="header-icon" /> Demandes d'Inscription
          Entreprises
        </h2>
      </div>

      <table className="company-table">
        <thead>
          <tr>
            <th>Entreprise</th>
            <th>Email</th>
            <th>Location</th>
            <th>Number</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {entreprises
            .filter((e) => e.statut === "pending")
            .map((entreprise) => (
              <tr key={entreprise.id}>
                <td>{entreprise.name}</td>
                <td>{entreprise.email}</td>
                <td>{entreprise.location}</td>
                <td>{entreprise.number}</td>
                <td>
                  <div className="action-buttons">
                    <button
                      className="accept-btn"
                      onClick={() =>
                        gererDemande(
                          entreprise.id,
                          "accepted",
                          entreprise.email
                        )
                      }
                    >
                      <Check size={18} />
                    </button>
                    <button
                      className="reject-btn"
                      onClick={() =>
                        gererDemande(entreprise.id, "refused", entreprise.email)
                      }
                    >
                      <X size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
        </tbody>
      </table>

      {!entreprises.some((e) => e.status === "pending") && (
        <div className="no-requests">Aucune demande en attente</div>
      )}
    </div>
  );
};

export default CompanyManagement;
