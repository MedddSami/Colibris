import React, { useState } from "react";
import { CreditCard, Download, Search } from "lucide-react";
import "./transactionsList.css";

const TransactionsList = () => {
  const [transactions, setTransactions] = useState([
    {
      id: 1,
      date: "2024-01-27",
      utilisateur: "Jean Dupont",
      montant: 150,
      type: "achat",
      article: "Sac écologique",
      statut: "complété",
    },
    {
      id: 2,
      date: "2024-01-26",
      utilisateur: "Marie Martin",
      montant: 25,
      type: "achat",
      article: "Code Réduction Amazon",
      statut: "complété",
    },
  ]);

  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");

  const transactionsFiltrees = transactions.filter((t) => {
    if (dateDebut && dateFin) {
      return t.date >= dateDebut && t.date <= dateFin;
    }
    return true;
  });

  const exporterCSV = () => {
    const csv = [
      ["ID", "Date", "Utilisateur", "Montant", "Type", "Article", "Statut"],
      ...transactionsFiltrees.map((t) => [
        t.id,
        t.date,
        t.utilisateur,
        t.montant,
        t.type,
        t.article,
        t.statut,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "transactions.csv";
    a.click();
  };

  return (
    <div className="transactions-container">
      <div className="transactions-header">
        <h2>
          <CreditCard className="header-icon" /> Historique des Transactions
        </h2>
        <div className="filter-section">
          <div className="date-filters">
            <input
              type="date"
              value={dateDebut}
              onChange={(e) => setDateDebut(e.target.value)}
              className="date-input"
            />
            <span>à</span>
            <input
              type="date"
              value={dateFin}
              onChange={(e) => setDateFin(e.target.value)}
              className="date-input"
            />
          </div>
          <button className="export-btn" onClick={exporterCSV}>
            <Download size={18} /> Exporter CSV
          </button>
        </div>
      </div>

      <table className="transactions-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Utilisateur</th>
            <th>Montant</th>
            <th>Type</th>
            <th>Article</th>
            <th>Statut</th>
          </tr>
        </thead>
        <tbody>
          {transactionsFiltrees.map((transaction) => (
            <tr key={transaction.id}>
              <td>{new Date(transaction.date).toLocaleDateString()}</td>
              <td>{transaction.utilisateur}</td>
              <td>{transaction.montant}€</td>
              <td>
                <span className={`badge ${transaction.type}`}>
                  {transaction.type}
                </span>
              </td>
              <td>{transaction.article}</td>
              <td>
                <span className={`badge ${transaction.statut}`}>
                  {transaction.statut}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {transactionsFiltrees.length === 0 && (
        <div className="no-results">Aucune transaction trouvée</div>
      )}
    </div>
  );
};

export default TransactionsList;
