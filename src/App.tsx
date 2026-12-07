import { lazy, Suspense, useState, type ReactElement } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import ScrollToTop from './components/ScrollToTop'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import Home from './pages/Home'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import Signup from './pages/Signup'

// Code-split everything past the landing and auth pages
const Help = lazy(() => import('./pages/Help'))
const Legal = lazy(() => import('./pages/Legal'))
const AppLayout = lazy(() => import('./components/AppLayout'))
const Dashboard = lazy(() => import('./pages/member/Dashboard'))
const Interests = lazy(() => import('./pages/member/Interests'))
const Matches = lazy(() => import('./pages/member/Matches'))
const Messages = lazy(() => import('./pages/member/Messages'))
const Notifications = lazy(() => import('./pages/member/Notifications'))
const Plans = lazy(() => import('./pages/member/Plans'))
const ProfileEdit = lazy(() => import('./pages/member/ProfileEdit'))
const ProfileView = lazy(() => import('./pages/member/ProfileView'))
const Search = lazy(() => import('./pages/member/Search'))
const Settings = lazy(() => import('./pages/member/Settings'))
const Shortlist = lazy(() => import('./pages/member/Shortlist'))
const Visitors = lazy(() => import('./pages/member/Visitors'))
const Shop = lazy(() => import('./pages/member/Shop'))
const Checkout = lazy(() => import('./pages/member/Checkout'))
const Wallet = lazy(() => import('./pages/member/Wallet'))

function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-label="Loading">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
    </div>
  )
}

function RequireAuth({ children }: { children: ReactElement }) {
  const { user } = useAuth()
  const location = useLocation()
  return user ? children : <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
}

/**
 * Redirects visitors who are already logged in when they open the page.
 * A login/sign-up completed on the page itself navigates on its own, so the
 * guard must not race it (that would drop navigation state such as `welcome`).
 */
function GuestOnly({ children }: { children: ReactElement }) {
  const { user } = useAuth()
  const [wasLoggedIn] = useState(() => !!user)
  return wasLoggedIn ? <Navigate to="/dashboard" replace /> : children
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <ScrollToTop />
          <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
            <Route path="/signup" element={<GuestOnly><Signup /></GuestOnly>} />
            <Route path="/help" element={<Help />} />
            <Route path="/terms" element={<Legal kind="terms" />} />
            <Route path="/privacy" element={<Legal kind="privacy" />} />

            <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/matches" element={<Matches />} />
              <Route path="/search" element={<Search />} />
              <Route path="/shortlist" element={<Shortlist />} />
              <Route path="/visitors" element={<Visitors />} />
              <Route path="/interests" element={<Interests />} />
              <Route path="/messages" element={<Messages />} />
              <Route path="/messages/:id" element={<Messages />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/profile/edit" element={<ProfileEdit />} />
              <Route path="/profile/:id" element={<ProfileView />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/plans" element={<Plans />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/shop/checkout" element={<Checkout />} />
              <Route path="/wallet" element={<Wallet />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  )
}
