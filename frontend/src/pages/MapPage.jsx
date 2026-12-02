// MapPage.jsx: the LIVE map (Lookout "Live Map" design).
//
// Everyone sees:
//   - every ACTIVE missing person AND lost pet as a round pin at the last-seen
//     spot: a person or paw icon, red when urgent (child or last 24 h), teal
//     otherwise, with a small "Name · 2h" label under it
//   - filter chips: All / People / Pets (with counts)
//   - a dashed circle showing how far the alerts reach (2 / 5 / 10 km)
//   - a blue dot for "you are here", and a button to jump back to it
//   - tapping a pin opens a preview card at the bottom with "Open Report"
//     and "Sighting" buttons
// Police/admin also see:
//   - sightings from the last 7 days (orange = new, green = confirmed)
//
// "Live" means: when a case is approved/found or a sighting comes in,
// the map updates by itself (Supabase Realtime).
//
// Two map engines, same pins:
//   - GOOGLE MAPS when VITE_GOOGLE_MAPS_KEY is set in .env
//   - the free OpenStreetMap map (Leaflet) otherwise, or if Google fails

import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { supabase, casePhotoUrl } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { getCurrentPosition, distanceKm } from '../lib/geo'
import { timeAgo } from '../lib/dates'
import { hasGoogleMaps, loadGoogleMaps, GOOGLE_MAP_ID } from '../lib/googleMaps'
import Icon from '../components/Icons'

const INDIA_CENTER = { lat: 20.59, lng: 78.96 }
const SIGHTING_COLORS = { new: '#f59e0b', confirmed: '#16a34a' }
const TEAL = '#00494f'
const URGENT = '#be0037'
const DAY = 24 * 60 * 60 * 1000

// small line icons for the pins (same drawings as components/Icons.jsx)
const PIN_ICONS = {
  person: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7.5 9a7.5 7.5 0 0 1 15 0',
  pet: 'M12 13c-2.8 0-5 2.6-5 5 0 1.4 1.1 2 2.3 2 1 0 1.8-.5 2.7-.5s1.7.5 2.7.5c1.2 0 2.3-.6 2.3-2 0-2.4-2.2-5-5-5zM5.5 12a1.8 2.2 0 1 0 0-4.4 1.8 2.2 0 0 0 0 4.4zm13 0a1.8 2.2 0 1 0 0-4.4 1.8 2.2 0 0 0 0 4.4zM9 8.4a1.9 2.4 0 1 0 0-4.8 1.9 2.4 0 0 0 0 4.8zm6 0a1.9 2.4 0 1 0 0-4.8 1.9 2.4 0 0 0 0 4.8z',
}

// "Urgent" = a child, or last seen less than a day ago
export const isUrgent = (c) =>
  Date.now() - new Date(c.last_seen_at).getTime() < DAY || (c.kind !== 'pet' && c.age != null && c.age < 18)

// "45m", "2h", "3d": the short time on a pin label
function shortAgo(dateString) {
  const m = Math.max(1, Math.round((Date.now() - new Date(dateString).getTime()) / 60000))
  if (m < 60) return `${m}m`
  const h = Math.round(m / 60)
  return h < 48 ? `${h}h` : `${Math.round(h / 24)}d`
}

// Builds one pin: a round icon (red or teal) with a white edge, and a white
// name label under it. Plain page elements (not React), because the map
// engines draw the pins themselves. Text is set with textContent, so a name
// typed by the public can never run code.
function pinElement(c, selected) {
  const wrap = document.createElement('div')
  wrap.className = 'map-pin'
  wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer;transform:translate(0,0)'
  const size = selected ? 46 : 40
  const dot = document.createElement('div')
  dot.style.cssText =
    `width:${size}px;height:${size}px;border-radius:50%;display:flex;align-items:center;justify-content:center;` +
    `background:${isUrgent(c) ? URGENT : TEAL};color:#fff;border:2px solid #fff;` +
    `box-shadow:0 2px 6px rgba(16,20,20,.25);transition:transform 120ms ease-out`
  dot.innerHTML =
    `<svg viewBox="0 0 24 24" width="${selected ? 22 : 18}" height="${selected ? 22 : 18}" fill="none" stroke="currentColor" ` +
    `stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${PIN_ICONS[c.kind === 'pet' ? 'pet' : 'person']}"/></svg>`
  const label = document.createElement('div')
  label.textContent = `${c.full_name.split(' ')[0]} · ${shortAgo(c.last_seen_at)}`
  label.style.cssText =
    'padding:1px 8px;border-radius:9999px;background:#fff;border:1px solid #bec8ca;white-space:nowrap;' +
    "font:600 12px/16px 'Instrument Sans Variable',system-ui,sans-serif;color:#191c1d;box-shadow:0 1px 2px rgba(16,20,20,.08)"
  wrap.append(dot, label)
  return wrap
}

