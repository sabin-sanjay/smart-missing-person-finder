// PostAlert.jsx: the "Post Alert" tab of the bottom menu: /post
// (Lookout design). One place to start a missing report:
//   - A PERSON -> the missing-person form (needs a family, police or admin
//     account; a normal user can switch to a family account with one tap here)
//   - A PET    -> the lost-pet form (any logged-in user)
//   - plus a shortcut to report a sighting.

import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import Icon from '../components/Icons'

export default function PostAlert() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { user, role, refreshProfile } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const canReportPerson = ['family', 'police', 'admin'].includes(role)

  // A normal user becomes a "family" user, then goes straight to the form
  async function switchToFamily() {
    setBusy(true)
    setError('')
    const { error } = await supabase.from('profiles').update({ role: 'family' }).eq('id', user.id)
    if (error) {
      setError(error.message)
      setBusy(false)
      return
    }
    await refreshProfile?.()
    navigate('/my-cases/new')
  }

  return (
    <div className="flex flex-col gap-3">
      <div>
        <h2 className="bk-title !p-0">{t('post.title')}</h2>
        <p className="text-sm text-on-surface-variant mt-1">{t('post.intro')}</p>
      </div>

      {!user && (
        <div className="bk-sheet flex items-center justify-between gap-3">
          <p className="text-sm">{t('post.needLogin')}</p>
          <Link to="/login" className="bk-btn bk-btn-orange !min-h-10 !py-2">{t('post.login')}</Link>
        </div>
      )}

      {/* A person */}
      <article className="bk-sheet flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <span className="icon-circle"><Icon name="user" className="w-5 h-5" strokeWidth={2} /></span>
          <div className="min-w-0">
            <h3 className="font-display text-base font-semibold">{t('post.personTitle')}</h3>
            <p className="text-sm text-on-surface-variant">{t('post.personText')}</p>
          </div>
        </div>
        {user && !canReportPerson ? (
          <div className="flex flex-col gap-2">
            <p className="text-xs text-on-surface-variant">{t('post.needFamily')}</p>
            <button type="button" onClick={switchToFamily} disabled={busy} className="bk-btn bk-btn-orange">
              {t('post.switchFamily')}
            </button>
          </div>
        ) : (
          <Link to="/my-cases/new" className="bk-btn bk-btn-orange">{t('post.personBtn')}</Link>
        )}
      </article>

      {/* A pet */}
      <article className="bk-sheet flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <span className="icon-circle"><Icon name="paw" className="w-5 h-5" strokeWidth={1.8} /></span>
          <div className="min-w-0">
            <h3 className="font-display text-base font-semibold">{t('post.petTitle')}</h3>
            <p className="text-sm text-on-surface-variant">{t('post.petText')}</p>
          </div>
        </div>
        <Link to="/pets/new" className="bk-btn bk-btn-orange">{t('post.petBtn')}</Link>
      </article>

      {error && <p className="text-red-600 text-sm" role="alert">{error}</p>}

      {/* Saw someone? */}
      <article className="bk-sheet flex flex-col gap-3 !bg-urgent-container !border-[#ffc9cc]">
        <div className="flex items-start gap-3">
          <span className="icon-circle !bg-urgent !text-white"><Icon name="alert" className="w-5 h-5" strokeWidth={2} /></span>
          <div className="min-w-0">
            <h3 className="font-display text-base font-semibold text-on-urgent-container">{t('post.sightingTitle')}</h3>
            <p className="text-sm text-on-urgent-container/80">{t('post.sightingText')}</p>
          </div>
        </div>
        <Link to="/report" className="bk-btn bk-btn-urgent">{t('post.sightingBtn')}</Link>
      </article>

      {user && (
        <div className="grid grid-cols-2 gap-2">
          {canReportPerson && <Link to="/my-cases" className="bk-btn bk-btn-ghost">{t('post.myCases')}</Link>}
          <Link to="/pets" className="bk-btn bk-btn-ghost">{t('pets.myPets')}</Link>
        </div>
      )}
    </div>
  )
}
