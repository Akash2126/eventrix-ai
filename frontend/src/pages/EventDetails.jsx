import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Sparkles, Save, Download, ArrowLeft, Loader2, Users, IndianRupee, MapPin, ChevronDown } from 'lucide-react'
import toast from 'react-hot-toast'
import { getEvent, generatePlan, savePlan, generatePDF } from '../api/api'
import { useAuth } from '../context/AuthContext'
import PlanDisplay from '../components/PlanDisplay'

const FOOD_TYPES = ['Vegetarian', 'Non-Vegetarian', 'Vegan', 'Jain', 'Mixed']
const VENUE_TYPES = ['Hotel Banquet', 'Farm House', 'Resort', 'Garden/Lawn', 'Heritage Property', 'Beach Venue', 'Rooftop', 'Convention Center']
const DECOR_STYLES = ['Traditional Indian', 'Floral Fantasy', 'Royal & Opulent', 'Minimalist Modern', 'Rustic Bohemian', 'Fairy-Tale', 'Corporate Elegant', 'Tropical']

const FUNCTIONS_BY_TYPE = {
  wedding:    ['Haldi', 'Mehendi', 'Sangeet', 'Roka', 'Tilak', 'Baraat', 'Pheras', 'Reception'],
  engagement: ['Ring Ceremony', 'Roka', 'Tilak', 'Cocktail Night', 'Family Dinner'],
  birthday:   ['Cake Cutting', 'Photo Booth', 'Games', 'DJ Night', 'Dinner'],
  party:      ['DJ Night', 'Live Band', 'Cocktail Hour', 'Dinner', 'Photo Booth'],
  corporate:  ['Keynote', 'Networking Session', 'Workshop', 'Award Ceremony', 'Gala Dinner'],
  default:    ['Welcome Ceremony', 'Main Event', 'Dinner', 'Entertainment', 'Farewell'],
}

function SelectField({ label, value, onChange, options, placeholder }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-white/70 text-sm font-medium font-body">{label}</label>
      <div className="relative">
        <select
          value={value}
          onChange={e => onChange(e.target.value)}
          className="select-field pr-10"
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map(o => (
            <option key={o} value={o} className="bg-navy-900">{o}</option>
          ))}
        </select>
        <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none" />
      </div>
    </div>
  )
}

