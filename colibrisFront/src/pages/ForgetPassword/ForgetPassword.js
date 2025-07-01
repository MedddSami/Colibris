import React, { useState } from "react";
import { FaEnvelope } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import "./ForgotPassword.css";
import { forgetPassword } from "../../Api/auth";
import logo1 from "../../assets/images/logo1.png";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(
        "http://localhost:5001/reg-auth/send-reset-code",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.msg || "Something went wrong");
      }

      alert("Reset code sent to your email");
      navigate("/verify-code");
    } catch (error) {
      console.error("Failed to send reset code:", error);
      alert(error.message);
    }
  };

  return (
    <div className="container">
      <div className="left-section">
        <div className="logo-container">
          <img src={logo1} alt="Logo" className="logo" />
        </div>
        <div className="text-container">
          <h2>Rejoignez la communauté</h2>
          <p>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec
            sollicitudin. Lorem ipsum dolor sit amet, consectetur adipiscing
            elit. Donec sollicitudin. Lorem ipsum dolor sit amet, consectetur
            adipiscing elit. Donec sollicitudin.
          </p>
        </div>
      </div>
      <div className="right-section">
        <h2>Mot de passe oublié ?</h2>
        <p>
          <span>Entrez votre email et réinitialisez</span>
          <br />
          <span>votre mot de passe</span>
        </p>
        <form id="forget-pass-form" onSubmit={handleSubmit}>
          <div className="input-container-forget-password">
            <label htmlFor="email">Email</label>
            <FaEnvelope className="icon2" />
            <input
              className="input-forget-password"
              id="email"
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <button className="button" type="submit">
            Envoyer le code de réinitialisation
          </button>
        </form>
        <div className="reset-link">
          <p>Code de réinitialisation non envoyé ?</p>
          <a href="/forget-password">Essayez à nouveau !</a>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
