import React, { useState } from "react";
import "./FAQ.css";
import { FaQuestionCircle, FaChevronDown, FaChevronUp } from "react-icons/fa";

const FAQ = () => {
  const [activeIndex, setActiveIndex] = useState(null);

  const toggleFAQ = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  const faqData = [
    {
      question: "Comment fonctionne la collecte des déchets avec Colibris ?",
      answer:
        "Colibris organise la collecte porte-à-porte des déchets recyclables pour les ménages et les entreprises. Vous pouvez prendre un rendez-vous via notre plateforme, et nos équipes se chargent de collecter vos déchets recyclables à l'heure convenue. Les déchets sont ensuite triés et envoyés vers des centres de recyclage appropriés.",
    },
    {
      question: "Quels types de déchets sont acceptés ?",
      answer:
        "Nous collectons les déchets recyclables tels que le papier, le carton, le plastique, le verre, et les métaux. Veuillez consulter notre section 'Déchets Recyclables' pour une liste complète et des instructions sur la préparation des déchets avant la collecte.",
    },
    {
      question: "Comment puis-je réserver une collecte ?",
      answer:
        "Vous pouvez réserver une collecte directement sur notre site web ou via notre application mobile (bientôt disponible). Connectez-vous à votre compte, choisissez une date et une heure, et confirmez votre rendez-vous. Vous recevrez une confirmation par e-mail.",
    },
    {
      question: "Quels sont les avantages de la boutique en ligne Colibris ?",
      answer:
        "Notre boutique en ligne propose des produits éco-responsables de partenaires engagés. Chaque achat soutient des initiatives durables, et la livraison est effectuée lors de la collecte de vos déchets, réduisant ainsi l'empreinte carbone.",
    },
    {
      question:
        "Que faire si j'ai un problème avec ma commande ou ma collecte ?",
      answer:
        "Pour tout problème, contactez notre équipe via le formulaire de contact sur la page 'Contactez-nous' ou par téléphone au (+216) 58 330 734. Nous répondrons dans les plus brefs délais pour résoudre votre souci.",
    },
    {
      question: "Comment puis-je suivre l'état de ma collecte ?",
      answer:
        "Une fois votre rendez-vous confirmé, vous recevrez des notifications par e-mail ou via notre application mobile (bientôt disponible) pour suivre l'état de votre collecte en temps réel.",
    },
    {
      question: "Colibris est-il disponible dans ma région ?",
      answer:
        "Actuellement, nos services sont disponibles à Tunis et dans certaines régions environnantes. Contactez-nous pour vérifier si votre adresse est couverte ou pour demander une extension de nos services.",
    },
  ];

  return (
    <div className="faq-main-container">
      <div className="faq-page-header">
        <h1 className="faq-page-title">Foire aux Questions</h1>
        <p className="faq-page-subtitle">
          Trouvez des réponses à vos questions sur nos services.
        </p>
      </div>

      <div className="faq-content">
        {faqData.map((faq, index) => (
          <div
            key={index}
            className={`faq-item ${activeIndex === index ? "active" : ""}`}
            onClick={() => toggleFAQ(index)}
          >
            <div className="faq-question">
              <FaQuestionCircle className="faq-icon" />
              <h3>{faq.question}</h3>
              {activeIndex === index ? (
                <FaChevronUp className="faq-toggle-icon" />
              ) : (
                <FaChevronDown className="faq-toggle-icon" />
              )}
            </div>
            <div
              className={`faq-answer ${activeIndex === index ? "open" : ""}`}
            >
              <p>{faq.answer}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FAQ;
