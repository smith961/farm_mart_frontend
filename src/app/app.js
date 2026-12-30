import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';
import Home from '../pages/Home';
import AboutUs from '../pages/AboutUs';
import Store from '../pages/Store';
import ListingDetail from '../pages/ListingDetail';
import FarmProfile from '../pages/FarmProfile';
import ContactUs from '../pages/ContactUs';
import Login from '../pages/auth/Login';
import Signup from '../pages/auth/Signup';
import FarmerDashboard from '../pages/FarmerDashboard';
import AdminDashboard from '../components/admin/Dashboard';

function RouteScroll() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

const App = () => {
  return (
    <Router>
      <Header />
      <RouteScroll />
      <main id="main-content" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="aboutus" element={<AboutUs />} />
          <Route path="store" element={<Store />} />
          <Route path="store/:listingId" element={<ListingDetail />} />
          <Route path="farms/:farmId" element={<FarmProfile />} />
          <Route path="contactus" element={<ContactUs />} />
          <Route path="login" element={<Login />} />
          <Route path="signup" element={<Signup />} />
          <Route path="dashboard" element={<FarmerDashboard />} />
          <Route path="admin" element={<AdminDashboard />} />
        </Routes>
      </main>
      <Footer />
    </Router >
  );
};

export default App;
