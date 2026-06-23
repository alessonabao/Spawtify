import { Routes, Route } from "react-router-dom";
import NavBar from "./components/NavBar";
import HomePage from "./pages/HomePage";
import SignUp from "./pages/SignUp";
import AnimalPage from "./pages/AnimalPage";
import Login from "./pages/Login";
import ResetPage from "./pages/ResetPage";
import EditAnimalPage from "./pages/EditAnimalPage";
import Footer from "./components/Footer";
import ProfilePage from "./pages/ProfilePage";
import SpotPage from "./pages/SpotPage";
import PageNotFound from "./pages/PageNotFound";

function App() {
  return (
    <>
      <div>
        <NavBar />
        <Routes>
          <Route path='/' element={<HomePage />} />
          <Route path='/login' element={<Login />} />
          <Route path='/animals' element={<AnimalPage />} />
          <Route path='/profile' element={<ProfilePage />} />
          <Route path='/signup' element={<SignUp />} />
          <Route path='/reset' element={<ResetPage />} />
          <Route path='/animals/new' element={<EditAnimalPage />} />
          <Route path='/animals/:id/edit' element={<EditAnimalPage />} />
          <Route path='/spot' element={<SpotPage />} />
          <Route path="*" element={<PageNotFound />}/>
        </Routes>
        <Footer />  
      </div> 
    </>
  );
}

export default App;