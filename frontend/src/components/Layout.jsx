// Layout.jsx
// The frame that wraps every page:
//   - a top bar with the app name
//   - the current page in the middle (<Outlet /> is where it appears)
//   - a bottom menu, easy to reach with your thumb on a phone

import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { refreshAlertLocation, listenForForegroundAlerts, syncAlertLanguage } from '../lib/push'
import Icon from './Icons'
import { attachRubberBand } from '../lib/motion'
import { flushQueue, pendingCount, onQueueChange } from '../lib/offlineQueue'
import { LANGUAGES, LANGUAGE_NAMES } from '../i18n'
import { A11Y_MODES, getA11yMode, applyA11yMode } from '../lib/accessibility'

export default function Layout() {
  // RUBBER BANDING for the whole page: pull past the top or bottom and the
  // page stretches a little, then springs back (velocity spring, lib/motion.js)
  const mainRef = useRef(null)
  useEffect(() => {
    const el = mainRef.current
    if (!el) return
    const atBottom = () => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1
    return attachRubberBand(el, { axis: 'y', canPull: (d) => (d > 0 && window.scrollY <= 0) || (d < 0 && atBottom()) })
  }, [])

  const { pathname } = useLocation() // a new page = the entrance animation plays again
  const { session } = useAuth()
  const { t, i18n } = useTranslation() // t('nav.home') -> "Home" or "होम"

  // Change the language. If logged in, also save it to the profile.
  function changeLanguage(next) {
    i18n.changeLanguage(next)
    syncAlertLanguage(next) // notifications in the new language too
    if (session) {
      supabase.from('profiles').update({ preferred_language: next }).eq('id', session.user.id).then(() => {})
    }
  }

  // Sighting reports saved without internet: send them when the internet is back
  const [waiting, setWaiting] = useState(0)
  useEffect(() => {
    const update = () => pendingCount().then(setWaiting)
    const send = () => { if (session) flushQueue().then(update) }
    update()
    send()
    window.addEventListener('online', send)
    const stop = onQueueChange(update)
    return () => { window.removeEventListener('online', send); stop() }
  }, [session])

  // When the app opens: if alerts are on, update this phone's location
  // (at most every 30 min) and show alerts that arrive while the app is open.
  useEffect(() => {
    refreshAlertLocation()
    listenForForegroundAlerts()
  }, [])

  // The items in the bottom menu. To add a menu item later, add a line here.
  // The last item shows "Login" or "Profile" depending on whether you're logged in.
  const menuItems = [
    { to: '/', label: t('nav.home'), icon: 'grid' },
    { to: '/map', label: t('nav.map'), icon: 'map' },
    { to: '/report', label: t('nav.report'), icon: 'addCircle' },
    session
      ? { to: '/profile', label: t('nav.profile'), icon: 'user' }
      : { to: '/login', label: t('nav.login'), icon: 'user' },
  ]

  return (
    <div className="min-h-dvh flex flex-col">
      <div className="lq-backdrop" aria-hidden="true" />

      {/* Top bar (Lookout design): light bar with a thin line under it, a teal
          logo tile + "Lumen", and two small outlined pills (text size, language).
          "sticky top-0" keeps it on screen while you scroll. */}
      <header
        className="top-bar sticky top-0 z-20"
        style={{ paddingTop: 'env(safe-area-inset-top)' }}
      >
        <div className="flex items-center justify-between gap-2 max-w-xl mx-auto px-4 py-3">
          <NavLink to="/" className="flex items-center gap-2 min-w-0" aria-label={t('nav.home')}>
            <span className="logo-tile"><Icon name="radar" className="w-[18px] h-[18px]" strokeWidth={2} /></span>
            <span className="font-display text-[1.25rem] font-semibold leading-none text-on-surface">{t('app.title')}</span>
          </NavLink>
          {/* Text size / high contrast ("Aa") */}
          <label className="relative glass-pill text-xs font-bold px-3 py-1.5 ml-auto" data-tip={t('a11y.label')}>
            <span aria-hidden="true">Aa</span>
            <select
              defaultValue={getA11yMode()}
              onChange={(e) => applyA11yMode(e.target.value)}
              aria-label={t('a11y.label')}
              className="lang-select absolute inset-0 opacity-0 cursor-pointer"
            >
              {A11Y_MODES.map((m) => <option key={m} value={m}>{t(`a11y.${m}`)}</option>)}
            </select>
          </label>
          {/* Language menu: the phone's own list pops up (easy on small screens) */}
          <label className="relative glass-pill text-xs font-semibold px-3 py-1.5 flex items-center gap-1.5" data-tip="Language">
            <Icon name="globe" className="w-4 h-4" />
            <span aria-hidden="true">{LANGUAGE_NAMES[i18n.resolvedLanguage] ?? 'English'}</span>
            <span aria-hidden="true" className="opacity-60">▾</span>
            <select
              value={i18n.resolvedLanguage}
              onChange={(e) => changeLanguage(e.target.value)}
              aria-label="Language"
              className="lang-select absolute inset-0 opacity-0 cursor-pointer"
            >
              {LANGUAGES.map((code) => (
                <option key={code} value={code}>{LANGUAGE_NAMES[code]}</option>
              ))}
            </select>
          </label>
        </div>
      </header>

      {/* The current page appears here. Extra space at the bottom (pb-24)
          stops the menu from covering the content. */}
      <main ref={mainRef} className="relative z-[1] flex-1 w-full max-w-xl mx-auto px-4 pt-4 pb-24">
        {waiting > 0 && (
          <div className="bk-row !p-3 mb-3 text-sm">
            <span>📶 {t('report.queued', { count: waiting })}</span>
            <button type="button" onClick={() => flushQueue().then(() => pendingCount().then(setWaiting))}
              className="bk-btn bk-btn-ghost !min-h-0 !py-1.5 !px-3 !text-xs">{t('report.sendNow')}</button>
          </div>
        )}
        <div key={pathname} className="page-enter">
          <Outlet />
        </div>
      </main>

      {/* Bottom menu (Lookout design): a white bar along the bottom edge with an
          icon + label for each page. The open page is teal, its icon in a soft pill. */}
      <nav
        aria-label="Primary navigation"
        className="nav-bar fixed inset-x-0 bottom-0 z-30"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <ul className="grid grid-cols-4 max-w-xl mx-auto px-2 py-1">
          {menuItems.map((item) => (
            <li key={item.to}>
              {/* NavLink knows which page is open (adds aria-current="page"). "end" = Home only on exactly "/". */}
              <NavLink to={item.to} end={item.to === '/'} className="nav-item" data-tip={item.label}>
                <span className="nav-icon">
                  <Icon name={item.icon} className="w-[22px] h-[22px]" strokeWidth={1.8} />
                </span>
                <span>{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
