// Home.jsx: the first page people see (Lookout design: light page, white
// report cards, teal main buttons, red only for urgent things).
// It loads the latest APPROVED (active) cases from the Supabase database.
// The security rules decide what comes back. Pending cases are never shown here.
// All visible words come from the translation files (t('home.…')).
//
// Layout, top to bottom:
//   1. "Missing people" heading  <- the very first thing on the page
//   2. Search + filter chips (All / People / Pets / Last 24 h / Children)
//   3. One card per missing person or pet, then recently FOUND ones
//   3. Teal hero card with numbers, then the alerts card
//   4. Shortcut rows (Lost pets, Who is this?, ...)
//   5. Emergency numbers

import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { supabase, isSupabaseConfigured, casePhotoUrl } from '../lib/supabase'
import AlertsCard from '../components/AlertsCard'
import Icon from '../components/Icons'
import useFadeEdges from '../lib/useFadeEdges'
import QuickLinks from '../components/QuickLinks'

const DAY = 24 * 60 * 60 * 1000

// "How long missing" as a big number + small unit, e.g. { value: 5, unit: 'h' }
function missingFor(dateString, t) {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(dateString).getTime()) / 60000))
  if (minutes < 60) return { value: minutes, unit: t('time.shortMin') }
  const hours = Math.round(minutes / 60)
  if (hours < 48) return { value: hours, unit: t('time.shortHours') }
  return { value: Math.round(hours / 24), unit: t('time.shortDays') }
}

// The filter chips. Each one is a test that a case must pass.
const FILTERS = {
  all: () => true,
  people: (c) => c.kind !== 'pet',
  pets: (c) => c.kind === 'pet',
  recent: (c) => Date.now() - new Date(c.last_seen_at).getTime() < DAY,
  children: (c) => c.kind !== 'pet' && c.age != null && c.age < 18,
}

// "Urgent" = a child, or last seen in the last 24 hours
const isUrgent = (c) => FILTERS.recent(c) || FILTERS.children(c)
const SPECIES_EMOJI = { dog: '🐕', cat: '🐈', bird: '🦜', other: '🐾' }

