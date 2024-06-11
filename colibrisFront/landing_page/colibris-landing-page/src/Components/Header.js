import React from 'react';

const Header = () => {
  return (
    <header>
      <nav>
        <div className="logo">
          <img src="./images/logo1.png" alt="Colibris Logo" />
        </div>
        <ul>
          <li><a href="/">Accueil</a></li>
          <li><a href="/about">Qui sommes-nous?</a></li>
          <li><a href="/individuals">Particuliers</a></li>
          <li><a href="/business">Entreprises</a></li>
          <li><a href="/blog">Blog</a></li>
          <li><a href="/contact">Contact</a></li>
        </ul>
        <button className="login-button">Se connecter</button>
      </nav>
    </header>
  );
};

export default Header;
