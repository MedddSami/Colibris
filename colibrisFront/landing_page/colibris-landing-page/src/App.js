/*import React from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import "./App.css";
import Header from "./Components/Header";
import Footer from "./Components/Footer";
import "./fonts.css";
import Slider from "./Components/slider/slider";
import Statistics from "./Components/colibrisEnChiffres/Statistics";
import LogoSlider from "./Components/Logos/LogoSlider";
import comment from "./assets/images/comment ça marche.png";
import dechets from "./assets/images/déchets recy.png";
import enseignes from "./assets/images/enseignes.png";
import branding from "./assets/images/logo2.svg";
import mob from "./assets/images/new app soon.png";
import collecte from "./assets/images/imageC.jpg";
import Error404 from "./404/404"; 
import SignupPage from "./pages/SignupPage";

function App() {
  const navigate = useNavigate();
  const handleClick = () => {
    navigate('/404');
  };

  return (
    <div className="App">
      <Header />
      <Routes>
        <Route path="/" element={
          <>
            <div className="sectionOne">
              <Slider />
              <h2 className="title">
                <span style={{ color: "#39A848" }}>Colibris</span> organise la
                collecte, en porte à porte, des déchets recyclables des ménages et des
                entreprises.
              </h2>
              <button className="rezervez" onClick={handleClick}>RESERVEZ UNE COLLECTE</button>
            </div>
            <div className="sectionTwo">
              <Statistics />
            </div>
            <div className="sectionThree">
              <LogoSlider />
            </div>
            <div className="fard">
            <div className="sectionFour">
              <div className="textQA">
                <h2>Comment ça MARCHE ?</h2>
                <p id="a1">
                  De la prise du RDV jusqu’à donner une nouvelle vie aux déchets
                  recyclables, tout le cycle est expliqué dans cette section.
                  Découvrez comment
                  <span style={{ fontWeight: "bold" }}> colibris</span> vous aide à
                  s’engager envers l’environnement.
                </p>
                <button onClick={handleClick}>découvrez notre process</button>
              </div>
              <img src={comment} alt="comment ça marche" />
            </div>
            <div className="sectionFive">
              <img src={dechets} alt="déchets recy" />
              <div className="textQA">
                <h2>Mais, quels sont </h2>
                <h2 style={{ fontFamily: "AmpleSoftBold", marginBottom: "20px" }}>
                  LES DECHETS RECYCLABLES?
                </h2>
                <p id="a2">
                  <span style={{ fontWeight: "bold" }}> Colibris</span> vous offre la
                  possibilité de collecter vos déchets, mais pas tous les déchets sont
                  recyclables ! Découvrez dans cette section la liste des produits à
                  recycler et comment les préparer pour le tri et la collecte à
                  domicile ou au bureau.
                </p>
                <button onClick={handleClick}>en savoir plus</button>
              </div>
            </div>
            <div className="sectionSix">
              <div className="textQA">
                <h2>S’engager en</h2>
                <h3>se faisant plaisir !</h3>
                <p id="a3">
                  Des enseignes engagées sont partenaires avec{" "}
                  <span style={{ fontWeight: "bold" }}> Colibris </span> pour vous
                  offrir des réductions à l’achat de leurs produits sur notre boutique
                  en ligne. La livraison est assurée et se fait lors de la collecte
                  des déchets, bien sûr.
                </p>
                <button onClick={handleClick}>VISITEZ notre boutique</button>
              </div>
              <img src={enseignes} alt="enseignes" />
            </div>
            <div className="sectionSeven">
              <h2 className="blogTitle">
                Articles<span style={{ fontWeight: "bold" }}>Blog</span>
              </h2>
              <div className="blogContainer">
                <div id="c1" className="blogCard">
                  <img src={branding} alt="blog1" />
                  <h3 id="t1">Nouveau branding</h3>
                  <p id="p1">
                    Pour plus de visibilité, de notoriété et de présence en ligne et
                    afin de consolider son image, la marque à l’oiseau-mouche s’est
                    offerte un rebranding bien étudié et à l‘air du temps pour être
                    toujours plus proche.
                  </p>
                  <a href="#">Lire la suite...</a>
                </div>
                <div className="blogCard">
                  <img src={mob} alt="blog2" />
                  <h3>Bientôt, l’app mobile !</h3>
                  <p id="a4">
                    Soucieuse de la qualité de son service de collecte, colibris passe
                    au digital. Bientôt, la prise de rdv de collecte, l’achat à la
                    boutique en ligne, le suivi en temps réel du camion.
                  </p>
                  <a href="#">Lire la suite...</a>
                </div>
                <div className="blogCard">
                  <img src={collecte} alt="blog3" id="im" />
                  <h3>un jour de collecte</h3>
                  <p id="a5">
                    Embarquez avec Ala et Seif dans leur journée et leur parcours de
                    collecte porte à porte. Des ménages comme des entreprises,
                    l’engagement et le professionalisme de nos collaborateurs sont
                    indéniables.
                  </p>
                  <a href="#">Lire la suite...</a>
                </div>
              </div>
            </div>
            </div>
          </>
        } />
        <Route path="/404" element={<Error404 />} />
        <Route path="/signup" component={<SignupPage/>} />
      </Routes>
      <Footer />
    </div>
  );
}

export default App;*/

