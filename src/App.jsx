import { Suspense, lazy, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import RouteSeo from './components/RouteSeo';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import CookieNotice from './components/CookieNotice';
import HomePage from './pages/HomePage';

// Route-level code splitting for faster initial homepage load
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ServicesPage = lazy(() => import('./pages/ServicesPage'));
const OrderFoodPage = lazy(() => import('./pages/OrderFoodPage'));
const GalleryPage = lazy(() => import('./pages/GalleryPage'));
const BookingPage = lazy(() => import('./pages/BookingPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const TrackBookingPage = lazy(() => import('./pages/TrackBookingPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function PageLoader() {
  return (
    <div className="min-h-[60vh] bg-bg pt-28 flex items-center justify-center">
      <div className="h-8 w-8 rounded-full border-2 border-line border-t-goldtext animate-spin" />
    </div>
  );
}

export default function App() {
  const { pathname } = useLocation();
  const isHomePage = pathname === '/';

  return (
    <ErrorBoundary>
      <div
        className={`flex min-h-screen flex-col ${
          isHomePage ? 'bg-[#FAF5EC] text-[#2A2118]' : 'bg-bg text-ink'
        }`}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-gold focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-ink"
        >
          Skip to main content
        </a>

        <ScrollToTop />
        <RouteSeo />
        {!isHomePage && <Navbar />}

        <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/order" element={<OrderFoodPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/booking" element={<BookingPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/track" element={<TrackBookingPage />} />
              <Route path="/privacy" element={<PrivacyPolicyPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </main>

        {!isHomePage && <Footer />}
        <CartDrawer />
        <CookieNotice />
      </div>
    </ErrorBoundary>
  );
}
