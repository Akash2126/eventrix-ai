import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const COLORS = [
  '#C9A84C', '#1A6B5C', '#3668A5', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981',
]

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const { name, value, payload: data } = payload[0]
    return (
      <div className="glass-card px-4 py-3 shadow-xl">
        <p className="text-white font-semibold text-sm font-body">{data.category}</p>
        <p className="text-gold-400 font-bold font-body">₹{value.toLocaleString('en-IN')}</p>
        <p className="text-white/50 text-xs font-body">{data.percentage?.toFixed(1)}% of budget</p>
      </div>
    )
  }
  return null
}

export default function BudgetBreakdown({ breakdown, totalBudget }) {
  if (!breakdown || breakdown.length === 0) return null

  const chartData = breakdown.map((item) => ({
    name: item.category,
    value: item.amount,
    category: item.category,
    percentage: item.percentage,
    description: item.description,
  }))

  return (
    <div className="space-y-6">
      {/* Pie Chart */}
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={3}
              dataKey="value"
            >
              {chartData.map((_, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} stroke="transparent" />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Bar breakdown */}
      <div className="space-y-3">
        {breakdown.map((item, index) => (
          <div key={index} className="space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                />
                <span className="text-white/80 text-sm font-body">{item.category}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-white/40 text-xs font-body">{item.percentage?.toFixed(1)}%</span>
                <span className="text-white font-semibold text-sm font-body">
                  ₹{item.amount?.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
            {/* Progress bar */}
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-1000"
                style={{
                  width: `${item.percentage}%`,
                  backgroundColor: COLORS[index % COLORS.length],
                }}
              />
            </div>
            {item.description && (
              <p className="text-white/35 text-xs font-body pl-5">{item.description}</p>
            )}
          </div>
        ))}
      </div>

      {/* Total */}
      <div className="flex items-center justify-between pt-4 border-t border-white/10">
        <span className="text-white/60 font-body">Estimated Total</span>
        <span className="text-xl font-bold text-gold-400 font-display">
          ₹{(totalBudget || breakdown.reduce((s, i) => s + i.amount, 0)).toLocaleString('en-IN')}
        </span>
      </div>
    </div>
  )
}
