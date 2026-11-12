// Image protégée : la photo n'est servie qu'avec le jeton, on la charge donc via axios puis on l'affiche en blob.
import { useEffect, useState } from 'react'
import { api } from '../api/client'

export function Avatar({ etudiantId, a_photo, nom = '', taille = 'h-10 w-10' }) {
  const [src, setSrc] = useState(null)
  useEffect(() => {
    let url, annule = false
    if (a_photo && etudiantId) {
      api.blob(`/etudiants/${etudiantId}/photo`).then((b) => { if (!annule) { url = URL.createObjectURL(b); setSrc(url) } }).catch(() => {})
    } else setSrc(null)
    return () => { annule = true; if (url) URL.revokeObjectURL(url) }
  }, [etudiantId, a_photo])
  const initiales = nom.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('')
  return src
    ? <img src={src} alt={`Photo de ${nom}`} className={`${taille} shrink-0 rounded-full object-cover`} />
    : <div aria-hidden className={`${taille} flex shrink-0 items-center justify-center rounded-full bg-encre text-sm font-bold text-white`}>{initiales || '?'}</div>
}
