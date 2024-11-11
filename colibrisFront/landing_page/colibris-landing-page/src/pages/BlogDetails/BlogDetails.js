import React, { useState } from "react";
import "./BlogDetails.css"; // Assurez-vous d'importer le fichier CSS ici
const imageC = require("../../assets/images/blog1.jpg");
const plage = require("../../assets/images/plage.avif");

const BlogDetails = () => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleContent = () => setIsOpen(!isOpen);

  const blog = {
    title: "Titre",
    description:
      "Ceci est la description du blog. Cette description sera toujours visible.",
    image: imageC,
    content:
      'Voici le contenu complet du blog. Ce contenu sera révélé quand vous cliquez sur "Voir plus".Voici le contenu complet du blog. Ce contenu sera révélé quand vous cliquez sur "Voir plus".Voici le contenu complet du blog. Ce contenu sera révélé quand vous cliquez sur "Voir plus".Voici le contenu complet du blog. Ce contenu sera révélé quand vous cliquez sur "Voir plus".Voici le contenu complet du blog. Ce contenu sera révélé quand vous cliquez sur "Voir plus".Voici le contenu complet du blog. Ce contenu sera révélé quand vous cliquez sur "Voir plus".Voici le contenu complet du blog. Ce contenu sera révélé quand vous cliquez sur "Voir plus" Voici plus de texte pour rendre le contenu plus long et simuler un véritable blog.',
  };

  const otherBlogs = [
    {
      title:
        "The Impact of Technology on the Workplace : How Technology is Changing",
      date: "2024-11-01",
      image: plage,
    },
    {
      title:
        "The Impact of Technology on the Workplace : How Technology is Changing",
      date: "2024-11-02",
      image: plage,
    },
    {
      title:
        "The Impact of Technology on the Workplace : How Technology is Changing",
      date: "2024-11-03",
      image: plage,
    },
    {
      title:
        "The Impact of Technology on the Workplace : How Technology is Changing",
      date: "2024-11-04",
      image: plage,
    },
    {
      title:
        "The Impact of Technology on the Workplace : How Technology is Changing",
      date: "2024-11-05",
      image: plage,
    },
    {
      title:
        "The Impact of Technology on the Workplace : How Technology is Changing",
      date: "2024-11-06",
      image: plage,
    },
  ];

  return (
    <div className="blog-details">
      {/* Première partie */}
      <h2>{blog.title}</h2>
      <p>{blog.description}</p>
      <img src={blog.image} alt={blog.title} />
      <p className={`blog-content ${isOpen ? "open" : "closed"}`}>
        {isOpen ? blog.content : blog.content.slice(0, 150) + "..."}
      </p>
      <button className="btn-view-more" onClick={toggleContent}>
        {isOpen ? "Voir moins" : "Voir plus"}
      </button>

      {/* Deuxième partie : affichage des autres blogs */}
      <div className="other-blogs">
        <div className="blog-grid">
          {otherBlogs.map((otherBlog, index) => (
            <div key={index} className="blog-card">
              <img src={otherBlog.image} alt={otherBlog.title} />
              <h4>{otherBlog.title}</h4>
              <p>{otherBlog.date}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BlogDetails;