// Small popup for police sighting dots
function sightingPopup(s, onOpen) {
  const div = document.createElement('div')
  div.style.minWidth = '150px'
  const lines = [[`Sighting: ${s.case?.full_name ?? ''}`, true], [`${timeAgo(s.seen_at)} · ${s.review_status}`], [s.notes ? s.notes.slice(0, 120) : '']]
  lines.forEach(([text, bold]) => {
    if (!text) return
    const p = document.createElement('div')
    p.textContent = text
    if (bold) p.style.fontWeight = '600'
    div.appendChild(p)
  })
  const a = document.createElement('a')
  a.href = '#'
  a.textContent = 'Open case →'
  a.style.cssText = `display:block;margin-top:6px;color:${TEAL};font-weight:600`
  a.addEventListener('click', (e) => { e.preventDefault(); onOpen() })
  div.appendChild(a)
  return div
}

// =====================================================================
// GOOGLE MAPS version
// =====================================================================
function GoogleLiveMap({ cases, sightings, showSightings, selectedId, onSelect, locateRef, onFail }) {
  const navigate = useNavigate()
  const divRef = useRef(null)
  const mapRef = useRef(null)
  const gRef = useRef(null)
  const infoRef = useRef(null)
  const shapes = useRef([])
  const sightingShapes = useRef([])
  const fittedRef = useRef(false)
  const meRef = useRef(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    window.gm_authFailure = () => onFail('Google Maps key was refused, showing the free map instead.')
    loadGoogleMaps()
      .then(async (maps) => {
        if (cancelled) return
        const { Map } = await maps.importLibrary('maps')
        await maps.importLibrary('marker')
        const map = new Map(divRef.current, {
          center: INDIA_CENTER, zoom: 5, mapId: GOOGLE_MAP_ID, colorScheme: 'LIGHT',
          disableDefaultUI: true, zoomControl: true, gestureHandling: 'greedy', clickableIcons: false,
        })
        map.addListener('click', () => onSelect(null))
        gRef.current = maps
        mapRef.current = map
        infoRef.current = new maps.InfoWindow()
        setReady(true)
        const pos = await getCurrentPosition()
        if (pos && !cancelled) {
          meRef.current = pos
          new maps.Circle({ map, center: pos, radius: 40, strokeColor: '#fff', strokeWeight: 3, fillColor: '#2563eb', fillOpacity: 1, clickable: false })
          if (!fittedRef.current) { map.setCenter(pos); map.setZoom(12) }
        }
      })
      .catch((e) => onFail(e.message))
    locateRef.current = () => { if (meRef.current && mapRef.current) { mapRef.current.panTo(meRef.current); mapRef.current.setZoom(14) } }
    return () => { cancelled = true; window.gm_authFailure = undefined }
  }, [onFail, onSelect, locateRef])

  useEffect(() => {
    if (!ready) return
    const maps = gRef.current
    const map = mapRef.current
    shapes.current.forEach((s) => (s.setMap ? s.setMap(null) : (s.map = null)))
    shapes.current = []
    cases.forEach((c) => {
      const position = { lat: c.last_seen_lat, lng: c.last_seen_lng }
      const color = isUrgent(c) ? URGENT : TEAL
      const circle = new maps.Circle({
        map, center: position, radius: c.alert_radius_km * 1000,
        strokeColor: color, strokeOpacity: 0.35, strokeWeight: 1, fillColor: color, fillOpacity: 0.06, clickable: false,
      })
      const pin = new maps.marker.AdvancedMarkerElement({ map, position, content: pinElement(c, c.id === selectedId), title: c.full_name })
      pin.addListener('click', () => onSelect(c.id))
      shapes.current.push(circle, pin)
    })
    if (cases.length && !fittedRef.current) {
      fittedRef.current = true
      const bounds = new maps.LatLngBounds()
      cases.forEach((c) => bounds.extend({ lat: c.last_seen_lat, lng: c.last_seen_lng }))
      map.fitBounds(bounds, 70)
      if (cases.length === 1) maps.event.addListenerOnce(map, 'idle', () => map.getZoom() > 14 && map.setZoom(14))
    }
  }, [ready, cases, selectedId, onSelect])

  useEffect(() => {
    if (!ready) return
    const maps = gRef.current
    sightingShapes.current.forEach((s) => s.setMap(null))
    sightingShapes.current = []
    if (!showSightings) return
    sightings.forEach((s) => {
      const position = { lat: s.lat, lng: s.lng }
      const dot = new maps.Marker({
        map: mapRef.current, position,
        icon: { path: maps.SymbolPath.CIRCLE, scale: 7, strokeColor: '#fff', strokeWeight: 2, fillColor: SIGHTING_COLORS[s.review_status] ?? '#f59e0b', fillOpacity: 1 },
      })
      dot.addListener('click', () => {
        infoRef.current.setContent(sightingPopup(s, () => navigate(`/police/case/${s.case_id}`)))
        infoRef.current.setPosition(position)
        infoRef.current.open({ map: mapRef.current })
      })
      sightingShapes.current.push(dot)
    })
  }, [ready, sightings, showSightings, navigate])

  return <div ref={divRef} className="absolute inset-0" />
}

