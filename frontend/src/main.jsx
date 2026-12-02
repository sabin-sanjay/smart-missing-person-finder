// main.jsx
// This is where the app starts. It sets up translations, the pages (routes),
// and draws the app inside the <div id="root"> in index.html.

import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'
// The design's fonts, stored inside the app (no Google Fonts call):
//   Space Grotesk = headings, Instrument Sans = text, Space Mono = times/numbers.
// Indian scripts (Hindi, Tamil...) use the phone's own fonts.
import '@fontsource-variable/space-grotesk'
import '@fontsource-variable/instrument-sans'
import '@fontsource/space-mono/400.css'
import '@fontsource/space-mono/700.css'
import './index.css'
import './i18n' // load translations before anything is shown
import { setupHaptics } from './lib/haptics'
import { applyA11yMode } from './lib/accessibility'
import { setupTooltips } from './lib/tooltips'

// Large text / high contrast, if chosen before (see lib/accessibility.js)
applyA11yMode()
// Labels for icon buttons on computers, with "skip delay" (lib/tooltips.js)
setupTooltips()

import { setupAppUpdates } from './lib/appUpdate'

// Short vibration when important buttons are tapped (Android phones)
setupHaptics()
// Pick up new versions of the app by itself (see lib/appUpdate.js)
setupAppUpdates()

import { AuthProvider } from './context/AuthContext.jsx'
import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import Home from './pages/Home.jsx'

// AFTER AN UPDATE: each new version gives the page files new names, and the old
// ones are removed. A phone that still has the OLD version open would then fail to
// open a page ("Failed to fetch dynamically imported module"). When that happens,
// reload once to get the new version. (The flag stops endless reloading if the
// internet is simply off.)
function reloadForNewVersion() {
  const key = 'lumen-reloaded-for-update'
  if (Date.now() - Number(sessionStorage.getItem(key) || 0) > 10000) {
    sessionStorage.setItem(key, String(Date.now()))
    window.location.reload()
    return true
  }
  return false
}
// Vite announces it when a page file can't be fetched
window.addEventListener('vite:preloadError', (event) => {
  if (reloadForNewVersion()) event.preventDefault()
})
// Like lazy(), but reloads the app if the page file is gone after an update
const lazyPage = (load) =>
  lazy(() => load().catch((err) => {
    if (reloadForNewVersion()) return new Promise(() => {}) // wait for the reload
    throw err
  }))

// SPEED: only Home is downloaded when the app first opens. Every other page
// is downloaded the first time someone opens it ("lazy loading"). Most visitors
// only need Home, a case page and the sighting form, so police/admin code,
// maps and PDFs never cost them any data.
const MapPage = lazyPage(() => import('./pages/MapPage.jsx'))
const ReportSighting = lazyPage(() => import('./pages/ReportSighting.jsx'))
const CaseView = lazyPage(() => import('./pages/CaseView.jsx'))
const FaceSearch = lazyPage(() => import('./pages/FaceSearch.jsx'))
const FoundSomeone = lazyPage(() => import('./pages/FoundSomeone.jsx'))
const SafetyCard = lazyPage(() => import('./pages/SafetyCard.jsx'))
const Sos = lazyPage(() => import('./pages/Sos.jsx'))
const PoliceFound = lazyPage(() => import('./pages/PoliceFound.jsx'))
const PoliceVideo = lazyPage(() => import('./pages/PoliceVideo.jsx'))
const Login = lazyPage(() => import('./pages/Login.jsx'))
const ResetPassword = lazyPage(() => import('./pages/ResetPassword.jsx'))
const Profile = lazyPage(() => import('./pages/Profile.jsx'))
const MyCases = lazyPage(() => import('./pages/MyCases.jsx'))
const RegisterCase = lazyPage(() => import('./pages/RegisterCase.jsx'))
const PoliceDashboard = lazyPage(() => import('./pages/PoliceDashboard.jsx'))
const PoliceCaseDetail = lazyPage(() => import('./pages/PoliceCaseDetail.jsx'))
const PoliceAnalytics = lazyPage(() => import('./pages/PoliceAnalytics.jsx'))
const AdminDashboard = lazyPage(() => import('./pages/AdminDashboard.jsx'))
const PostAlert = lazyPage(() => import('./pages/PostAlert.jsx'))
const LostPets = lazyPage(() => import('./pages/LostPets.jsx'))
const ReportPet = lazyPage(() => import('./pages/ReportPet.jsx'))
const NotFound = lazyPage(() => import('./pages/NotFound.jsx'))

// Shown for a moment while a page's code downloads
// Shown the moment a page starts loading, so you always get feedback in
// under 0.4 s (Doherty threshold): a moving bar at the top + grey placeholders.
const loading = (
  <div aria-busy="true" aria-label="Loading">
    <div className="load-bar" />
    <div className="skeleton h-28 mb-3" />
    <div className="skeleton h-16 mb-3" />
    <div className="skeleton h-16" />
  </div>
)
const page = (element) => <Suspense fallback={loading}>{element}</Suspense>
const loggedIn = (element, roles) => page(<ProtectedRoute roles={roles}>{element}</ProtectedRoute>)

// The list of pages. "path" is what appears after the website address.
const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />, // the shared top bar + bottom menu around every page
    children: [
      // Open to everyone
      { index: true, element: <Home /> },
      { path: 'map', element: page(<MapPage />) },
      { path: 'safety-card', element: page(<SafetyCard />) },
      { path: 'sos', element: page(<Sos />) },
      { path: 'case/:id', element: page(<CaseView />) },
      { path: 'post', element: page(<PostAlert />) }, // the "Post Alert" tab
      { path: 'pets', element: page(<LostPets />) }, // lost pets: anyone can look
      { path: 'login', element: page(<Login />) },
      { path: 'reset-password', element: page(<ResetPassword />) },

      // Any logged-in user (sightings need a login so police can contact the reporter)
      { path: 'profile', element: loggedIn(<Profile />) },
      { path: 'report', element: loggedIn(<ReportSighting />) },
      { path: 'who-is-this', element: loggedIn(<FaceSearch />) },
      { path: 'found-someone', element: loggedIn(<FoundSomeone />) },
      { path: 'pets/new', element: loggedIn(<ReportPet />) }, // any logged-in user can report a lost pet

      // Families (police and admin may also register cases, e.g. walk-in reports)
      // (any logged-in user: a normal account becomes a family account when it registers a case)
      { path: 'my-cases', element: loggedIn(<MyCases />) },
      { path: 'my-cases/new', element: loggedIn(<RegisterCase />) },

      // Police and admin
      { path: 'police', element: loggedIn(<PoliceDashboard />, ['police', 'admin']) },
      { path: 'police/case/:id', element: loggedIn(<PoliceCaseDetail />, ['police', 'admin']) },
      { path: 'police/analytics', element: loggedIn(<PoliceAnalytics />, ['police', 'admin']) },
      { path: 'police/found', element: loggedIn(<PoliceFound />, ['police', 'admin']) },
      { path: 'police/video', element: loggedIn(<PoliceVideo />, ['police', 'admin']) },

      // Admin only
      { path: 'admin', element: loggedIn(<AdminDashboard />, ['admin']) },

      { path: '*', element: page(<NotFound />) }, // any unknown address
    ],
  },
])

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* AuthProvider wraps everything so every page knows who is logged in */}
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </StrictMode>,
)
