import { useEffect, useState } from 'react'
import { Sparkles, ArrowRight, Star, Shield, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import EventCard from '../components/EventCard'
import { getEvents } from '../api/api'

const HERO_STATS = [
  { label: 'Events Planned', value: '10,000+' },
  { label: 'Happy Clients', value: '8,500+' },
  { label: 'Cities Covered', value: '120+' },
]

const FEATURES = [
  {
    icon: Sparkles,
    title: 'AI-Powered Planning',
    desc: 'Gemini AI generates detailed event plans tailored to your budget, guests, and preferences.',
  },
  {
    icon: Shield,
    title: 'Smart Budget Control',
    desc: 'Visual breakdowns ensure every rupee is accounted for with intelligent cost allocation.',
  },
  {
    icon: Zap,
    title: 'Instant PDF Reports',
    desc: 'Download professional event planning reports to share with vendors and family.',
  },
]

export default function Home() {
  const [events, setEvents]   = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter]   = useState('All')

  useEffect(() => {
    getEvents()
      .then(res => setEvents(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const categories = ['All', ...new Set(events.map(e => e.category))]
  const filtered = filter === 'All' ? events : events.filter(e => e.category === filter)

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-32 pb-24 px-4 overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-gold-500/8 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-blue-500/8 rounded-full blur-3xl" />
          <div
            className="absolute inset-0 opacity-5"
            style={{
              backgroundImage: `radial-gradient(circle at 1px 1px, rgba(201,168,76,0.4) 1px, transparent 0)`,
              backgroundSize: '48px 48px',
            }}
          />
        </div>

        <div className="relative max-w-4xl mx-auto text-center space-y-6">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-gold-500/10 border border-gold-500/30 rounded-full px-5 py-2">
            <Sparkles size={14} className="text-gold-400" />
            <span className="text-gold-300 text-sm font-semibold font-body">AI-Powered Event Planning</span>
          </div>

          {/* Headline */}
          <h1 className="text-5xl md:text-7xl font-display font-bold text-white leading-tight">
            Plan Your Dream
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-gold-300 via-gold-500 to-gold-300">
              Event with AI
            </span>
          </h1>

          <p className="text-lg md:text-xl text-white/60 font-body max-w-2xl mx-auto leading-relaxed">
            From intimate gatherings to grand celebrations — Eventrix AI crafts personalized event plans,
            budget breakdowns, and vendor suggestions in seconds.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
            <Link to="/#events" className="btn-primary text-base px-8 py-3.5">
              <Sparkles size={16} />
              Explore Events
              <ArrowRight size={16} />
            </Link>
            <Link to="/signup" className="btn-secondary text-base px-8 py-3.5">
              Start Free <ArrowRight size={16} />
            </Link>
          </div>

          {/* Stats */}
          <div className="flex flex-wrap justify-center gap-8 pt-8">
            {HERO_STATS.map((s) => (
              <div key={s.label} className="text-center">
                <p className="text-2xl font-bold text-gold-400 font-display">{s.value}</p>
                <p className="text-white/40 text-sm font-body">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FEATURES.map((f) => {
              const Icon = f.icon
              return (
                <div key={f.title} className="glass-card p-6 text-center space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center mx-auto">
                    <Icon size={20} className="text-gold-400" />
                  </div>
                  <h3 className="text-white font-display font-bold">{f.title}</h3>
                  <p className="text-white/55 text-sm font-body leading-relaxed">{f.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Events Section */}
      <section id="events" className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="section-title">Choose Your Event</h2>
            <p className="section-subtitle">Select an event type and let AI craft the perfect plan</p>
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap justify-center gap-3 mb-10">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-5 py-2 rounded-full text-sm font-semibold font-body transition-all duration-200 border ${
                  filter === cat
                    ? 'bg-gold-500 text-navy-900 border-gold-500'
                    : 'bg-white/5 text-white/60 border-white/15 hover:bg-white/10 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Event Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="glass-card overflow-hidden">
                  <div className="skeleton h-52 w-full rounded-t-2xl rounded-b-none" />
                  <div className="p-5 space-y-3">
                    <div className="skeleton h-5 w-3/4 rounded" />
                    <div className="skeleton h-4 w-full rounded" />
                    <div className="skeleton h-4 w-5/6 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filtered.map(event => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="glass-card p-10 md:p-14 text-center relative overflow-hidden border-gold-500/20">
            <div className="absolute inset-0 bg-gradient-to-br from-gold-500/10 to-transparent pointer-events-none" />
            <div className="relative">
              <div className="flex justify-center mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={16} className="text-gold-400 fill-current" />
                ))}
              </div>
              <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-3">
                Ready to Plan Your Perfect Event?
              </h2>
              <p className="text-white/60 font-body mb-8 max-w-xl mx-auto">
                Join thousands of happy clients who trusted Eventrix AI to plan their most memorable celebrations.
              </p>
              <Link to="/signup" className="btn-primary text-base px-10 py-4">
                <Sparkles size={18} />
                Get Started Free
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
