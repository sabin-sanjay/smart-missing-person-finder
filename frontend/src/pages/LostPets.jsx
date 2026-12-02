// LostPets.jsx: the pet-finding home page: /pets
//
//   - "Report a lost pet" button (opens /pets/new; asks to log in first)
//   - "My pets": the owner's own lost pets, with "Found" and "Delete" buttons
//   - every lost pet that is still missing, newest first, with a filter
//     (all / dogs / cats / birds / other). Tapping one opens its page,
//     where people can report a sighting or share a poster.

import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { supabase, casePhotoUrl } from '../lib/supabase'
import { timeAgo } from '../lib/dates'
import { useAuth } from '../context/AuthContext'
import StatusBadge from '../components/StatusBadge'
import { SPECIES, SPECIES_EMOJI } from './ReportPet'

const COLUMNS = 'id, full_name, species, breed, colour, photo_path, status, last_seen_at, last_seen_address, reported_by'

export default function LostPets() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const [pets, setPets] = useState([])      // all missing pets (public)
  const [mine, setMine] = useState([])      // this user's own pets (any status)
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    // Everyone's pets that are still missing (newest first, at most 60)
    supabase.from('missing_persons').select(COLUMNS)
      .eq('kind', 'pet').eq('status', 'active')
      .order('last_seen_at', { ascending: false }).limit(60)
      .then(({ data, error }) => {
        if (error) setError(t('pets.errLoad'))
        else setPets(data)
        setLoading(false)
      })
  }, [t])

  useEffect(() => {
    if (!user) return
    supabase.from('missing_persons').select(COLUMNS)
      .eq('kind', 'pet').eq('reported_by', user.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => setMine(data || []))
  }, [user])

  // The owner marks their pet as found: alerts stop, everyone who helped is told
  async function markFound(p) {
    if (!window.confirm(t('pets.confirmFound', { name: p.full_name }))) return
    const { error } = await supabase.from('missing_persons').update({ status: 'found' }).eq('id', p.id)
    if (error) return setError(error.message)
    setMine((list) => list.map((x) => (x.id === p.id ? { ...x, status: 'found' } : x)))
    setPets((list) => list.filter((x) => x.id !== p.id))
  }

  async function remove(p) {
    if (!window.confirm(t('pets.confirmDelete', { name: p.full_name }))) return
    const { error } = await supabase.from('missing_persons').delete().eq('id', p.id)
    if (error) return setError(t('pets.errDelete'))
    if (p.photo_path) await supabase.storage.from('case-photos').remove([p.photo_path])
    setMine((list) => list.filter((x) => x.id !== p.id))
    setPets((list) => list.filter((x) => x.id !== p.id))
  }

  const shown = filter === 'all' ? pets : pets.filter((p) => p.species === filter)
  const details = (p) => [t(`pets.sp_${p.species || 'other'}`), p.breed, p.colour].filter(Boolean).join(' · ')

  return (
    <div className="space-y-4">
      <section className="bk-panel space-y-3">
        <span className="bk-chip">🐾 {t('pets.chip')}</span>
        <h2 className="text-[1.9rem] leading-tight tracking-[-0.02em]">{t('pets.title')}</h2>
        <p className="text-sm text-white/75">{t('pets.intro')}</p>
        <Link to="/pets/new" data-haptic="strong" className="w-full bk-btn bk-btn-orange !py-4 !text-sm">
          + {t('pets.reportButton')}
        </Link>
      </section>

      {error && <p className="text-red-600 text-sm bg-red-50 rounded-lg p-3" role="alert">{error}</p>}

      {/* ---- The owner's own pets ---- */}
      {mine.length > 0 && (
        <section className="space-y-2">
          <h3 className="bk-label">{t('pets.myPets')}</h3>
          {mine.map((p) => (
            <div key={p.id} className="bk-sheet flex gap-3 items-center">
              <img src={casePhotoUrl(p.photo_path)} alt="" className="w-16 h-16 object-cover rounded-lg shrink-0" />
              <div className="min-w-0 flex-1">
                <Link to={`/case/${p.id}`} className="font-semibold block truncate">{p.full_name}</Link>
                <StatusBadge status={p.status} />
                {p.status === 'active' && (
                  <div className="flex gap-2 mt-2">
                    <button type="button" onClick={() => markFound(p)} className="bk-btn bk-btn-orange !py-1.5 !px-3 !text-xs">
                      ✓ {t('pets.found')}
                    </button>
                    <button type="button" onClick={() => remove(p)} className="bk-btn bk-btn-ghost !py-1.5 !px-3 !text-xs">
                      {t('pets.delete')}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* ---- Everyone's missing pets ---- */}
      <section className="space-y-3">
        <h3 className="bk-label">{t('pets.missingNow')}</h3>
        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label={t('pets.species')}>
          {['all', ...SPECIES].map((s) => (
            <button key={s} type="button" onClick={() => setFilter(s)} aria-pressed={filter === s}
              className={`glass-pill text-xs font-semibold px-4 py-2 shrink-0 ${filter === s ? '!bg-white !text-black' : ''}`}>
              {s === 'all' ? t('pets.all') : `${SPECIES_EMOJI[s]} ${t(`pets.sp_${s}`)}`}
            </button>
          ))}
        </div>

        {loading && <div className="skeleton h-24" />}
        {!loading && shown.length === 0 && <p className="bk-sheet text-sm text-muted text-center">{t('pets.none')}</p>}

        <div className="grid grid-cols-2 gap-3 stagger">
          {shown.map((p, i) => (
            <Link key={p.id} to={`/case/${p.id}`} className="bk-sheet !p-2 block" style={{ '--i': i }}>
              <img src={casePhotoUrl(p.photo_path)} alt={p.full_name} loading="lazy"
                className="w-full aspect-square object-cover rounded-lg bg-slate-100" />
              <p className="font-semibold mt-2 truncate">{SPECIES_EMOJI[p.species] || '🐾'} {p.full_name}</p>
              <p className="text-xs text-muted truncate">{details(p)}</p>
              <p className="text-xs text-muted truncate">{timeAgo(p.last_seen_at)}{p.last_seen_address ? ` · ${p.last_seen_address}` : ''}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