// =====================================================================
// Free OpenStreetMap version (Leaflet)
// =====================================================================
function FreeLiveMap({ cases, sightings, showSightings, selectedId, onSelect, locateRef }) {
  const navigate = useNavigate()
  const mapDivRef = useRef(null)
  const mapRef = useRef(null)
  const casesLayerRef = useRef(null)
  const sightingsLayerRef = useRef(null)
  const fittedRef = useRef(false)
  const meRef = useRef(null)

  useEffect(() => {
    const map = L.map(mapDivRef.current, { zoomControl: false }).setView([INDIA_CENTER.lat, INDIA_CENTER.lng], 5)
    L.control.zoom({ position: 'topleft' }).addTo(map) // top-left, so it never covers the preview card
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors',
    }).addTo(map)
    casesLayerRef.current = L.layerGroup().addTo(map)
    sightingsLayerRef.current = L.layerGroup().addTo(map)
    map.on('click', () => onSelect(null))
    mapRef.current = map

    getCurrentPosition().then((pos) => {
      if (!pos || !mapRef.current) return
      meRef.current = pos
      L.circleMarker([pos.lat, pos.lng], { radius: 8, color: '#fff', weight: 3, fillColor: '#2563eb', fillOpacity: 1 })
        .bindTooltip('You are here').addTo(mapRef.current)
      if (!fittedRef.current) mapRef.current.setView([pos.lat, pos.lng], 12)
    })
    locateRef.current = () => { if (meRef.current && mapRef.current) mapRef.current.flyTo([meRef.current.lat, meRef.current.lng], 14, { duration: 0.6 }) }

    return () => { map.remove(); mapRef.current = null; fittedRef.current = false }
  }, [onSelect, locateRef])

  useEffect(() => {
    const layer = casesLayerRef.current
    if (!layer) return
    layer.clearLayers()
    cases.forEach((c) => {
      const point = [c.last_seen_lat, c.last_seen_lng]
      const color = isUrgent(c) ? URGENT : TEAL
      L.circle(point, { radius: c.alert_radius_km * 1000, color, opacity: 0.35, weight: 1, dashArray: '5 5', fillOpacity: 0.06, interactive: false }).addTo(layer)
      const selected = c.id === selectedId
      L.marker(point, {
        icon: L.divIcon({ html: pinElement(c, selected), className: '', iconSize: [90, 64], iconAnchor: [45, selected ? 23 : 20] }),
        zIndexOffset: selected ? 1000 : 0,
      })
        .on('click', (e) => { L.DomEvent.stopPropagation(e); onSelect(c.id) })
        .addTo(layer)
    })
    if (cases.length && !fittedRef.current && mapRef.current) {
      fittedRef.current = true
      const bounds = L.latLngBounds(cases.map((c) => [c.last_seen_lat, c.last_seen_lng]))
      mapRef.current.fitBounds(bounds.pad(0.3), { maxZoom: 14 })
    }
  }, [cases, selectedId, onSelect])

  useEffect(() => {
    const layer = sightingsLayerRef.current
    if (!layer) return
    layer.clearLayers()
    if (!showSightings) return
    sightings.forEach((s) => {
      L.circleMarker([s.lat, s.lng], { radius: 7, color: '#fff', weight: 2, fillColor: SIGHTING_COLORS[s.review_status] ?? '#f59e0b', fillOpacity: 1 })
        .bindPopup(sightingPopup(s, () => navigate(`/police/case/${s.case_id}`)))
        .addTo(layer)
    })
  }, [sightings, showSightings, navigate])

  return <div ref={mapDivRef} className="absolute inset-0" />
}

