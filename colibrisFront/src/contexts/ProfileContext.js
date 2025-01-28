import React, { createContext, useContext, useState } from "react";

// Création du contexte
const ProfileContext = createContext();

export const useProfile = () => useContext(ProfileContext);

export const ProfileProvider = ({ children }) => {
  // Chargement des données depuis localStorage si elles existent
  const [profileData, setProfileData] = useState(() => {
    const savedProfileData = localStorage.getItem("profileData");
    return savedProfileData ? JSON.parse(savedProfileData) : {
      firstName: "Mohamed",
      lastName: "Mohamed",
      email: "Mohamed@gmail.com",
      phoneNumber: "+216 22 222 222",
      address: "El Manar 1 Tunis",
      occupation: "Developer",
      dateOfBirth: "1990-01-01",
      profileTag: "Individual",
      profileImage: "https://th.bing.com/th/id/OIP.tjUOUBGnthmW762mbRAFdQHaE8?rs=1&pid=ImgDetMain", // Image par défaut
    };
  });

  // Fonction pour mettre à jour les données du profil
  const updateProfileData = (newProfileData) => {
    setProfileData(newProfileData);
    localStorage.setItem("profileData", JSON.stringify(newProfileData)); // Sauvegarde dans localStorage
  };

  return (
    <ProfileContext.Provider value={{ profileData, setProfileData: updateProfileData }}>
      {children}
    </ProfileContext.Provider>
  );
};
