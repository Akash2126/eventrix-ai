import { Clock, UtensilsCrossed, MapPin, Lightbulb, TrendingUp } from 'lucide-react'
import BudgetBreakdown from './BudgetBreakdown'

function Section({ icon: Icon, title, children, color = 'gold' }) {
  const colors = {
    gold:   'text-gold-400 bg-gold-500/10 border-gold-500/20',
    blue:   'text-blue-400 bg-blue-500/10 border-blue-500/20',
    green:  'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    purple: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
  }
  return (
    <div className="glass-card p-6 space-y-4">
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg border ${colors[color]}`}>
          <Icon size={18} className={colors[color].split(' ')[0]} />
        </div>
        <h3 className="text-lg font-display font-bold text-white">{title}</h3>
      </div>
      {children}
    </div>
  )
}

export default function PlanDisplay({ plan }) {
  if (!plan) return null

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Overview */}
      <div className="glass-card p-6 border-gold-500/20 bg-gradient-to-br from-gold-500/10 to-transparent">
        <h2 className="text-2xl font-display font-bold text-white mb-2">{plan.title}</h2>
        <p className="text-white/70 font-body leading-relaxed">{plan.overview}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Timeline */}
        <Section icon={Clock} title="Event Timeline" color="blue">
          <div className="space-y-4">
            {plan.timeline?.map((item, i) => (
              <div key={i} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="w-3 h-3 rounded-full bg-gold-500 flex-shrink-0 mt-1" />
                  {i < plan.timeline.length - 1 && (
                    <div className="w-px flex-1 bg-white/10 mt-1" />
                  )}
                </div>
                <div className="pb-4">
                  <span className="text-gold-400 text-xs font-semibold font-body uppercase tracking-wider">
                    {item.time}
                  </span>
                  <p className="text-white font-semibold text-sm font-body mt-0.5">{item.activity}</p>
                  <p className="text-white/50 text-xs font-body mt-0.5 leading-relaxed">{item.details}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* Budget Breakdown */}
        <Section icon={TrendingUp} title="Budget Breakdown" color="gold">
          <BudgetBreakdown
            breakdown={plan.budget_breakdown}
            totalBudget={plan.total_estimated_cost}
          />
        </Section>

        {/* Food Suggestions */}
        <Section icon={UtensilsCrossed} title="Food & Catering Menu" color="green">
          <div className="space-y-4">
            {plan.food_suggestions?.map((food, i) => (
              <div key={i} className="bg-white/5 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white font-semibold text-sm font-body">{food.course}</span>
                  <span className="text-gold-400 text-xs font-body">
                    ₹{food.estimated_cost_per_person?.toLocaleString('en-IN')}/person
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {food.items?.map((item, j) => (
                    <span key={j} className="text-xs bg-white/10 text-white/70 px-2.5 py-1 rounded-full font-body">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* Venue Suggestions */}
        <Section icon={MapPin} title="Venue Suggestions" color="purple">
          <div className="space-y-4">
            {plan.venue_suggestions?.map((venue, i) => (
              <div key={i} className="bg-white/5 rounded-xl p-4">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <p className="text-white font-semibold text-sm font-body">{venue.name}</p>
                  <span className="text-xs bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded-full border border-purple-500/30 whitespace-nowrap font-body">
                    {venue.type}
                  </span>
                </div>
                <p className="text-white/50 text-xs font-body mb-2">
                  Capacity: {venue.capacity} • {venue.price_range}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {venue.highlights?.map((h, j) => (
                    <span key={j} className="text-xs bg-white/10 text-white/60 px-2 py-0.5 rounded-full font-body">
                      ✓ {h}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Section>
      </div>

      {/* Tips */}
      <Section icon={Lightbulb} title="Expert Planning Tips" color="gold">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {plan.tips?.map((tip, i) => (
            <div key={i} className="flex gap-3 bg-white/5 rounded-xl p-4">
              <span className="text-gold-500 font-bold text-sm font-display w-5 flex-shrink-0">{i + 1}.</span>
              <p className="text-white/70 text-sm font-body leading-relaxed">{tip}</p>
            </div>
          ))}
        </div>
      </Section>
    </div>
  )
}
