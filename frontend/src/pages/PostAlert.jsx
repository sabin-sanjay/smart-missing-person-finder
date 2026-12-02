// PostAlert.jsx: the "Post Alert" tab of the bottom menu: /post
//
// Add a case right here, without opening another page:
//   - a Person / Pet switch at the top
//   - the matching form straight below it:
//       Person -> the missing-person form (police approve it before alerts go out;
//                 a normal account is switched to a family account automatically)
//       Pet    -> the lost-pet form (alerts go out at once)
//   - not logged in: a Log in button instead of the form
//   - at the bottom: a shortcut to report a sighting

import { lazy, Suspense, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext'
import Icon from '../components/Icons'

// the two forms are only downloaded when needed
const RegisterCase = lazy(() => import('./RegisterCase.jsx'))
const ReportPet = lazy(() => import('./ReportPet.jsx'))

export default function PostAlert() {
  const { t } = useTranslation()
  const { user } = useAuth()
  // ?type=pet opens the Pet form directly (e.g. from the Lost pets page)
  const [params, setParams] = useSearchParams()
  const [type, setType] = useState(params.get('type') === 'pet' ? 'pet' : 'person')

  function choose(next) {
    setType(next)
    setParams(next === 'pet' ? { type: 'pet' } : {}, { replace: true })
  }

  return (
    <div className="flex flex-col gap-3">
      <div>
        <h2 className="bk-title !p-0">{t('post.title')}</h2>
        <p className="text-sm text-on-surface-variant mt-1">{t('post.intro')}</p>
      </div>

      {/* Person / Pet switch */}
      <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-surface-container border border-outline-variant" role="tablist">
        {[['person', 'user', t('post.personTitle')], ['pet', 'paw', t('post.petTitle')]].map(([key, icon, label]) => (
          <button key={key} type="button" role="tab" aria-selected={type === key} onClick={() => choose(key)}
            className={'flex items-center justify-center gap-2 min-h-11 rounded-full text-sm font-semibold transition-colors ' +
              (type === key ? 'bg-primary text-white shadow-sm' : 'text-on-surface-variant')}>
            <Icon name={icon} className="w-[18px] h-[18px]" strokeWidth={2} />
            {label}
          </button>
        ))}
      </div>
      <p className="text-xs text-on-surface-variant -mt-1 px-1">{type === 'pet' ? t('post.petText') : t('post.personText')}</p>

      {/* The form itself */}
      {!user ? (
        <div className="bk-sheet flex items-center justify-between gap-3">
          <p className="text-sm">{t('post.needLogin')}</p>
          <Link to="/login" className="bk-btn bk-btn-orange !min-h-10 !py-2">{t('post.login')}</Link>
        </div>
      ) : (
        <Suspense fallback={<div className="skeleton h-64" />}>
          {type === 'pet' ? <ReportPet key="pet" embedded /> : <RegisterCase key="person" embedded />}
        </Suspense>
      )}

      {/* Saw someone? */}
      <article className="bk-sheet flex items-center gap-3 !bg-urgent-container !border-[#ffc9cc] mt-2">
        <span className="icon-circle !bg-urgent !text-white"><Icon name="alert" className="w-5 h-5" strokeWidth={2} /></span>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-sm font-semibold text-on-urgent-container">{t('post.sightingTitle')}</h3>
          <Link to="/report" className="text-sm font-semibold text-urgent underline">{t('post.sightingBtn')} →</Link>
        </div>
      </article>

      {user && (
        <div className="grid grid-cols-2 gap-2">
          <Link to="/my-cases" className="bk-btn bk-btn-ghost">{t('post.myCases')}</Link>
          <Link to="/pets" className="bk-btn bk-btn-ghost">{t('pets.myPets')}</Link>
        </div>
      )}
    </div>
  )
}
