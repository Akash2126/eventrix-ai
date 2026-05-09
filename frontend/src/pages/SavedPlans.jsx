import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BookOpen, Trash2, Download, Loader2, IndianRupee, Users, MapPin, Calendar } from 'lucide-react'
import toast from 'react-hot-toast'
import { getMyPlans, deletePlan, downloadSavedPDF } from '../api/api'
import { useAuth } from '../context/AuthContext'
import PlanDisplay from '../components/PlanDisplay'

export default function SavedPlans() {
  const { user }  = useAuth()
  const navigate  = useNavigate()
  const [plans,    setPlans]    = useState([])
  const [loading,  setLoading]  = useState(true)
  const [selected, setSelected] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [downloading, setDownloading] = useState(null)

  useEffect(() => {
    if (!user) { navigate('/login'); return }
    fetchPlans()
  }, [user])

  const fetchPlans = () => {
    getMyPlans()
      .then(res => setPlans(res.data))
      .catch(() => toast.error('Failed to load plans'))
      .finally(() => setLoading(false))
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this plan?')) return
    setDeleting(id)
    try {
      await deletePlan(id)
      setPlans(p => p.filter(x => x.id !== id))
      if (selected?.id === id) setSelected(null)
      toast.success('Plan deleted')
    } catch {
      toast.error('Delete failed')
    } finally {
      setDeleting(null)
    }
  }

  const handleDownload = async (planId) => {
    setDownloading(planId)
    try {
      const res = await downloadSavedPDF(planId)
      const url  = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
      const link = document.createElement('a')
      link.href = url
      link.download = `eventrix_plan_${planId}.pdf`
      link.click()
      URL.revokeObjectURL(url)
      toast.success('PDF downloaded!')
    } catch {
      toast.error('PDF download failed')
    } finally {
      setDownloading(null)
    }
  }

  const parsePlan = (p) => {
    try { return JSON.parse(p.ai_plan) } catch { return null }
  }

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center pt-20">
      <Loader2 size={32} className="text-gold-400 animate-spin" />
    </div>
  )

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="section-title flex items-center gap-3">
            <BookOpen className="text-gold-400" size={32} />
            My Saved Plans
          </h1>
          <p className="section-subtitle">Your personalized AI-generated event plans</p>
        </div>

        {plans.length === 0 ? (
          <div className="glass-card p-16 text-center">
            <BookOpen size={48} className="text-white/20 mx-auto mb-4" />
            <h3 className="text-xl font-display font-bold text-white mb-2">No Plans Yet</h3>
            <p className="text-white/50 font-body mb-6">Generate and save your first AI event plan</p>
            <button onClick={() => navigate('/')} className="btn-primary">
              Browse Events
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Plan List */}
            <div className="lg:col-span-1 space-y-3">
              {plans.map(plan => (
                <div
                  key={plan.id}
                  onClick={() => setSelected(plan)}
                  className={`glass-card-hover p-5 cursor-pointer transition-all duration-200 ${
                    selected?.id === plan.id ? 'border-gold-500/50 bg-gold-500/5' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <h3 className="text-white font-display font-bold text-sm leading-snug flex-1">{plan.title}</h3>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        onClick={e => { e.stopPropagation(); handleDownload(plan.id) }}
                        disabled={downloading === plan.id}
                        className="p-1.5 text-white/40 hover:text-gold-400 transition-colors rounded-lg hover:bg-white/5"
                        title="Download PDF"
                      >
                        {downloading === plan.id ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                      </button>
                      <button
                        onClick={e => { e.stopPropagation(); handleDelete(plan.id) }}
                        disabled={deleting === plan.id}
                        className="p-1.5 text-white/40 hover:text-red-400 transition-colors rounded-lg hover:bg-white/5"
                        title="Delete"
                      >
                        {deleting === plan.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5 text-white/50 text-xs font-body">
                      <Users size={11} /> {plan.guests} guests
                    </div>
                    <div className="flex items-center gap-1.5 text-white/50 text-xs font-body">
                      <IndianRupee size={11} /> ₹{Number(plan.budget).toLocaleString('en-IN')}
                    </div>
                    <div className="flex items-center gap-1.5 text-white/50 text-xs font-body">
                      <MapPin size={11} /> {plan.location}
                    </div>
                    <div className="flex items-center gap-1.5 text-white/30 text-xs font-body">
                      <Calendar size={11} /> {formatDate(plan.created_at)}
                    </div>
                  </div>

                  {plan.event_type && (
                    <div className="mt-3">
                      <span className="tag text-xs">{plan.event_type.name}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Plan Detail */}
            <div className="lg:col-span-2">
              {selected ? (
                <div className="animate-fade-in">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-display font-bold text-white">{selected.title}</h2>
                    <button
                      onClick={() => handleDownload(selected.id)}
                      disabled={downloading === selected.id}
                      className="btn-primary text-sm py-2"
                    >
                      {downloading === selected.id ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                      Download PDF
                    </button>
                  </div>
                  {parsePlan(selected) ? (
                    <PlanDisplay plan={parsePlan(selected)} />
                  ) : (
                    <div className="glass-card p-8 text-center">
                      <p className="text-white/50 font-body">Unable to load plan details.</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="glass-card p-16 text-center">
                  <BookOpen size={40} className="text-white/20 mx-auto mb-4" />
                  <p className="text-white/40 font-body">Select a plan from the left to view details</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
