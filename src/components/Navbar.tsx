import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Logo from './Logo'

const links = [
  { href: `${import.meta.env.BASE_URL}#how-it-works`, label: 'How it works' },
  { href: `${import.meta.env.BASE_URL}#why-us`, label: 'Why us' },
  { href: `${import.meta.env.BASE_URL}#safety`, label: 'Safety' },
]

export default function Navbar() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo />

        <div className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-sm font-medium text-slate-600 hover:text-brand-700">
              {l.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <NavLink to="/dashboard" className="text-sm font-medium text-slate-700 hover:text-brand-700">
                My account
              </NavLink>
              <button onClick={logout} className="rounded-lg px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50">
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="rounded-lg px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50">
                Log in
              </Link>
              <Link to="/signup" className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
                Register free
              </Link>
            </>
          )}
        </div>

        <button
          className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            {open ? <path d="M6 18 18 6M6 6l12 12" /> : <path d="M4 6h16M4 12h16M4 18h16" />}
          </svg>
        </button>
      </nav>

      {open && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {links.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="text-sm font-medium text-slate-700">
                {l.label}
              </a>
            ))}
            <div className="mt-2 flex gap-3">
              {user ? (
                <>
                  <Link to="/dashboard" onClick={() => setOpen(false)} className="flex-1 rounded-lg border border-brand-600 px-4 py-2 text-center text-sm font-semibold text-brand-700">
                    My account
                  </Link>
                  <button onClick={() => { logout(); setOpen(false) }} className="flex-1 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white">
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setOpen(false)} className="flex-1 rounded-lg border border-brand-600 px-4 py-2 text-center text-sm font-semibold text-brand-700">
                    Log in
                  </Link>
                  <Link to="/signup" onClick={() => setOpen(false)} className="flex-1 rounded-lg bg-brand-600 px-4 py-2 text-center text-sm font-semibold text-white">
                    Register free
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
