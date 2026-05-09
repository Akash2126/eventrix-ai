import { Link } from 'react-router-dom'
import { Sparkles, Heart } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-white/10 mt-20 py-10 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <span className="text-gold-500 text-xl font-display">✦</span>
            <span className="text-white font-display font-bold text-lg">
              Eventrix <span className="text-gold-400">AI</span>
            </span>
          </div>
          <div className="flex items-center gap-6 text-sm text-white/40 font-body">
            <Link to="/" className="hover:text-white/70 transition-colors">Events</Link>
            <Link to="/saved-plans" className="hover:text-white/70 transition-colors">My Plans</Link>
            <Link to="/login" className="hover:text-white/70 transition-colors">Sign In</Link>
          </div>
          <p className="text-white/30 text-xs font-body flex items-center gap-1.5">
            Crafted with <Heart size={11} className="text-gold-500 fill-current" /> by Eventrix AI
          </p>
        </div>
      </div>
    </footer>
  )
}