import React from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import "./App.css";
import Header from "./Components/Header";
import Footer from "./Components/Footer";
import "./fonts.css";
import Slider from "./Components/slider/slider";
import Statistics from "./Components/colibrisEnChiffres/Statistics";
import LogoSlider from "./Components/Logos/LogoSlider";
import comment from "./assets/images/comment ça marche.png";
import dechets from "./assets/images/déchets recy.png";
import enseignes from "./assets/images/enseignes.png";
import branding from "./assets/images/logo2.svg";
import mob from "./assets/images/new app soon.png";
import collecte from "./assets/images/imageC.jpg";
import Error404 from "./404/404";
import SignupPage from "./pages/SignupPage";
import Contact from "./Components//contact/contact";

function App() {
  const navigate = useNavigate();
  const handleClick = () => {
    navigate('/404');
  };

  return (
    <div className="App">
      <Header />
      <Routes>
        <Route path="/" element={
          <>
            <div className="sectionOne">
              <Slider />
              <h2 className="title">
                <span style={{ color: "#39A848" }}>Colibris</span> organise la
                collecte, en porte à porte, des déchets recyclables des ménages et des
                entreprises.
              </h2>
              <button className="rezervez" onClick={handleClick}>RESERVEZ UNE COLLECTE</button>
            </div>
            <div className="sectionTwo">
              <Statistics />
            </div>
            <div className="sectionThree">
              <LogoSlider />
            </div>
            <div className="fard">
            <div className="sectionFour">
              <div className="textQA">
                <h2>Comment ça MARCHE ?</h2>
                <p id="a1">
                  De la prise du RDV jusqu’à donner une nouvelle vie aux déchets
                  recyclables, tout le cycle est expliqué dans cette section.
                  Découvrez comment
                  <span style={{ fontWeight: "bold" }}> colibris</span> vous aide à
                  s’engager envers l’environnement.
                </p>
                <button onClick={handleClick}>découvrez notre process</button>
              </div>
              <img src={comment} alt="comment ça marche" />
            </div>
            <div className="sectionFive">
              <img src={dechets} alt="déchets recy" />
              <div className="textQA">
                <h2>Mais, quels sont </h2>
                <h2 style={{ fontFamily: "AmpleSoftBold", marginBottom: "20px" }}>
                  LES DECHETS RECYCLABLES?
                </h2>
                <p id="a2">
                  <span style={{ fontWeight: "bold" }}> Colibris</span> vous offre la
                  possibilité de collecter vos déchets, mais pas tous les déchets sont
                  recyclables ! Découvrez dans cette section la liste des produits à
                  recycler et comment les préparer pour le tri et la collecte à
                  domicile ou au bureau.
                </p>
                <button onClick={handleClick}>en savoir plus</button>
              </div>
            </div>
            <div className="sectionSix">
              <div className="textQA">
                <h2>S’engager en</h2>
                <h3>se faisant plaisir !</h3>
                <p id="a3">
                  Des enseignes engagées sont partenaires avec{" "}
                  <span style={{ fontWeight: "bold" }}> Colibris </span> pour vous
                  offrir des réductions à l’achat de leurs produits sur notre boutique
                  en ligne. La livraison est assurée et se fait lors de la collecte
                  des déchets, bien sûr.
                </p>
                <button onClick={handleClick}>VISITEZ notre boutique</button>
              </div>
              <img src={enseignes} alt="enseignes" />
            </div>
            <div className="sectionSeven">
              <h2 className="blogTitle">
                Articles<span style={{ fontWeight: "bold" }}>Blog</span>
              </h2>
              <div className="blogContainer">
                <div id="c1" className="blogCard">
                  <img src={branding} alt="blog1" />
                  <h3 id="t1">Nouveau branding</h3>
                  <p id="p1">
                    Pour plus de visibilité, de notoriété et de présence en ligne et
                    afin de consolider son image, la marque à l’oiseau-mouche s’est
                    offerte un rebranding bien étudié et à l‘air du temps pour être
                    toujours plus proche.
                  </p>
                  <a href="#">Lire la suite...</a>
                </div>
                <div className="blogCard">
                  <img src={mob} alt="blog2" />
                  <h3>Bientôt, l’app mobile !</h3>
                  <p id="a4">
                    Soucieuse de la qualité de son service de collecte, colibris passe
                    au digital. Bientôt, la prise de rdv de collecte, l’achat à la
                    boutique en ligne, le suivi en temps réel du camion.
                  </p>
                  <a href="#">Lire la suite...</a>
                </div>
                <div className="blogCard">
                  <img src={collecte} alt="blog3" id="im" />
                  <h3>un jour de collecte</h3>
                  <p id="a5">
                    Embarquez avec Ala et Seif dans leur journée et leur parcours de
                    collecte porte à porte. Des ménages comme des entreprises,
                    l’engagement et le professionalisme de nos collaborateurs sont
                    indéniables.
                  </p>
                  <a href="#">Lire la suite...</a>
                </div>
              </div>
            </div>
            </div>
          </>
        } />
        <Route path="/404" element={<Error404 />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/contact" element={<Contact />} />
      </Routes>
      <Footer />
    </div>
  );
}

export default App;


