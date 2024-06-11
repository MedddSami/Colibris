import React from 'react';
import Header from './Components/Header';
import Footer from './Components/Footer';
import './styles.css';


const App = () => {
  return (
    <div className="App">
      <Header />
      <main>
        <section className="hero">
          <h1>Votre engagement change des vies et sauve la planète</h1>
          <button>Apprendre plus</button>
        </section>

        <section className="statistics">
          <div className="stat">
            <h2>21,000</h2>
            <p>Pickups</p>
          </div>
          <div className="stat">
            <h2>380 tonnes</h2>
            <p>Quantités</p>
          </div>
          <div className="stat">
            <h2>~3000</h2>
            <p>Ménages engagés</p>
          </div>
          <div className="stat">
            <h2>34</h2>
            <p>Entreprises engagées</p>
          </div>
          <div className="stat">
            <h2>~70%</h2>
            <p>Taux de recyclage</p>
          </div>
        </section>

        <section className="partners">
          <h2>Nous partageons les mêmes valeurs et la même vision</h2>
          <div className="partner-logos">
            <img src="Dossier Site Web Colibris\Logos stés carousel\A_table-removebg-preview.png" alt="Talan Logo" />
            <img src="C:\Users\ASUS X515 I5\Desktop\Dossier Site Web Colibris\Logos stés carousel\Access_now-removebg-preview.png" alt="SVR Logo" />
            <img src="C:\Users\ASUS X515 I5\Desktop\Dossier Site Web Colibris\Logos stés carousel\Advancia-removebg-preview.png" alt="PwC Logo" />
            <img src="C:\Users\ASUS X515 I5\Desktop\Dossier Site Web Colibris\Logos stés carousel\ADVI-removebg-preview.png" alt="EY Logo" />
            <img src="C:\Users\ASUS X515 I5\Desktop\Dossier Site Web Colibris\Logos stés carousel\ADVI-removebg-preview.png" alt="Adiyat Logo" />
          </div>
        </section>

        <section className="how-it-works">
          <h2>Comment ça marche ?</h2>
          <p>De la prise du RDV jusqu'à donner une nouvelle vie aux déchets recyclables, tout le cycle est expliqué dans cette section. Découvrez comment colibris vous aide à s'engager envers l'environnement.</p>
          <button>Découvrez notre process</button>
        </section>

        <section className="recyclable-waste">
          <h2>Mais, quels sont les déchets recyclables ?</h2>
          <p>Colibris vous offre la possibilité de collecter vos déchets, mais pas tous les déchets sont recyclables ! Découvrez dans cette section la liste des produits à recycler et comment les préparer pour le tri et la collecte à domicile ou au bureau.</p>
          <button>En savoir plus</button>
        </section>

        <section className="blog">
          <h2>Articles Blog</h2>
          <div className="blog-articles">
            <article>
              <h3>Nouveau Branding</h3>
              <p>Pour plus de visibilité, de notoriété et de présence en ligne et afin de consolider son image, la marque à l'oiseau-mouche s'est offerte un rebranding bien étudié et à l'air du temps pour être toujours plus proche de ses clients engagés.</p>
              <a href="/blog/branding">Lire la suite...</a>
            </article>
            <article>
              <h3>Bientôt, l'app mobile !</h3>
              <p>Soucieuse de la qualité de son service de collecte, colibris passe au digital. Bientôt, la prise de rdv de collecte, l'achat à la boutique en ligne, le suivi en temps réel du camion et bien d'autres fonctionnalités se feront par le biais d'une application mobile.</p>
              <a href="/blog/app-mobile">Lire la suite...</a>
            </article>
            <article>
              <h3>Un jour de collecte</h3>
              <p>Embarquez avec Ale et Seif dans leur journée et leur parcours de collecte porte à porte. Des ménages comme des entreprises, l'engagement et le professionnalisme de nos collaborateurs sont indéniables.</p>
              <a href="/blog/collecte">Lire la suite...</a>
            </article>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default App;
