import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { canViewPhotos, ensureProfile, pendingReceivedCount, totalUnreadMessages, touchActive, unreadNotifications, useData } from '../store/store'
import Logo from './Logo'
import Avatar from './ui/Avatar'

type IconName = 'home' | 'heart' | 'search' | 'inbox' | 'chat' | 'gift' | 'bell'

function Icon({ name, className = 'h-5 w-5' }: { name: IconName; className?: string }) {
  const paths: Record<IconName, ReactNode> = {
    home: <path d="m2.25 12 8.954-8.955a1.126 1.126 0 0 1 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />,
    heart: <path d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />,
    search: <path d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />,
    inbox: <path d="M2.25 13.5h3.86a2.25 2.25 0 0 1 2.012 1.244l.256.512a2.25 2.25 0 0 0 2.013 1.244h3.218a2.25 2.25 0 0 0 2.013-1.244l.256-.512a2.25 2.25 0 0 1 2.013-1.244h3.859M12 3v8.25m0 0-3-3m3 3 3-3m-12.75 4.5v4.5a2.25 2.25 0 0 0 2.25 2.25h15a2.25 2.25 0 0 0 2.25-2.25v-4.5" />,
    chat: <path d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM2.25 12.76c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.184-4.183a1.14 1.14 0 0 1 .778-.332 48.294 48.294 0 0 0 5.83-.498c1.585-.233 2.708-1.626 2.708-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z" />,
    gift: <path d="M21 11.25v8.25a1.5 1.5 0 0 1-1.5 1.5H5.25a1.5 1.5 0 0 1-1.5-1.5v-8.25M12 4.875A2.625 2.625 0 1 0 9.375 7.5H12m0-2.625V7.5m0-2.625A2.625 2.625 0 1 1 14.625 7.5H12m0 0V21m-8.625-9.75h18c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125h-18c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" />,
    bell: <path d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" />,
  }
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

function Count({ n }: { n: number }) {
  if (!n) return null
  return <span className="absolute -top-1.5 -right-2 min-w-[18px] rounded-full bg-gold-400 px-1 text-center text-[10px] leading-[18px] font-bold text-brand-900 ring-2 ring-white">{n > 99 ? '99+' : n}</span>
}

const MENU = [
  { to: '/profile/me', label: 'My profile' },
  { to: '/profile/edit', label: 'Edit profile' },
  { to: '/shortlist', label: 'Shortlist' },
  { to: '/visitors', label: 'Who viewed me' },
  { to: '/wallet', label: 'My credits & orders' },
  { to: '/plans', label: 'Membership plans' },
  { to: '/settings', label: 'Settings' },
  { to: '/help', label: 'Help & safety' },
]

/** Shell for the logged-in member area. Creates the member's profile on first visit. */
export default function AppLayout() {
  const { user, logout } = useAuth()
  const data = useData()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [demoNote, setDemoNote] = useState(() => sessionStorage.getItem('knottingup.demoNote') !== 'hidden')
  const menuRef = useRef<HTMLDivElement>(null)
  const me = user ? data.profiles[user.id] : undefined

  useEffect(() => {
    if (user && !data.profiles[user.id]) ensureProfile(user)
  }, [user, data.profiles])

  useEffect(() => {
    if (user) touchActive(user.id)
  }, [user, location.pathname])

  useEffect(() => {
    if (!menuOpen) return
    const close = (e: MouseEvent) => !menuRef.current?.contains(e.target as Node) && setMenuOpen(false)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false)
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', esc)
    }
  }, [menuOpen])

  if (!user || !me) return null

  const counts = {
    interests: pendingReceivedCount(data, me.id),
    messages: totalUnreadMessages(data, me.id),
    notifications: unreadNotifications(data, me.id),
  }

  const nav: { to: string; label: string; icon: IconName; count?: number }[] = [
    { to: '/dashboard', label: 'Home', icon: 'home' },
    { to: '/matches', label: 'Matches', icon: 'heart' },
    { to: '/search', label: 'Search', icon: 'search' },
    { to: '/interests', label: 'Interests', icon: 'inbox', count: counts.interests },
    { to: '/messages', label: 'Messages', icon: 'chat', count: counts.messages },
    { to: '/shop', label: 'Gift shop', icon: 'gift' },
  ]

  const doLogout = () => {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-brand-50/70 via-slate-50 to-slate-50">
      {demoNote && (
        <div className="bg-amber-50 px-4 py-2 text-center text-xs text-amber-800">
          Demo mode: sample members are fictional and all data stays in this browser.{' '}
          <button
            className="font-semibold underline"
            onClick={() => {
              sessionStorage.setItem('knottingup.demoNote', 'hidden')
              setDemoNote(false)
            }}
          >
            Dismiss
          </button>
        </div>
      )}
      <header className="sticky top-0 z-40 bg-gradient-to-r from-brand-800 via-brand-700 to-brand-600 shadow-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="shrink-0 whitespace-nowrap">
            <Logo light />
          </div>
          <nav className="hidden items-center gap-0.5 md:flex xl:gap-1" aria-label="Main">
            {nav.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                title={n.label}
                className={({ isActive }) =>
                  `relative flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm whitespace-nowrap xl:px-3 font-medium transition ${isActive ? 'bg-white/15 text-white ring-1 ring-white/25' : 'text-brand-100 hover:bg-white/10 hover:text-white'}`
                }
              >
                <span className="relative">
                  <Icon name={n.icon} />
                  <Count n={n.count ?? 0} />
                </span>
                {/* Tablets show icons only so the bar fits; the label stays for screen readers */}
                <span className="sr-only lg:not-sr-only">{n.label}</span>
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/notifications" className="relative rounded-lg p-2 text-brand-100 hover:bg-white/10 hover:text-white" aria-label={`Notifications${counts.notifications ? `, ${counts.notifications} unread` : ''}`}>
              <Icon name="bell" className="h-6 w-6" />
              <Count n={counts.notifications} />
            </Link>
            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-label="Account menu"
                className="flex items-center gap-2 rounded-full p-0.5 ring-2 ring-white/40 hover:ring-4 hover:ring-white/60"
              >
                <Avatar profile={me} size="sm" showPhoto={canViewPhotos(data, me.id, me.id)} />
              </button>
              {menuOpen && (
                <div role="menu" className="absolute right-0 mt-2 w-60 overflow-hidden rounded-xl bg-white py-1 shadow-lg ring-1 ring-slate-200">
                  <div className="border-b border-slate-100 px-4 py-3">
                    <p className="truncate text-sm font-semibold text-slate-900">{me.fullName}</p>
                    <p className="text-xs text-slate-500">ID {me.code}</p>
                  </div>
                  {MENU.map((m) => (
                    <Link key={m.to} role="menuitem" to={m.to} onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">
                      {m.label}
                    </Link>
                  ))}
                  <button role="menuitem" onClick={doLogout} className="block w-full border-t border-slate-100 px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50">
                    Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-24 sm:px-6 md:pb-12 lg:px-8">
        <Outlet />
      </main>

      {/* Mobile bottom navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-6 border-t border-slate-200 bg-white md:hidden" aria-label="Main">
        {nav.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            className={({ isActive }) => `flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${isActive ? 'text-brand-700' : 'text-slate-500'}`}
          >
            <span className="relative">
              <Icon name={n.icon} className="h-6 w-6" />
              <Count n={n.count ?? 0} />
            </span>
            {n.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