// =====================================================================
// The page
// =====================================================================
export default function MapPage() {
  const { t } = useTranslation()
  const { role } = useAuth()
  const isStaff = role === 'police' || role === 'admin'

  const [cases, setCases] = useState([])
  const [sightings, setSightings] = useState([])
  const [showSightings, setShowSightings] = useState(true)
  const [filter, setFilter] = useState('all')   // all | person | pet
  const [selectedId, setSelectedId] = useState(null)
  const [me, setMe] = useState(null)             // my location, for "1.2 km away"
  const [error, setError] = useState('')
  const [useGoogle, setUseGoogle] = useState(hasGoogleMaps)
  const [notice, setNotice] = useState('')
  const locateRef = useRef(() => {})

  // stable functions (so the map isn't rebuilt on every render)
  const failRef = useRef((msg) => { setNotice(msg); setUseGoogle(false) })
  const selectRef = useRef((id) => setSelectedId(id))

  useEffect(() => { getCurrentPosition().then(setMe) }, [])

  // Load data, and reload whenever something changes (live)
  useEffect(() => {
    async function loadCases() {
      const { data, error } = await supabase
        .from('missing_persons')
        .select('id, full_name, age, photo_path, last_seen_at, last_seen_address, last_seen_lat, last_seen_lng, alert_radius_km, kind, species, breed, description')
        .eq('status', 'active')
        .limit(500)
      if (error) setError('Could not load cases: ' + error.message)
      else setCases(data)
    }
    async function loadSightings() {
      if (!isStaff) return setSightings([])
      const weekAgo = new Date(Date.now() - 7 * DAY).toISOString()
      const { data, error } = await supabase
        .from('sightings')
        .select('id, case_id, seen_at, lat, lng, notes, review_status, case:missing_persons(full_name, status)')
        .neq('review_status', 'dismissed')
        .gte('seen_at', weekAgo)
        .order('seen_at', { ascending: false })
        .limit(500)
      if (error) setError('Could not load sightings: ' + error.message)
      else setSightings(data.filter((s) => s.case?.status === 'active'))
    }
    loadCases()
    loadSightings()

    const channel = supabase
      .channel('live-map')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'missing_persons' }, loadCases)
    if (isStaff) channel.on('postgres_changes', { event: '*', schema: 'public', table: 'sightings' }, loadSightings)
    channel.subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [isStaff])

  const counts = useMemo(() => ({
    all: cases.length,
    person: cases.filter((c) => c.kind !== 'pet').length,
    pet: cases.filter((c) => c.kind === 'pet').length,
  }), [cases])
  const shown = useMemo(
    () => (filter === 'all' ? cases : cases.filter((c) => (filter === 'pet' ? c.kind === 'pet' : c.kind !== 'pet'))),
    [cases, filter],
  )
  const selected = shown.find((c) => c.id === selectedId) || null

  const mapProps = { cases: shown, sightings, showSightings, selectedId, onSelect: selectRef.current, locateRef }
  const chips = [
    ['all', null, t('home.allPins', { count: counts.all })],
    ['person', 'user', t('home.peopleCount', { count: counts.person })],
    ['pet', 'paw', t('home.petsCount', { count: counts.pet })],
  ]

  return (
    <div className="flex flex-col gap-3">
      {/* Title row + "4 active nearby" */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="bk-title !p-0">{t('home.liveMap')}</h2>
        <span className="meta px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container">
          {t('home.activeNearby', { count: shown.length })}
        </span>
      </div>

      {/* Filter chips */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar" role="group" aria-label="Map filters">
        {chips.map(([key, icon, label]) => (
          <button key={key} type="button" aria-pressed={filter === key} className="chip shrink-0"
            onClick={() => { setFilter(key); setSelectedId(null) }}>
            {icon && <Icon name={icon} className={`w-4 h-4 ${filter === key ? '' : 'text-primary'}`} />}
            {label}
          </button>
        ))}
      </div>

      {error && <p className="text-red-600 text-sm">{error}</p>}
      {notice && <p className="text-xs text-muted">{notice}</p>}

      {/* The map, with the locate button and the preview card floating on it */}
      <div className="relative h-[calc(100dvh-15.5rem)] min-h-96 rounded-[16px] overflow-hidden border border-outline-variant bg-surface-container isolate">
        {useGoogle
          ? <GoogleLiveMap {...mapProps} onFail={failRef.current} />
          : <FreeLiveMap {...mapProps} />}

        <button type="button" onClick={() => locateRef.current()} aria-label={t('home.centerMe')} data-tip={t('home.centerMe')}
          className="absolute top-3 right-3 z-[500] w-10 h-10 rounded-full bg-white border border-outline-variant shadow-sm flex items-center justify-center text-on-surface">
          <Icon name="locate" className="w-5 h-5" />
        </button>

        {selected && <PreviewCard c={selected} me={me} t={t} isStaff={isStaff} />}
      </div>

      {/* Legend (+ police sightings switch) */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 meta">
        <span className="flex items-center gap-1"><i className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: URGENT }} />{t('home.urgent')}</span>
        <span className="flex items-center gap-1"><i className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: TEAL }} />{t('home.missingLabel')}</span>
        <span className="flex items-center gap-1"><i className="w-2.5 h-2.5 rounded-full inline-block bg-blue-600" />You</span>
        {isStaff && (
          <label className="flex items-center gap-1">
            <input type="checkbox" checked={showSightings} onChange={(e) => setShowSightings(e.target.checked)} />
            Sightings ({sightings.length})
          </label>
        )}
      </div>
    </div>
  )
}

