import React from "react";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./App.css";
import Header from "./Components/Header/Header";
import Footer from "./Components/Footer";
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
import Contact from "./pages/contact/contact";
import Apropos from "./pages/Apropos/Apropos";
import ProfileCard from "./pages/ProfileCard/ProfileCard";
import EditProfile from "./pages/EditProfile/EditProfile";
import ChangePassword from "./pages/ChangePassword/ChangePassword";
import Shop from "./pages/Shop";
import ProductDetails from "./pages/ProductDetails/ProductDetails";
import Cart from "./pages/Cart/Cart";
import BlogDetails from "./pages/BlogDetails/BlogDetails";
import BlogSection from "./pages/BlogSection/BlogSection";
import Particulier from "./pages/Particulier/Particulier";
import EventsPage from "./pages/EventPage/EventsPage";
import CalendarPage from "./pages/CalendarPage/CalendarPage";
import SignUp from "./pages/SignUp/SignUp";
import EmailVerification from "./pages/EmailVerification/EmailVerification";
import Login from "./pages/Login/Login";
import ForgotPassword from "./pages/ForgetPassword/ForgetPassword";
import VerifyCode from "./pages/VerifyCode/VerifyCode";
import UserProfile from "./pages/UserProfile/UserProfile";
import Admin from "./pages/Admin/admin";
import Payment from "./pages/Payment/Payment";
import RefillShop from "./pages/RefillShop";
import RefillProductDetails from "./pages/RefillProductDetails/RefillProductDetails";
import RefillCart from "./pages/RefillCart/RefillCart";
import Packs from "./pages/Packs/Packs";
import DashboardUtilisateur from "./pages/DashboardUser/Utilisateur";
import FAQ from "./pages/FAQ/FAQ";
import Actions from "./pages/Actions/Actions";

function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleClick = () => {
    navigate("/404");
  };

  // Extend hideHeaderPaths to include signup and login
  const hideLayoutPaths = [
    "/signup",
    "/login",
    "/verifier",
    "/forget-password",
    "/verify-code",
    "/profile",
    "/EditProfile",
    "/ChangePassword",
  ];
  const shouldHideLayout = hideLayoutPaths.includes(location.pathname);

  return (
    <div className="App">
      {!shouldHideLayout && <Header />}

      <Routes>
        <Route
          path="/"
          element={
            <>
              <div className="sectionOne">
                <Slider />
                <h2 className="title">
                  <span style={{ color: "#39A848" }}>Colibris</span> organise la
                  collecte, en porte à porte, des déchets recyclables des
                  ménages et des entreprises.
                </h2>
                <button className="rezervez" onClick={handleClick}>
                  RESERVEZ UNE COLLECTE
                </button>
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
                      De la prise du RDV jusqu’à donner une nouvelle vie aux
                      déchets recyclables, tout le cycle est expliqué dans cette
                      section. Découvrez comment
                      <span style={{ fontWeight: "bold" }}> colibris</span> vous
                      aide à s’engager envers l’environnement.
                    </p>
                    <button onClick={handleClick}>
                      découvrez notre process
                    </button>
                  </div>
                  <img src={comment} alt="comment ça marche" />
                </div>

                <div className="sectionFive">
                  <img src={dechets} alt="déchets recy" />
                  <div className="textQA">
                    <h2>Mais, quels sont </h2>
                    <h2
                      style={{
                        fontFamily: "AmpleSoftBold",
                        marginBottom: "20px",
                      }}
                    >
                      LES DECHETS RECYCLABLES?
                    </h2>
                    <p id="a2">
                      <span style={{ fontWeight: "bold" }}> Colibris</span> vous
                      offre la possibilité de collecter vos déchets, mais pas
                      tous les déchets sont recyclables ! Découvrez dans cette
                      section la liste des produits à recycler et comment les
                      préparer pour le tri et la collecte à domicile ou au
                      bureau.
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
                      <span style={{ fontWeight: "bold" }}> Colibris </span>{" "}
                      pour vous offrir des réductions à l’achat de leurs
                      produits sur notre boutique en ligne. La livraison est
                      assurée et se fait lors de la collecte des déchets, bien
                      sûr.
                    </p>
                    <button onClick={() => navigate("/packs")}>
                      VISITEZ nos packs
                    </button>
                  </div>
                  <img src={enseignes} alt="enseignes" />
                </div>

                <div className="sectionSeven">
                  <h2 className="blogTitle">
                    Articles<span style={{ fontWeight: "bold" }}>Blog</span>
                  </h2>
                  <div className="blogContainer">
                    <div className="blogCard">
                      <img src={branding} alt="blog1" />
                      <h3>Nouveau branding</h3>
                      <p>
                        Pour plus de visibilité, de notoriété et de présence en
                        ligne et afin de consolider son image, la marque à
                        l’oiseau-mouche s’est offerte un rebranding bien étudié
                        et à l‘air du temps pour être toujours plus proche.
                      </p>
                      <a href="#">Lire la suite...</a>
                    </div>
                    <div className="blogCard">
                      <img src={mob} alt="blog2" />
                      <h3>Bientôt, l’app mobile !</h3>
                      <p>
                        Soucieuse de la qualité de son service de collecte,
                        colibris passe au digital. Bientôt, la prise de rdv de
                        collecte, l’achat à la boutique en ligne, le suivi en
                        temps réel du camion.
                      </p>
                      <a href="#">Lire la suite...</a>
                    </div>
                    <div className="blogCard">
                      <img src={collecte} alt="blog3" />
                      <h3>un jour de collecte</h3>
                      <p>
                        Embarquez avec Ala et Seif dans leur journée et leur
                        parcours de collecte porte à porte. Des ménages comme
                        des entreprises, l’engagement et le professionalisme de
                        nos collaborateurs sont indéniables.
                      </p>
                      <a href="#">Lire la suite...</a>
                    </div>
                  </div>
                </div>
              </div>
            </>
          }
        />

        <Route path="/404" element={<Error404 />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/Apropos" element={<Apropos />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/blog/:id" element={<BlogDetails />} />
        <Route path="/blogs" element={<BlogSection />} />
        <Route path="/particulier" element={<Particulier />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/verifier" element={<EmailVerification />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forget-password" element={<ForgotPassword />} />
        <Route path="/verify-code" element={<VerifyCode />} />
        <Route path="/ProfileCard" element={<ProfileCard />} />
        <Route path="/EditProfile" element={<EditProfile />} />
        <Route path="/ChangePassword" element={<ChangePassword />} />
        <Route path="/event" element={<EventsPage />} />
        <Route path="/profile" element={<UserProfile />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/payment" element={<Payment />} />
        <Route path="/refill-shop" element={<RefillShop />} />
        <Route path="/refill-product/:id" element={<RefillProductDetails />} />
        <Route path="/refill-cart" element={<RefillCart />} />
        <Route path="/packs" element={<Packs />} />
        <Route
          path="/Dashboard-Utilisateur"
          element={<DashboardUtilisateur />}
        />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/actions" element={<Actions />} />
      </Routes>

      {!shouldHideLayout && <Footer />}

      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop
        closeButton={true}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </div>
  );
}

export default App;
