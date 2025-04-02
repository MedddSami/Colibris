import React, { useState } from "react";
import {
  Users,
  Calendar,
  Box,
  FileText,
  CreditCard,
  Building2,
} from "lucide-react";
import "./admin.css";
import UsersList from "./userList";
import CompanyManagement from "./companyManagement";
import RdvManagement from "./rdvManagement";
import BlogManagement from "./BlogManagement";
import StockManagement from "./stockManagement";
import TransactionsList from "./transactionsList";

const BlogManagementContainer = () => <BlogManagement />;

const CompanyManagementContainer = () => <CompanyManagement />;

const UsersListContainer = () => <UsersList />;

// Composant principal de l'interface admin
const Admin = () => {
  const [activeTab, setActiveTab] = useState("users");

  const menuItems = [
    {
      key: "users",
      icon: <Users />,
      label: "Utilisateurs",
      component: <UsersListContainer />,
    },
    {
      key: "rdv",
      icon: <Calendar />,
      label: "Rendez-vous",
      component: <RdvManagement />,
    },
    {
      key: "stock",
      icon: <Box />,
      label: "Stock Articles",
      component: <StockManagement />,
    },
    {
      key: "blog",
      icon: <FileText />,
      label: "Blog",
      component: <BlogManagement />,
    },
    {
      key: "transactions",
      icon: <CreditCard />,
      label: "Transactions",
      component: <TransactionsList />,
    },
    {
      key: "companies",
      icon: <Building2 />,
      label: "Entreprises",
      component: <CompanyManagementContainer />,
    },
  ];

  return (
    <div className="admin-dashboard">
      <div className="sidebar">
        <div className="sidebar-header">
          <h1>Tableau de Bord Admin</h1>
        </div>
        <nav>
          {menuItems.map((item) => (
            <button
              key={item.key}
              className={`nav-item ${activeTab === item.key ? "active" : ""}`}
              onClick={() => setActiveTab(item.key)}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </div>

      <div className="main-content">
        {menuItems.find((item) => item.key === activeTab)?.component}
      </div>
    </div>
  );
};

export default Admin;