export default function Home() {
  const filtersRef = useFadeEdges() // filter chips fade out at the edges when they scroll
  const { t } = useTranslation()
  const [cases, setCases] = useState([])     // the list of cases still missing
  const [found, setFound] = useState([])     // recently found cases (shown under the missing ones)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')   // text typed in the search box
  const [filter, setFilter] = useState('all') // which chip is selected

  // useEffect runs this code once, when the page first opens.
  useEffect(() => {
    async function loadCases() {
      if (!isSupabaseConfigured) {
        setError('Database not connected yet. Fill in frontend/.env and restart the app.')
        setLoading(false)
        return
      }
      // The newest active AND found cases in ONE request, with only the
      // columns we need (fewer columns = less data on slow internet).
      const { data, error } = await supabase
        .from('missing_persons')
        .select('id, full_name, age, gender, photo_path, last_seen_at, last_seen_address, alert_radius_km, kind, species, breed, description, status')
        .in('status', ['active', 'found'])
        .order('created_at', { ascending: false })
        .limit(40)
      if (error) {
        console.error(error)
        setError('Could not load cases: ' + error.message)
      } else {
        // split them: still missing first, then up to 10 found ones
        setCases(data.filter((c) => c.status === 'active'))
        setFound(data.filter((c) => c.status === 'found').slice(0, 10))
      }
      setLoading(false)
    }
    loadCases()
  }, [])

  // The cases that match the search text and the selected chip.
  // useMemo = only re-calculate when one of these changes.
  const [shown, shownFound] = useMemo(() => {
    const words = search.trim().toLowerCase()
    const keep = (c) =>
      FILTERS[filter](c) &&
      (!words || `${c.full_name} ${c.last_seen_address ?? ''}`.toLowerCase().includes(words))
    return [cases.filter(keep), found.filter(keep)]
  }, [cases, found, search, filter])

  const newToday = cases.filter(FILTERS.recent).length

  return (
    <div className="flex flex-col gap-3">
      {/* 1-3. FIRST THING ON THE PAGE: the big gradient header (Nixtio design)
          with the "Missing people" title, the live count, search and filter chips */}
      <section className="page-hero flex flex-col gap-3">
        <span className="hero-pill"><span className="live-dot" />{t('home.activeNearby', { count: cases.length })}</span>
        <h2 className="text-[2rem] font-semibold leading-[1.1] tracking-[-0.02em] text-white">{t('home.casesTitle')}</h2>

        {/* Search */}
        <label className="search-pill">
          <span className="icon-circle icon-circle-white"><Icon name="search" className="w-5 h-5" /></span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('home.search')}
            className="w-full bg-transparent outline-none text-[15px]"
          />
        </label>

        {/* Filter chips */}
        <div ref={filtersRef} className="fade-x flex gap-2 overflow-x-auto pb-0.5" role="group" aria-label={t('home.casesTitle')}>
          {Object.keys(FILTERS).map((key) => (
            <button key={key} type="button" onClick={() => setFilter(key)} aria-pressed={filter === key} className="chip shrink-0">
              {key === 'people' && <Icon name="user" className="w-4 h-4" />}
              {key === 'pets' && <Icon name="paw" className="w-4 h-4" />}
              {t(`home.filter${key[0].toUpperCase()}${key.slice(1)}`)}
            </button>
          ))}
        </div>
      </section>

      {/* 4. Cases. Show ONE of: loading (grey boxes), error, or the cards */}
      {loading && [0, 1].map((n) => <div key={n} className="skeleton h-32" />)}
      {!loading && error && <p className="text-red-600 text-sm px-1">{error}</p>}

      {/* Nobody missing right now: a clear card with a button to post an alert */}
      {!loading && !error && cases.length === 0 && (
        <article className="bk-sheet flex flex-col gap-2 items-start">
          <span className="bk-chip bk-chip-found">✓ {t('home.noActiveTitle')}</span>
          <p className="text-sm text-on-surface-variant">{t('home.noActiveText')}</p>
          <Link to="/post" className="bk-btn bk-btn-orange !min-h-10 !py-2">{t('home.postAlert')}</Link>
        </article>
      )}
      {!loading && !error && cases.length > 0 && shown.length === 0 && (
        <p className="text-muted text-sm px-1">{t('home.noMatch')}</p>
      )}

      {/* 5. One report card per missing case (Lookout "card-action" style) */}
      <div className="flex flex-col gap-3 stagger">
        {shown.map((c, i) => <CaseCard key={c.id} c={c} i={i} t={t} />)}
      </div>

      {/* 6. Recently found people, green "Found" chip */}
      {!loading && shownFound.length > 0 && (
        <>
          <h3 className="text-base font-semibold mt-2 px-0.5">{t('home.recentlyFound')}</h3>
          <div className="flex flex-col gap-3 stagger">
            {shownFound.map((c, i) => <CaseCard key={c.id} c={c} i={i} t={t} isFound />)}
          </div>
        </>
      )}

      {/* Below the list: hero numbers + alerts, shortcuts, emergency numbers */}
      <div className="bk-stack">
        <section className="bk-panel !pt-6 overflow-hidden">
          {/* decorative shapes: two glass rings in the corner */}
          <span className="shape-ring w-40 h-40 -right-16 -top-20" aria-hidden="true" />
          <span className="shape-ring shape-ring-red w-16 h-16 right-4 top-4" aria-hidden="true" />
          <span className="badge badge-live mb-3"><span className="live-dot" />{t('badges.live')}</span>
          <h2 className="text-[1.9rem] font-bold leading-[1.1] tracking-[-0.02em] text-white max-w-[90%]">
            {t('home.heroTitle')}.
          </h2>
          <div className="grid grid-cols-2 gap-4 mt-6">
            <div>
              <p className="bk-label">{t('home.statMissing')}</p>
              <p className="bk-num text-3xl mt-0.5">{loading ? '–' : cases.length}</p>
            </div>
            <div>
              <p className="bk-label">{t('home.newToday')}</p>
              <p className="bk-num text-3xl mt-0.5 text-tangerine">{loading ? '–' : newToday}</p>
            </div>
          </div>
        </section>
        <div className="bk-notch" aria-hidden="true" />
        <AlertsCard />
      </div>



      <QuickLinks />

      {/* Emergency help: one tap to call, or find the nearest police / hospital */}
      <section className="bk-sheet">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold">{t('emergency.title')}</h3>
          <span className="badge badge-red">24×7</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[
            ['112', 'emergency.call112'],
            ['1098', 'emergency.child'],
            ['100', 'emergency.police'],
            ['108', 'emergency.ambulance'],
          ].map(([num, key]) => (
            <a key={num} href={`tel:${num}`} data-haptic="strong" className="call-tile">
              <span className="call-num">{num}</span>
              <span className="call-label">{t(key)}</span>
            </a>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2 mt-2">
          <a className="bk-btn bk-btn-ghost !text-[0.8rem]" target="_blank" rel="noreferrer"
            href="https://www.google.com/maps/search/?api=1&query=police+station+near+me">🚓 {t('emergency.nearPolice')}</a>
          <a className="bk-btn bk-btn-ghost !text-[0.8rem]" target="_blank" rel="noreferrer"
            href="https://www.google.com/maps/search/?api=1&query=hospital+near+me">🏥 {t('emergency.nearHospital')}</a>
        </div>
      </section>

      {/* 5. "Together" card: a heart in a helping hand */}
      <section className="bk-sheet mt-3 overflow-hidden">
        <span className="shape-ring w-32 h-32 -right-10 -bottom-12" aria-hidden="true" />
        <span className="shape-dot w-2.5 h-2.5 right-7 bottom-7" aria-hidden="true" />
        <div className="flex flex-wrap gap-1.5 mb-3">
          <span className="badge badge-white">{t('badges.free')}</span>
          <span className="badge"><Icon name="globe" className="w-3 h-3" strokeWidth={2} />{t('badges.languages')}</span>
          <span className="badge"><Icon name="lock" className="w-3 h-3" strokeWidth={2} />{t('badges.private')}</span>
        </div>
        <div>
          <h3 className="text-lg font-semibold leading-snug">{t('home.togetherTitle')}</h3>
          <p className="text-[0.85rem] text-on-surface-variant mt-1">{t('home.togetherText')}</p>
        </div>
      </section>
    </div>
  )
}

// One report card. isFound = the person/pet was found (green chip, no Sighting button).
function CaseCard({ c, i, t, isFound = false }) {
  const gone = missingFor(c.last_seen_at, t)
  const pet = c.kind === 'pet'
  const title = pet
    ? [c.full_name, c.breed || t(`pets.sp_${c.species || 'other'}`)].join(' · ')
    : `${c.full_name}${c.age != null ? `, ${c.age}` : ''}`
  const detail = [c.last_seen_address || t('home.locationOnMap'), c.description].filter(Boolean).join(' · ')
  const chip = isFound
    ? ['bk-chip bk-chip-found', t('home.foundLabel')]
    : isUrgent(c) ? ['bk-chip', t('home.urgent')] : ['bk-chip bk-chip-blue', t('home.missingLabel')]
  return (
    <article className={'bk-sheet !p-3 flex flex-col gap-3' + (isFound ? ' opacity-90' : '')} style={{ '--i': i }}>
      <Link to={`/case/${c.id}`} className="flex items-center gap-3">
        <img src={casePhotoUrl(c.photo_path)} alt={c.full_name} loading="lazy"
          className="w-16 h-16 !rounded-[10px] object-cover shrink-0 bg-surface-container" />
        <div className="min-w-0 flex-1 flex flex-col gap-1">
          <div className="flex items-center justify-between gap-1">
            <h4 className="font-display text-base font-semibold truncate">
              {pet && <span aria-hidden="true">{SPECIES_EMOJI[c.species] || '🐾'} </span>}{title}
            </h4>
            <span className={chip[0] + ' shrink-0'}>{chip[1]}</span>
          </div>
          <p className="text-sm text-on-surface-variant truncate">{detail}</p>
          {!isFound && (
            <span className="meta">
              {gone.value}{gone.unit} · {t('badges.km', { km: c.alert_radius_km })}
            </span>
          )}
        </div>
      </Link>
      {!isFound && (
        <footer className="flex items-center gap-2">
          <Link to={`/case/${c.id}`} className="bk-btn bk-btn-orange flex-1 !min-h-10 !py-2">{t('home.openReport')}</Link>
          <Link to={`/report?case=${c.id}`} className="bk-btn bk-btn-urgent !min-h-10 !py-2">{t('home.sighting')}</Link>
        </footer>
      )}
    </article>
  )
}
