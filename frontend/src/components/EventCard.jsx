import { useNavigate } from 'react-router-dom'
import { ArrowRight, Users, IndianRupee } from 'lucide-react'

const CATEGORY_COLORS = {
  Wedding:   'bg-pink-500/20 text-pink-300 border-pink-500/30',
  Social:    'bg-purple-500/20 text-purple-300 border-purple-500/30',
  Corporate: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
}

export default function EventCard({ event }) {
  const navigate = useNavigate()

  const formatPrice = (price) => {
    if (price >= 100000) return `₹${(price / 100000).toFixed(1)}L`
    return `₹${(price / 1000).toFixed(0)}K`
  }

  return (
    <div
      className="group glass-card-hover overflow-hidden cursor-pointer"
      onClick={() => navigate(`/events/${event.slug}`)}
    >
      {/* Image */}
      <div className="relative h-52 overflow-hidden">
        <img
          src={event.image_url}
          alt={event.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&auto=format&fit=crop&q=80'
          }}
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-navy-900/90 via-navy-900/30 to-transparent" />
        {/* Category badge */}
        <div className="absolute top-3 left-3">
          <span className={`text-xs font-semibold px-3 py-1 rounded-full border backdrop-blur-sm font-body ${CATEGORY_COLORS[event.category] || CATEGORY_COLORS.Social}`}>
            {event.category}
          </span>
        </div>
        {/* Price range badge */}
        <div className="absolute bottom-3 right-3 bg-navy-900/80 backdrop-blur-sm border border-white/20 rounded-lg px-3 py-1.5">
          <div className="flex items-center gap-1">
            <IndianRupee size={11} className="text-gold-400" />
            <span className="text-white text-xs font-semibold font-body">
              {formatPrice(event.min_price)} – {formatPrice(event.max_price)}
            </span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="text-lg font-display font-bold text-white mb-2 group-hover:text-gold-300 transition-colors">
          {event.name}
        </h3>
        <p className="text-white/55 text-sm font-body leading-relaxed line-clamp-2 mb-4">
          {event.description}
        </p>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 text-white/40 text-xs font-body">
            <Users size={12} />
            <span>All sizes welcome</span>
          </div>
          <span className="btn-ghost text-sm group-hover:gap-2 transition-all">
            Plan Now <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </span>
        </div>
      </div>
    </div>
  )
}