// The card at the bottom of the map for the chosen pin
function PreviewCard({ c, me, t, isStaff }) {
  const pet = c.kind === 'pet'
  const title = pet
    ? [c.full_name, c.breed || t(`pets.sp_${c.species || 'other'}`)].join(' · ')
    : `${c.full_name}${c.age != null ? `, ${c.age}` : ''}`
  const place = [c.last_seen_address, c.description].filter(Boolean).join(' · ')
  const km = me ? distanceKm(me, { lat: c.last_seen_lat, lng: c.last_seen_lng }) : null
  const meta = [timeAgo(c.last_seen_at), km != null && t('home.kmAway', { km: km.toFixed(1) })].filter(Boolean).join(' · ')
  const urgent = isUrgent(c)

  return (
    <article key={c.id} className="absolute bottom-3 left-3 right-3 z-[500] rounded-[12px] bg-white border border-outline-variant p-3 flex flex-col gap-3"
      style={{ boxShadow: 'var(--shadow-md)', animation: 'enter-arc 240ms var(--ease-out) both' }}>
      <div className="flex items-center gap-3">
        <img src={casePhotoUrl(c.photo_path)} alt={c.full_name} className="w-16 h-16 rounded-[10px] object-cover shrink-0 bg-surface-container" />
        <div className="min-w-0 flex-1 flex flex-col gap-1">
          <div className="flex items-center justify-between gap-1">
            <h3 className="font-display text-base font-semibold truncate">{title}</h3>
            <span className={urgent ? 'bk-chip shrink-0' : 'bk-chip bk-chip-blue shrink-0'}>{urgent ? t('home.urgent') : t('home.missingLabel')}</span>
          </div>
          {place && <p className="text-sm text-on-surface-variant truncate">{place}</p>}
          <span className="meta">{meta}</span>
        </div>
      </div>
      <footer className="flex items-center gap-2">
        <Link to={isStaff ? `/police/case/${c.id}` : `/case/${c.id}`} className="bk-btn bk-btn-orange flex-1 !min-h-10 !py-2">{t('home.openReport')}</Link>
        <Link to={`/report?case=${c.id}`} className="bk-btn bk-btn-urgent !min-h-10 !py-2">{t('home.sighting')}</Link>
      </footer>
    </article>
  )
}
