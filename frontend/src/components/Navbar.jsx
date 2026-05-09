import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Menu, X, Sparkles, BookOpen, LogOut, LogIn, UserPlus, ChevronDown } from 'lucide-react'

export default function Navbar() {
  const { user, logoutUser } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [dropOpen, setDropOpen] = useState(false)

  const isActive = (path) => location.pathname === path

  const handleLogout = () => {
    logoutUser()
    setDropOpen(false)
    navigate('/')
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-navy-900/80 backdrop-blur-xl border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <span className="text-gold-500 text-xl font-display font-bold">✦</span>
            <span className="text-white font-display font-bold text-lg tracking-wide">
              Eventrix <span className="text-gold-400">AI</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              to="/"
              className={`text-sm font-medium transition-colors duration-200 font-body ${
                isActive('/') ? 'text-gold-400' : 'text-white/70 hover:text-white'
              }`}
            >
              Events
            </Link>
            {user && (
              <Link
                to="/saved-plans"
                className={`text-sm font-medium transition-colors duration-200 font-body flex items-center gap-1.5 ${
                  isActive('/saved-plans') ? 'text-gold-400' : 'text-white/70 hover:text-white'
                }`}
              >
                <BookOpen size={14} />
                My Plans
              </Link>
            )}
          </div>

          {/* Auth Section */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setDropOpen(!dropOpen)}
                  className="flex items-center gap-2 text-sm text-white/80 hover:text-white bg-white/5 hover:bg-white/10 border border-white/15 rounded-xl px-4 py-2 transition-all duration-200 font-body"
                >
                  <div className="w-6 h-6 rounded-full bg-gold-500 flex items-center justify-center text-navy-900 font-bold text-xs">
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  {user.name?.split(' ')[0]}
                  <ChevronDown size={14} className={`transition-transform ${dropOpen ? 'rotate-180' : ''}`} />
                </button>
                {dropOpen && (
                  <div className="absolute right-0 mt-2 w-48 glass-card shadow-xl py-1 animate-fade-in">
                    <div className="px-4 py-2 border-b border-white/10">
                      <p className="text-xs text-white/40 font-body">Signed in as</p>
                      <p className="text-sm text-white font-medium font-body truncate">{user.email}</p>
                    </div>
                    <Link
                      to="/saved-plans"
                      onClick={() => setDropOpen(false)}
                      className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors font-body"
                    >
                      <BookOpen size={14} />
                      My Plans
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-white/5 transition-colors font-body"
                    >
                      <LogOut size={14} />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/login" className="btn-ghost text-sm">
                  <LogIn size={14} />
                  Sign In
                </Link>
                <Link to="/signup" className="btn-primary text-sm py-2">
                  <Sparkles size={14} />
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden text-white/70 hover:text-white transition-colors"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-navy-900/95 backdrop-blur-xl border-t border-white/10 px-4 py-4 space-y-3 animate-fade-in">
          <Link to="/" onClick={() => setMenuOpen(false)} className="block text-white/80 hover:text-gold-400 py-2 font-body">Events</Link>
          {user && (
            <Link to="/saved-plans" onClick={() => setMenuOpen(false)} className="block text-white/80 hover:text-gold-400 py-2 font-body">My Plans</Link>
          )}
          <div className="pt-3 border-t border-white/10 flex flex-col gap-2">
            {user ? (
              <button onClick={handleLogout} className="text-red-400 text-left py-2 font-body flex items-center gap-2">
                <LogOut size={14} /> Sign Out
              </button>
            ) : (
              <>
                <Link to="/login" onClick={() => setMenuOpen(false)} className="btn-secondary text-sm justify-center">Sign In</Link>
                <Link to="/signup" onClick={() => setMenuOpen(false)} className="btn-primary text-sm justify-center">Get Started</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
