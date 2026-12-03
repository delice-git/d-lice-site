import { useEffect, useMemo, useState } from 'react'
import logo from './logo.png'

// =====================================================================
//  Surprise de Noël — écran d'accueil affiché une fois par jour
//  du 1er décembre au 6 janvier.
//
//  ✏️  Pour écrire votre propre mot, remplacez le texte ci-dessous
//      (laissez '' pour n'afficher que les messages du jour).
// =====================================================================
const MOT_DU_PATRON = "Merci pour tout ce que vous faites. C'est grâce à vous que les gens repartent avec le sourire. Courage pour ces fêtes, on est une sacrée équipe !"

const MESSAGES = [
  'Chaque croissant que vous préparez commence la journée de quelqu’un. Merci !',
  'Les fêtes, c’est notre marathon. On le court ensemble, à notre rythme.',
  'Une bûche à la fois, un sourire à la fois : vous faites la magie de Noël à Huy.',
  'Derrière chaque vitrine qui brille, il y a votre travail. Soyez-en fiers.',
  'Les jours sont longs, mais les clients repartent heureux. Ça, c’est vous.',
  'Pensez à souffler entre deux fournées : une équipe reposée, c’est une équipe qui rit.',
  'Merci pour la bonne humeur, même quand le four chauffe et que la file s’allonge.',
  'Ce qu’on fabrique ensemble finit sur les tables de fête de toute une ville.',
  'Petit rappel : vous êtes indispensables. Le pain ne se fait pas tout seul !',
  'Encore quelques jours de rush, puis on lève notre verre ensemble.',
]

// Période de Noël : du 1er décembre au 6 janvier
export function isNoelSeason(d = new Date()) {
  const m = d.getMonth(), day = d.getDate()
  return m === 11 || (m === 0 && day <= 6)
}

// espace insécable avant ! ? : ; (typographie française : pas de « ! » seul en début de ligne)
const fr = t => t.replace(/ ([!?:;»])/g, '\u00a0$1')

const todayKey = () => new Date().toLocaleDateString('sv-SE')
const STORE = 'ltdd-noel-vu'

function alreadySeenToday() {
  try { return localStorage.getItem(STORE) === todayKey() } catch { return false }
}
function markSeen() {
  try { localStorage.setItem(STORE, todayKey()) } catch { /* navigation privée */ }
}

function countdown(now = new Date()) {
  const y = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear()
  const xmas = new Date(y, 11, 25)
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const days = Math.round((xmas - start) / 86400000)
  if (days > 1) return { big: String(days), small: `jours avant Noël` }
  if (days === 1) return { big: '1', small: 'jour avant Noël… c’est demain !' }
  if (days === 0) return { big: '🎄', small: 'Joyeux Noël !' }
  if (now.getMonth() === 11) return { big: '✨', small: 'Bientôt la nouvelle année' }
  return { big: '🥂', small: 'Bonne année !' }
}

export default function NoelWelcome({ name, isStaff, shopName, force = false, onClose }) {
  const [open, setOpen] = useState(() => force || (isNoelSeason() && !alreadySeenToday()))
  const [leaving, setLeaving] = useState(false)

  const now = new Date()
  const cd = countdown(now)
  const afterXmas = now.getMonth() === 0 || (now.getMonth() === 11 && now.getDate() > 25)
  // un message différent chaque jour (le même pour tout le monde)
  const msg = MESSAGES[Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000) % MESSAGES.length]
  const flakes = useMemo(() => Array.from({ length: 42 }, (_, i) => ({
    left: Math.random() * 100, size: 6 + Math.random() * 12, dur: 7 + Math.random() * 9,
    delay: -Math.random() * 14, drift: (Math.random() - 0.5) * 80, o: 0.45 + Math.random() * 0.5, k: i,
  })), [])

  useEffect(() => {
    if (!open) return
    const h = e => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }) // eslint-disable-line react-hooks/exhaustive-deps

  function close() {
    markSeen(); setLeaving(true)
    setTimeout(() => { setOpen(false); onClose?.() }, 350)
  }
  if (!open) return null

  const hello = isStaff
    ? `${afterXmas ? 'Bonnes fêtes' : 'Joyeux Noël'}${name ? ', ' + name : ''} !`
    : `${afterXmas ? 'Bonnes fêtes' : 'Joyeux Noël'}, l’équipe de ${shopName || 'la boutique'} !`

  return (
    <div className={'noel' + (leaving ? ' leaving' : '')} role="dialog" aria-modal="true" aria-label="Message de Noël">
      <div className="noel-snow" aria-hidden="true">
        {flakes.map(f => (
          <i key={f.k} style={{ left: f.left + '%', width: f.size, height: f.size, opacity: f.o,
            animationDuration: f.dur + 's', animationDelay: f.delay + 's', '--drift': f.drift + 'px' }} />
        ))}
      </div>

      <div className="noel-card">
        <svg className="noel-garland" viewBox="0 0 400 46" aria-hidden="true">
          <path d="M0 6 Q100 46 200 18 T400 6" fill="none" stroke="#2f6b46" strokeWidth="5" strokeLinecap="round" />
          {[[34, 22, '#d23c3c'], [86, 33, '#f2c14e'], [140, 30, '#4aa3df'], [200, 18, '#d23c3c'], [254, 22, '#f2c14e'], [306, 22, '#4aa3df'], [362, 13, '#d23c3c']]
            .map(([x, y, c], i) => <circle key={i} cx={x} cy={y + 8} r="7" fill={c} className="bulb" style={{ animationDelay: i * 0.3 + 's' }} />)}
        </svg>

        <img src={logo} alt="Le Temps d’un Délice" className="noel-logo" />
        <h1>{fr(hello)}</h1>

        <div className="noel-count">
          <b>{cd.big}</b>
          <span>{fr(cd.small)}</span>
        </div>

        <p className="noel-msg">{fr(msg)}</p>
        {MOT_DU_PATRON && (
          <blockquote className="noel-mot">
            {fr(MOT_DU_PATRON)}
            <cite>— La production</cite>
          </blockquote>
        )}

        <button className="noel-btn" onClick={close} autoFocus>Au travail ! 🎄</button>
        <p className="noel-small">Ce message s’affiche une fois par jour jusqu’au 6 janvier.</p>
      </div>
    </div>
  )
}
