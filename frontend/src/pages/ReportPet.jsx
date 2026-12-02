// ReportPet.jsx: the form an owner fills in when their pet is lost: /pets/new
//
// It works like the missing-person form, but simpler:
//   - any logged-in user can use it (no "family" account needed)
//   - no police approval: the pet appears on the map and alerts start at once
//     (the database does this, see supabase/017_pet_finding.sql)
//   - asks for species, breed and colour instead of height
//
// When "Submit" is pressed:
//   1. the photo is shrunk on the phone (fast upload on slow internet)
//   2. it's uploaded to Supabase Storage: case-photos/<user-id>/<random-id>.jpg
//   3. a row is saved in missing_persons with kind = 'pet'

import { lazy, Suspense, useState } from 'react'
import { useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { supabase } from '../lib/supabase'
import { compressImage } from '../lib/compressImage'
import { randomId } from '../lib/randomId'
import { nowForInput } from '../lib/dates'
import { useAuth } from '../context/AuthContext'
import PhotoPicker from '../components/PhotoPicker'

const LocationPicker = lazy(() => import('../components/LocationPicker.jsx'))

export const SPECIES = ['dog', 'cat', 'bird', 'other']
export const SPECIES_EMOJI = { dog: '🐕', cat: '🐈', bird: '🦜', other: '🐾' }

// embedded = shown inside the Post Alert tab (then the page title is left out)
export default function ReportPet({ embedded = false }) {
  const { t } = useTranslation()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    full_name: '', // the pet's name (same column as a person's name)
    species: 'dog',
    breed: '',
    colour: '',
    age: '',
    gender: '',
    description: '',
    last_seen_at: nowForInput(),
    last_seen_address: '',
  })
  const [point, setPoint] = useState(null)
  const [photo, setPhoto] = useState(null)
  const [photoPreview, setPhotoPreview] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }))

  async function handlePhoto(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setError('')
    try {
      const small = await compressImage(file)
      setPhoto(small)
      setPhotoPreview(URL.createObjectURL(small))
    } catch (err) {
      setError(err.message)
    }
  }

  // Returns an error message, or '' when the form is fine
  function validate() {
    if (form.full_name.trim().length < 1) return t('pets.errName')
    if (form.age && (form.age < 0 || form.age > 40)) return t('pets.errAge')
    if (!form.last_seen_at) return t('pets.errWhen')
    if (new Date(form.last_seen_at) > new Date()) return t('pets.errFuture')
    if (!point) return t('pets.errPlace')
    if (!photo) return t('pets.errPhoto')
    return ''
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const problem = validate()
    if (problem) return setError(problem)
    setBusy(true)
    setError('')

    // 1) Upload the photo into the user's own folder (storage rules require this)
    const photoPath = `${user.id}/${randomId()}.jpg`
    const upload = await supabase.storage.from('case-photos').upload(photoPath, photo, { contentType: 'image/jpeg' })
    if (upload.error) {
      setError(t('pets.errUpload') + ' ' + upload.error.message)
      setBusy(false)
      return
    }

    // 2) Save the pet. Empty optional fields are sent as null ("unknown").
    const { data, error: insertError } = await supabase.from('missing_persons').insert({
      kind: 'pet',
      full_name: form.full_name.trim(),
      species: form.species,
      breed: form.breed.trim() || null,
      colour: form.colour.trim() || null,
      age: form.age === '' ? null : Number(form.age),
      gender: form.gender || null,
      description: form.description.trim() || null,
      last_seen_at: new Date(form.last_seen_at).toISOString(),
      last_seen_address: form.last_seen_address.trim() || null,
      last_seen_lat: point.lat,
      last_seen_lng: point.lng,
      photo_path: photoPath,
    }).select('id').single()

    if (insertError) {
      await supabase.storage.from('case-photos').remove([photoPath]) // no orphan photo
      setError(t('pets.errSave') + ' ' + insertError.message)
      setBusy(false)
      return
    }

    // 3) Done: open the pet's public page (ready to share)
    navigate(`/case/${data.id}`, { replace: true })
  }

  const labelClass = 'block text-sm font-semibold mb-1'

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {!embedded && <h2 className="bk-liquid bk-title">{t('pets.reportTitle')}</h2>}

      {/* ---- Photo ---- */}
      <section className="bk-sheet space-y-2">
        <label className={labelClass}>{t('pets.photo')} *</label>
        <p className="text-xs text-muted">{t('pets.photoHint')}</p>
        {photoPreview && <img src={photoPreview} alt="" className="w-32 h-32 object-cover rounded-lg" />}
        <PhotoPicker onChange={handlePhoto} hasPhoto={Boolean(photoPreview)} />
      </section>

      {/* ---- About the pet ---- */}
      <section className="bk-sheet space-y-3">
        <div>
          <label className={labelClass}>{t('pets.name')} *</label>
          <input className="bk-input" value={form.full_name} maxLength={100}
            onChange={(e) => update('full_name', e.target.value)} />
        </div>
        <div>
          <label className={labelClass}>{t('pets.species')}</label>
          {/* big tap targets instead of a small dropdown */}
          <div className="grid grid-cols-4 gap-2">
            {SPECIES.map((s) => (
              <button key={s} type="button" onClick={() => update('species', s)}
                aria-pressed={form.species === s}
                className={`bk-btn !px-1 !py-3 flex-col !gap-1 ${form.species === s ? 'bk-btn-orange' : 'bk-btn-ghost'}`}>
                <span className="text-xl" aria-hidden="true">{SPECIES_EMOJI[s]}</span>
                <span className="text-xs">{t(`pets.sp_${s}`)}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>{t('pets.breed')}</label>
            <input className="bk-input" maxLength={60} placeholder={t('pets.breedHint')}
              value={form.breed} onChange={(e) => update('breed', e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>{t('pets.colour')}</label>
            <input className="bk-input" maxLength={60} placeholder={t('pets.colourHint')}
              value={form.colour} onChange={(e) => update('colour', e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>{t('pets.age')}</label>
            <input className="bk-input" type="number" inputMode="numeric" min="0" max="40"
              value={form.age} onChange={(e) => update('age', e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>{t('pets.sex')}</label>
            <select className="bk-input" value={form.gender} onChange={(e) => update('gender', e.target.value)}>
              <option value="">{t('pets.unknown')}</option>
              <option value="male">{t('pets.male')}</option>
              <option value="female">{t('pets.female')}</option>
            </select>
          </div>
        </div>
        <div>
          <label className={labelClass}>{t('pets.description')}</label>
          <textarea className="bk-input" rows="3" maxLength={2000} placeholder={t('pets.descriptionHint')}
            value={form.description} onChange={(e) => update('description', e.target.value)} />
        </div>
      </section>

      {/* ---- Last seen ---- */}
      <section className="bk-sheet space-y-3">
        <div>
          <label className={labelClass}>{t('pets.when')} *</label>
          <input className="bk-input min-w-0 appearance-none" type="datetime-local" max={nowForInput()}
            value={form.last_seen_at} onChange={(e) => update('last_seen_at', e.target.value)} />
        </div>
        <div>
          <label className={labelClass}>{t('pets.where')} *</label>
          <Suspense fallback={<div className="h-64 rounded-lg bg-slate-100" />}>
            <LocationPicker value={point} onChange={setPoint} />
          </Suspense>
        </div>
        <div>
          <label className={labelClass}>{t('pets.landmark')}</label>
          <input className="bk-input" maxLength={300} placeholder={t('pets.landmarkHint')}
            value={form.last_seen_address} onChange={(e) => update('last_seen_address', e.target.value)} />
        </div>
      </section>

      {error && <p key={error} className="shake text-red-600 text-sm bg-red-50 rounded-lg p-3" role="alert">{error}</p>}

      <button type="submit" disabled={busy} data-haptic="strong" className="w-full bk-btn bk-btn-orange !py-4 !text-sm">
        {busy ? t('pets.submitting') : t('pets.submit')}
      </button>
      <p className="text-xs text-muted text-center">{t('pets.submitNote')}</p>
    </form>
  )
}
