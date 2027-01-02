import { lazy, Suspense } from 'react';
import { Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';
import Navbar from '@/components/common/Navbar';
import Footer from '@/components/common/Footer';
import ErrorBoundary from '@/components/common/ErrorBoundary';
import AnnouncementBar from '@/components/common/AnnouncementBar';
import { AuthBootstrap, PublicOnlyRoute, RequireAuth, RequireAdmin } from '@/components/common/RouteGuards';

// Admin dashboard is code-split — it never ships in the public bundle, keeping
// LCP fast for shoppers and crawlers (Core Web Vitals).
const AdminLayout = lazy(() => import('@/components/admin/AdminLayout'));
const Dashboard = lazy(() => import('@/pages/admin/Dashboard'));
const AdminProducts = lazy(() => import('@/pages/admin/AdminProducts'));
const AdminOrders = lazy(() => import('@/pages/admin/AdminOrders'));
const AdminCategories = lazy(() => import('@/pages/admin/AdminCategories'));
const AdminCustomers = lazy(() => import('@/pages/admin/AdminCustomers'));
const AdminNewsletter = lazy(() => import('@/pages/admin/AdminNewsletter'));
const AdminPayments = lazy(() => import('@/pages/admin/AdminPayments'));
const AdminSettings = lazy(() => import('@/pages/admin/AdminSettings'));
const AdminContent = lazy(() => import('@/pages/admin/AdminContent'));
// Only the pages visitors land on from search (home, shop, product) load up front.
const AccountLayout = lazy(() => import('@/components/common/AccountLayout'));
const Cart = lazy(() => import('@/pages/Cart'));
const Checkout = lazy(() => import('@/pages/Checkout'));
const OrderSuccess = lazy(() => import('@/pages/OrderSuccess'));
const Login = lazy(() => import('@/pages/Login'));
const Register = lazy(() => import('@/pages/Register'));
const ForgotPassword = lazy(() => import('@/pages/ForgotPassword'));
const ResetPassword = lazy(() => import('@/pages/ResetPassword'));
const Account = lazy(() => import('@/pages/Account'));
const AccountAddresses = lazy(() => import('@/pages/AccountAddresses'));
const AccountProfile = lazy(() => import('@/pages/AccountProfile'));
const AccountNotifications = lazy(() => import('@/pages/AccountNotifications'));
const Orders = lazy(() => import('@/pages/Orders'));
const OrderDetail = lazy(() => import('@/pages/OrderDetail'));
const Wishlist = lazy(() => import('@/pages/Wishlist'));
const ContentPage = lazy(() => import('@/pages/ContentPage'));
const SizeGuide = lazy(() => import('@/pages/SizeGuide'));
const GoldFoil = lazy(() => import('@/pages/GoldFoil'));
import ScrollToTop from '@/components/common/ScrollToTop';
import MobileCartToast from '@/components/common/MobileCartToast';
import { NotificationBootstrap } from '@/components/common/NotificationBootstrap';
import { WishlistSync } from '@/components/common/WishlistSync';
import { CartSync } from '@/components/common/CartSync';
import { SettingsBootstrap } from '@/components/common/SettingsBootstrap';
import AuthPromptModal from '@/components/common/AuthPromptModal';
import PushOptInModal from '@/components/common/PushOptInModal';
import Home from '@/pages/Home';
import Shop from '@/pages/Shop';
import ProductDetail from '@/pages/ProductDetail';
import NotFound from '@/pages/NotFound';

/* ── Layout used by every route that has a navbar + footer ── */
// Shown while a lazy page chunk downloads. Sized to fill the content area rather
// than the viewport, so it sits *between* the navbar and footer.
function PageFallback() {
  return (
    <div className="flex min-h-[60vh] flex-1 items-center justify-center">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-hairline border-t-gold-deep" />
    </div>
  );
}

function MainLayout() {
  const { pathname } = useLocation();
  return (
    <div className="flex min-h-screen flex-col bg-bone text-ink">
      <AnnouncementBar />
      <Navbar />
      <main className="flex flex-1 flex-col">
        {/* Suspend only the page, not the chrome — otherwise navigating between
            routes unmounts the navbar and footer and flashes a bare spinner. */}
        <ErrorBoundary resetKey={pathname}>
          <Suspense fallback={<PageFallback />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  const { pathname } = useLocation();
  return (
    <>
      {/* Resets window scroll position to the top on route transitions */}
      <ScrollToTop />
      {/* Bootstraps auth state on every page */}
      <AuthBootstrap />
      {/* Connects the real-time notification socket when logged in */}
      <NotificationBootstrap />
      {/* Syncs the wishlist with the user account on login/logout */}
      <WishlistSync />
      {/* Syncs the cart with the user account on login/logout */}
      <CartSync />
      {/* Loads store-wide settings (CMS) */}
      <SettingsBootstrap />
      {/* Login prompt for gated actions (e.g. wishlist) */}
      <AuthPromptModal />
      {/* First-visit prompt (per user) to enable browser push notifications */}
      <PushOptInModal />
      {/* Global toast notifications — rendered at the top of the screen */}
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'rgb(247 243 236)',
            color: 'rgb(22 22 22)',
            border: '1px solid rgba(197, 158, 89, 0.3)',
          },
        }}
      />
      {/* Sticky item added to cart notification on mobile only */}
      <MobileCartToast />

      {/* Catches the pages that have no navbar, such as sign in and admin. */}
      <ErrorBoundary resetKey={pathname}>
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-bone">
            <span className="h-8 w-8 animate-spin rounded-full border-2 border-hairline border-t-gold-deep" />
          </div>
        }
      >
      <Routes>
        {/* ── Auth pages — completely bare (no navbar, no footer) ── */}
        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <Login />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicOnlyRoute>
              <Register />
            </PublicOnlyRoute>
          }
        />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* ── Admin dashboard — separate chrome, admin-only ── */}
        <Route
          path="/admin"
          element={
            <RequireAdmin>
              <AdminLayout />
            </RequireAdmin>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="payments" element={<AdminPayments />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="newsletter" element={<AdminNewsletter />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="content" element={<AdminContent />} />
        </Route>

        {/* ── All other pages — inside the main layout ── */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/shop/:category" element={<Shop />} />
          <Route path="/product/:slug" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route
            path="/checkout"
            element={
              <RequireAuth>
                <Checkout />
              </RequireAuth>
            }
          />
          <Route
            path="/order-success/:orderId"
            element={
              <RequireAuth>
                <OrderSuccess />
              </RequireAuth>
            }
          />
          <Route
            path="/wishlist"
            element={
              <RequireAuth>
                <Wishlist />
              </RequireAuth>
            }
          />
          <Route
            path="/account"
            element={
              <RequireAuth>
                <AccountLayout />
              </RequireAuth>
            }
          >
            <Route index element={<Account />} />
            <Route path="orders" element={<Orders />} />
            <Route path="orders/:id" element={<OrderDetail />} />
            <Route path="addresses" element={<AccountAddresses />} />
            <Route path="notifications" element={<AccountNotifications />} />
            <Route path="profile" element={<AccountProfile />} />
          </Route>
          <Route path="/size-guide" element={<SizeGuide />} />
          <Route path="/gold-foil-wall-art" element={<GoldFoil />} />
          <Route path="/about" element={<ContentPage pageKey="about" />} />
          <Route path="/shipping" element={<ContentPage pageKey="shipping" />} />
          <Route path="/faq" element={<ContentPage pageKey="faq" />} />
          <Route path="/contact" element={<ContentPage pageKey="contact" />} />
          <Route path="/terms" element={<ContentPage pageKey="terms" />} />
          <Route path="/:category" element={<Shop />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      </Suspense>
      </ErrorBoundary>
    </>
  );
}
