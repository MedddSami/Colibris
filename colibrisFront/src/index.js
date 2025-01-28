import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import { Provider } from "react-redux";
import { store } from "./redux";
import App from "./App";
import { BrowserRouter } from "react-router-dom";
import { ProfileProvider } from "./contexts/ProfileContext";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <BrowserRouter>
  <ProfileProvider>
    <Provider store={store}>
      <React.StrictMode>
        <App />
      </React.StrictMode>
    </Provider>
    </ProfileProvider>
  </BrowserRouter>
);
