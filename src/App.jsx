import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { QuoteCartProvider } from "./context/QuoteCartContext";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import Home from "./components/pages/Home.jsx";
import GetQuote from "./components/pages/GetQuote.jsx";
import CartPage from "./components/pages/CartPage.jsx";
import SpareParts from "./components/pages/spareparts/SpareParts.jsx";
import MachineProducts from "./components/pages/products/Products.jsx";
import ProductDetails from "./components/pages/spareparts/ProductDetails.jsx";
import Products from "./components/pages/spareparts/Products3.jsx";
import AdminLayout from "./admin/AdminLayout.jsx";
import Dashboard from "./admin/Dashboard.jsx";
import Categories from "./admin/Categories.jsx";
import SparePartsManagement from "./admin/Products2.jsx";
import Inquiry from "./admin/Inquiry.jsx";
import QuoteRequests from "./admin/QuoteRequests.jsx";
import SparePartsUploader from "./admin/SparePartsUploader.jsx";
import AdminLogin from "./components/login.jsx";
import CustomerLoginPage from "./components/auth/CustomerLoginPage.jsx";
import { ForgotPassword, ResetPassword } from "./components/auth/PasswordRecovery.jsx";
import AdminProtectedRoute from "./admin/AdminProtectedRoute.jsx";
import UserManagement from "./admin/UserManagement.jsx";
import UserProtectedRoute from "./user/UserProtectedRoute.jsx";
import UserDashboard from "./user/UserDashboard.jsx";
import Catalog from "./components/catalog.jsx";
import "./components/UnifiedTheme.css";

function HashScroll() {
  const location = useLocation();
  useEffect(() => {
    if (!location.hash || location.pathname.includes("reset-password")) return;
    const scrollToHash = () => {
      const target = document.querySelector(location.hash);
      if (!target) return;
      const navbarHeight = document.querySelector(".navbar-container-outer")?.offsetHeight || 0;
      const targetTop = target.getBoundingClientRect().top + window.scrollY - navbarHeight;
      window.scrollTo({ top: targetTop, behavior: "smooth" });
    };
    const timer = window.setTimeout(scrollToHash, 40);
    return () => window.clearTimeout(timer);
  }, [location.pathname, location.hash]);
  return null;
}

function AppShell() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith("/admin");
  const isUser = location.pathname === "/user";
  const isStandaloneAuth = ["/login", "/forgot-password", "/reset-password"].includes(location.pathname);

  return (
    <>
      {!isAdmin && !isUser && !isStandaloneAuth && <Navbar />}
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/get-quote" element={<GetQuote />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/login" element={<CustomerLoginPage />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/products" element={<MachineProducts />} />
          <Route path="/products/:categorySlug" element={<Products type="machine" />} />
          <Route path="/products/:categorySlug/:productSlug" element={<ProductDetails type="machine" />} />
          {/* Spare Parts */}
          <Route path="/spare-parts" element={<SpareParts />} />
          <Route path="/spare-parts/:categorySlug" element={<Products />} />
          <Route path="/spare-parts/:categorySlug/:productSlug" element={<ProductDetails />} />
          {/* Admin */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/setup" element={<AdminLogin />} />
          <Route path="/admin/forgot-password" element={<ForgotPassword audience="admin" />} />
          <Route path="/admin/reset-password" element={<ResetPassword audience="admin" />} />
          <Route path="/admin/portal-forgot-password" element={<ForgotPassword audience="portal" />} />
          <Route path="/admin/portal-reset-password" element={<ResetPassword audience="portal" />} />
          <Route path="/admin" element={<AdminProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="categories" element={<Categories />} />
              <Route path="products" element={<SparePartsManagement />} />
              <Route path="inquiries" element={<Inquiry />} />
              <Route path="quote-requests" element={<QuoteRequests />} />
              <Route path="spare-parts-uploader" element={<SparePartsUploader />} />
              <Route path="users" element={<UserManagement />} />
            </Route>
          </Route>
          <Route path="/user" element={<UserProtectedRoute />}>
            <Route index element={<UserDashboard />} />
          </Route>
          <Route path="/catalog" element={<Catalog />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      {!isAdmin && !isUser && !isStandaloneAuth && <Footer />}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <QuoteCartProvider>
            <HashScroll />
            <AppShell />
          </QuoteCartProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
