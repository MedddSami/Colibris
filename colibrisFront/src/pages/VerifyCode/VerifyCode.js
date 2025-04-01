import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaEnvelope, FaLock } from "react-icons/fa";
import "./VerifyCode.css";
import { verifyResetCode } from "../../Api/auth";
import logo1 from "../../assets/images/logo1.png";

const VerifyCode = () => {
  const [code, setCode] = useState(""); // Store the code as a single string
  const [email, setEmail] = useState(""); // Assuming email is required
  const [newPassword, setNewPassword] = useState(""); // Assuming a new password is required
  const navigate = useNavigate();

  const handleChange = (e) => {
    const inputValue = e.target.value.replace(/[^0-9]/g, ""); // Allow only numeric values
    if (inputValue.length <= 6) {
      setCode(inputValue);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(
        "http://localhost:5001/reg-auth/verify-reset-code",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, resetCode: code, newPassword }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.msg || "Invalid reset code");
      }

      alert("Password reset successfully");
      navigate("/login");
    } catch (error) {
      console.error("Verification failed:", error);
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
        <h2>Vous avez le code ?</h2>
        <p>Entrez-le ici !</p>
        <form className="code-form" onSubmit={handleSubmit}>
          <div className="input-container">
            <FaEnvelope className="icon" />

            <input
              id="email"
              type="email"
              placeholder="Email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="input-container">
            <FaLock className="icon" />
            <input
              id="newPassword"
              type="password"
              placeholder="Nouveau mot de passe"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>

          <div className="input-container">
            <input
              id="code"
              type="text"
              maxLength="6"
              placeholder="Code (6 chiffres)"
              required
              value={code}
              onChange={handleChange}
            />
          </div>

          {/* Submit button */}
          <div className="button-container">
            <button className="reset-button">Suivant</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VerifyCode;
