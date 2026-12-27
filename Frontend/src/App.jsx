import Home from "./pages/Home";
import Cart from "./pages/Cart";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import Myaccount from "./pages/Myaccount";
import { RouterProvider, createBrowserRouter, Outlet } from "react-router-dom";
import Announcement from "./components/Announcement";
import AnalyticsProvider from "./components/AnalyticsProvider";
import Product from "./pages/Product";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProductList from "./pages/ProductList";
import Order from "./pages/Order";
import { useSelector } from "react-redux";
import Timetable from "./pages/Timetable";
import ScrollToTop from "./components/ScrollToTop";
import Packages from "./pages/Package";
import BundleDetail from "./pages/PackageDetailedPage";
import SkinClinic from "./pages/Clinic";
import About from "./pages/About";
import FAQ from "./pages/FAQ";
import Shipping from "./pages/Shipping";
import Returns from "./pages/Returns";
import ContactUs from "./pages/Contact";
import SkinGuide from "./pages/SkinGuide";
import ConditionDetail from "./pages/ConditionDetail";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfUse from "./pages/TermsOfUse";
import FloatingWhatsApp from "./components/FloatingWhatsApp";

function App() {
  const user = useSelector((state) => state.user);
  
  const Layout = () => {
    return (

        <div>
          <ScrollToTop />
          <Navbar />
          <Outlet />
          <Footer />
          <FloatingWhatsApp />
        </div>

    );
  };

  const router = createBrowserRouter([
    {
      path: "/",
      element: <Layout />,
      children: [
        {
          path: "/",
          element: <Home />,
        },
        {
          path: "/cart",
          element: <Cart />,
        },
        {
          path: "/login",
          element: <Login />,
        },
        {
          path: "/create-account",
          element: <Register />,
        },
        {
          path: "/packages",
          element: <Packages />,
        },
         {
          path: "/faqs",
          element: <FAQ />,
        },
        ,
         {
          path: "/privacy",
          element: <PrivacyPolicy />,
        },
        ,
         {
          path: "/terms",
          element: <TermsOfUse />,
        },
         {
          path: "/shipping",
          element: <Shipping />,
        },
        {
          path: "/skincare-timetable",
          element: <Timetable />,
        },
        {
          path: "/skin-conditions",
          element: <SkinGuide />,
        },
                {
          path: "/skin-clinic",
          element: <SkinClinic />,
        },
        {
          path: "/skin-guide/:slug",
          element: <ConditionDetail />,
        },
        {
          path: "/myaccount",
          element: user?.currentUser ? <Myaccount /> : <Home />,
        },
        {
          path: "/product/:productId",
          element: <Product />,
        },
        {
          path: "/about",
          element: <About/>,
        },
         {
          path: "/returns",
          element: <Returns />,
        },
         {
          path: "/contact",
          element: <ContactUs/>,
        },
        {
          path: "/package/:packageId",
          element: <BundleDetail />,
        },
        {
          path: "/products/:searchterm",
          element: <ProductList />,
        },
        {
          path: "/myorders",
          element: user?.currentUser ? <Order /> : <Login />,
        },
      ],
    },
  ]);
  
  return (
    <RouterProvider router={router} />
  );
}

export default App;