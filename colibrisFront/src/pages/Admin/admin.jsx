import React, { useState } from "react";
import {
  Users,
  Calendar,
  Box,
  FileText,
  CreditCard,
  Building2,
  Droplet,
  Package,
  BarChart2,
  Heart,
  Award
} from "lucide-react";
import "./admin.css";
import UsersList from "./userList/userList";
import CompanyManagement from "./CompanyManagement/companyManagement";
import RdvManagement from "./rdvManagement/rdvManagement";
import BlogManagement from "./BlogManagement/BlogManagement";
import StockManagement from "./stockManagement/stockManagement";
import RefillStockManagement from "./RefillStockManagement/RefillStockManagement";
import TransactionsList from "./transactionsList/transactionsList";
import PackManagement from "./PackManagement/PackManagement";
import OrdersManagement from "./OrdersManagement/OrdersManagement";
import RefillOrdersManagement from "./RefillOrderManagement/RefillOrdersManagement";
import ChiffreManagement from "./ChiffreManagement/ChiffreManagement";
import ActionsManagement from "./ActionsManagement/ActionsManagement";
import BadgeManagement from "./BadgeManagement/BadgeManagement";
import MetricsManagement from "./MetricsManagement/MetricsManagement";

const BlogManagementContainer = () => <BlogManagement />;
const CompanyManagementContainer = () => <CompanyManagement />;
const UsersListContainer = () => <UsersList />;
const RefillStockManagementContainer = () => <RefillStockManagement />;
const PackManagementContainer = () => <PackManagement />;
const RefillOrdersManagementContainer = () => <RefillOrdersManagement />;

const Admin = () => {
  const [activeTab, setActiveTab] = useState("metrics");

  const menuItems = [
    {
      key: 'metrics',
      icon: <BarChart2 />,
      label: 'KPIs',
      component: <MetricsManagement />
    },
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
      key: "refill-stock",
      icon: <Droplet />,
      label: "Refill Stock",
      component: <RefillStockManagementContainer />,
    },
    {
      key: "packs",
      icon: <Package />,
      label: "Packs",
      component: <PackManagementContainer />,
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
    {
      key: "orders",
      icon: <Package />,
      label: "Commandes Shop",
      component: <OrdersManagement />,
    },
    {
      key: "refill-orders",
      icon: <Droplet />,
      label: "Commandes Refill",
      component: <RefillOrdersManagementContainer />,
    },
    {
      key: "chiffre",
      icon: <BarChart2 />,
      label: "Chiffre d'Affaires",
      component: <ChiffreManagement />,
    },
    {
      key: "actions",
      icon: <Heart />,
      label: "Actions",
      component: <ActionsManagement />,
    },
    {
      key: "badges",
      icon: <Award />,
      label: "Badges",
      component: <BadgeManagement />,
    },
  ];

  return (
    <div className="admin-dashboard">
      <div className="admin-dashboard__sidebar">
        <div className="admin-dashboard__sidebar-header">
          <h1>Tableau de Bord Admin</h1>
        </div>
        <nav className="admin-dashboard__sidebar-nav">
          {menuItems.map((item) => (
            <button
              key={item.key}
              className={`admin-dashboard__nav-item ${activeTab === item.key ? "admin-dashboard__nav-item--active" : ""}`}
              onClick={() => setActiveTab(item.key)}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </div>

      <div className="admin-dashboard__main-content">
        {menuItems.find((item) => item.key === activeTab)?.component}
      </div>
    </div>
  );
};

export default Admin;