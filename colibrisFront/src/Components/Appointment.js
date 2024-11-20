import React from "react";
import DataTable from "react-data-table-component";

// Données d'exemple avec date, heure, description, lieu et statut
const data = [
  {
    id: 1,
    date: "2024-11-16",
    temps: "10:30 AM",
    description: "Bilan général",
    lieu: "Paris",
    status: "Terminé",
  },
  {
    id: 3,
    date: "2024-11-18",
    temps: "09:00 AM",
    description: "Consultation",
    lieu: "Lyon",
    status: "Annulé",
  },
  {
    id: 4,
    date: "2024-11-19",
    temps: "11:00 AM",
    description: "Suivi",
    lieu: "Marseille",
    status: "À venir",
  },
];

// Composant personnalisé pour afficher les statuts colorés
const StatusCell = ({ status }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case "Terminé":
        return "green";
      case "Annulé":
        return "red";
      case "À venir":
        return "gray";
      default:
        return "black";
    }
  };

  return (
    <span style={{ color: getStatusColor(status), fontWeight: "bold" }}>
      {status}
    </span>
  );
};

// Colonnes du tableau
const columns = [
  {
    name: "Date",
    selector: (row) => row.date,
    sortable: true,
  },
  {
    name: "Temps",
    selector: (row) => row.temps,
    sortable: true,
  },
  {
    name: "Lieu",
    selector: (row) => row.lieu, // Added lieu field to data
  },
  {
    name: "Statut",
    cell: (row) => <StatusCell status={row.status} />,
    sortable: true,
  },
];

const Appointment = () => {
  return (
    <div>
      <h1>Tableau des Rendez-vous</h1>
      <DataTable
        columns={columns}
        data={data}
        pagination
        selectableRows
        highlightOnHover
      />
    </div>
  );
};

export default Appointment;