export default function EventDetails() {
  const { slug } = useParams()
  const navigate  = useNavigate()
  const { user }  = useAuth()

  const [event,    setEvent]    = useState(null)
  const [loading,  setLoading]  = useState(true)
  const [form,     setForm]     = useState({
    guests:        100,
    budget:        500000,
    location:      '',
    food_type:     'Vegetarian',
    venue_type:    'Hotel Banquet',
    decoration:    'Traditional Indian',
    accommodation: false,
    functions:     [],
  })
  const [plan,       setPlan]       = useState(null)
  const [generating, setGenerating] = useState(false)
  const [saving,     setSaving]     = useState(false)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    getEvent(slug)
      .then(res => setEvent(res.data))
      .catch(() => navigate('/'))
      .finally(() => setLoading(false))
  }, [slug])

  const fns = FUNCTIONS_BY_TYPE[slug] || FUNCTIONS_BY_TYPE.default

  const toggleFunction = (fn) => {
    setForm(f => ({
      ...f,
      functions: f.functions.includes(fn)
        ? f.functions.filter(x => x !== fn)
        : [...f.functions, fn],
    }))
  }

  const handleGenerate = async () => {
    if (!form.location.trim()) {
      toast.error('Please enter the event location')
      return
    }
    setGenerating(true)
    try {
      const res = await generatePlan({
        event_type:    event.name,
        guests:        Number(form.guests),
        budget:        Number(form.budget),
        location:      form.location,
        food_type:     form.food_type,
        venue_type:    form.venue_type,
        decoration:    form.decoration,
        accommodation: form.accommodation,
        functions:     form.functions,
      })
      setPlan(res.data)
      setTimeout(() => document.getElementById('plan-section')?.scrollIntoView({ behavior: 'smooth' }), 100)
      toast.success('✦ Event plan generated!')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to generate plan')
    } finally {
      setGenerating(false)
    }
  }

  const handleSave = async () => {
    if (!user) { toast.error('Please sign in to save plans'); return navigate('/login') }
    if (!plan)  { toast.error('Generate a plan first'); return }
    setSaving(true)
    try {
      await savePlan({
        title:         plan.title || `${event.name} Plan`,
        event_type_id: event.id,
        guests:        Number(form.guests),
        budget:        Number(form.budget),
        location:      form.location,
        food_type:     form.food_type,
        venue_type:    form.venue_type,
        decoration:    form.decoration,
        accommodation: form.accommodation,
        functions:     form.functions,
        ai_plan:       plan,
      })
      toast.success('Plan saved successfully!')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to save plan')
    } finally {
      setSaving(false)
    }
  }

  const handleDownloadPDF = async () => {
    if (!user) { toast.error('Please sign in to download PDF'); return navigate('/login') }
    if (!plan)  { toast.error('Generate a plan first'); return }
    setDownloading(true)
    try {
      const res = await generatePDF(plan, {
        event_type: event.name,
        guests:     form.guests,
        budget:     form.budget,
        location:   form.location,
        food_type:  form.food_type,
        venue_type: form.venue_type,
        decoration: form.decoration,
        accommodation: form.accommodation,
      })
      const url  = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
      const link = document.createElement('a')
      link.href = url
      link.download = 'eventrix_plan.pdf'
      link.click()
      URL.revokeObjectURL(url)
      toast.success('PDF downloaded!')
    } catch {
      toast.error('PDF generation failed. Please try again.')
    } finally {
      setDownloading(false)
    }
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 size={32} className="text-gold-400 animate-spin" />
    </div>
  )

  return (
    <div className="min-h-screen pt-20">
      {/* Hero Banner */}
      <div className="relative h-72 overflow-hidden">
        <img src={event?.image_url} alt={event?.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/60 to-navy-900/30" />
        <div className="absolute bottom-0 left-0 right-0 p-8 max-w-7xl mx-auto">
          <button onClick={() => navigate(-1)} className="btn-ghost mb-4 text-sm">
            <ArrowLeft size={14} /> Back
          </button>
          <h1 className="text-3xl md:text-5xl font-display font-bold text-white">{event?.name}</h1>
          <p className="text-white/60 font-body mt-1 max-w-2xl">{event?.description}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-1">
            <div className="glass-card p-6 space-y-5 sticky top-24">
              <h2 className="text-lg font-display font-bold text-white">Customize Your Event</h2>

              {/* Guests */}
              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-white/70 text-sm font-medium font-body">
                  <Users size={14} /> Guests: <span className="text-gold-400 font-bold">{Number(form.guests).toLocaleString()}</span>
                </label>
                <input
                  type="range" min="10" max="2000" step="10"
                  value={form.guests}
                  onChange={e => setForm(f => ({ ...f, guests: e.target.value }))}
                  className="w-full accent-gold-500 cursor-pointer"
                />
                <div className="flex justify-between text-xs text-white/30 font-body">
                  <span>10</span><span>2,000</span>
                </div>
              </div>

              {/* Budget */}
              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-white/70 text-sm font-medium font-body">
                  <IndianRupee size={14} /> Budget: <span className="text-gold-400 font-bold">₹{Number(form.budget).toLocaleString('en-IN')}</span>
                </label>
                <input
                  type="range" min={event?.min_price} max={event?.max_price} step="10000"
                  value={form.budget}
                  onChange={e => setForm(f => ({ ...f, budget: e.target.value }))}
                  className="w-full accent-gold-500 cursor-pointer"
                />
                <div className="flex justify-between text-xs text-white/30 font-body">
                  <span>₹{(event?.min_price / 100000).toFixed(1)}L</span>
                  <span>₹{(event?.max_price / 100000).toFixed(1)}L</span>
                </div>
              </div>

              {/* Location */}
              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-white/70 text-sm font-medium font-body">
                  <MapPin size={14} /> Location
                </label>
                <input
                  type="text" placeholder="e.g. Mumbai, Delhi, Jaipur…"
                  value={form.location}
                  onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                  className="input-field"
                />
              </div>

              <SelectField label="Food Type"     value={form.food_type}  onChange={v => setForm(f => ({ ...f, food_type: v }))}  options={FOOD_TYPES} />
              <SelectField label="Venue Type"    value={form.venue_type} onChange={v => setForm(f => ({ ...f, venue_type: v }))} options={VENUE_TYPES} />
              <SelectField label="Décor Style"   value={form.decoration} onChange={v => setForm(f => ({ ...f, decoration: v }))} options={DECOR_STYLES} />

              {/* Accommodation */}
              <div className="flex items-center justify-between bg-white/5 rounded-xl px-4 py-3">
                <span className="text-white/70 text-sm font-body">Accommodation Needed?</span>
                <button
                  onClick={() => setForm(f => ({ ...f, accommodation: !f.accommodation }))}
                  className={`w-12 h-6 rounded-full transition-colors duration-200 relative ${form.accommodation ? 'bg-gold-500' : 'bg-white/20'}`}
                >
                  <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-200 ${form.accommodation ? 'left-7' : 'left-1'}`} />
                </button>
              </div>

              {/* Functions */}
              <div className="space-y-2">
                <label className="block text-white/70 text-sm font-medium font-body">Functions / Ceremonies</label>
                <div className="flex flex-wrap gap-2">
                  {fns.map(fn => (
                    <button
                      key={fn}
                      onClick={() => toggleFunction(fn)}
                      className={`text-xs px-3 py-1.5 rounded-full border transition-all duration-200 font-body ${
                        form.functions.includes(fn)
                          ? 'bg-gold-500 text-navy-900 border-gold-500 font-semibold'
                          : 'bg-white/5 text-white/60 border-white/15 hover:border-gold-500/40'
                      }`}
                    >
                      {fn}
                    </button>
                  ))}
                </div>
              </div>

              {/* Generate Button */}
              <button
                onClick={handleGenerate}
                disabled={generating}
                className="btn-primary w-full justify-center py-3.5 text-sm"
              >
                {generating ? (
                  <><Loader2 size={16} className="animate-spin" /> Generating Plan…</>
                ) : (
                  <><Sparkles size={16} /> Generate AI Plan</>
                )}
              </button>
            </div>
          </div>

          {/* Plan Output */}
          <div id="plan-section" className="lg:col-span-2">
            {!plan && !generating && (
              <div className="glass-card p-16 text-center">
                <div className="w-20 h-20 rounded-full bg-gold-500/10 border border-gold-500/20 flex items-center justify-center mx-auto mb-6">
                  <Sparkles size={32} className="text-gold-400" />
                </div>
                <h3 className="text-2xl font-display font-bold text-white mb-3">Your AI Plan Awaits</h3>
                <p className="text-white/50 font-body max-w-sm mx-auto">
                  Fill in your preferences and click "Generate AI Plan" to receive a complete, personalized event plan.
                </p>
              </div>
            )}

            {generating && (
              <div className="glass-card p-16 text-center">
                <Loader2 size={40} className="text-gold-400 animate-spin mx-auto mb-6" />
                <h3 className="text-xl font-display text-white mb-2">Crafting Your Perfect Plan…</h3>
                <p className="text-white/50 font-body text-sm">Our AI is generating a personalized event plan just for you.</p>
              </div>
            )}

            {plan && !generating && (
              <div className="space-y-6 animate-fade-in">
                {/* Action Bar */}
                <div className="flex flex-wrap gap-3 justify-end">
                  <button onClick={handleSave} disabled={saving} className="btn-secondary text-sm py-2.5">
                    {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                    {saving ? 'Saving…' : 'Save Plan'}
                  </button>
                  <button onClick={handleDownloadPDF} disabled={downloading} className="btn-primary text-sm py-2.5">
                    {downloading ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                    {downloading ? 'Generating PDF…' : 'Download PDF'}
                  </button>
                </div>

                <PlanDisplay plan={plan} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
