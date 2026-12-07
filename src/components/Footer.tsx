import { Link } from 'react-router-dom'
import { APP_NAME } from '../config'
import Logo from './Logo'

const YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm text-slate-400">
            A trusted place for families and individuals to find a life partner with privacy, respect and care.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-white">Explore</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li><a href={`${import.meta.env.BASE_URL}#how-it-works`} className="hover:text-white">How it works</a></li>
            <li><a href={`${import.meta.env.BASE_URL}#why-us`} className="hover:text-white">Why us</a></li>
            <li><a href={`${import.meta.env.BASE_URL}#safety`} className="hover:text-white">Safety tips</a></li>
            <li><Link to="/help" className="hover:text-white">Help &amp; FAQ</Link></li>
            <li><Link to="/terms" className="hover:text-white">Terms of use</Link></li>
            <li><Link to="/privacy" className="hover:text-white">Privacy policy</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-white">Account</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/login" className="hover:text-white">Log in</Link></li>
            <li><Link to="/signup" className="hover:text-white">Register free</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-800 py-5 text-center text-xs text-slate-500">
        © {YEAR} {APP_NAME}. All rights reserved.
      </div>
    </footer>
  )
}
