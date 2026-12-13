import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

export default function StatsCard({ title, value, unit, change, icon: Icon, color = 'blue', description }) {
    const colors = {
        blue: { text: 'text-neon-blue', bg: 'bg-neon-blue/10', border: 'border-neon-blue/25', glow: 'shadow-neon-blue' },
        green: { text: 'text-neon-green', bg: 'bg-neon-green/10', border: 'border-neon-green/25', glow: 'shadow-neon-green' },
        orange: { text: 'text-neon-orange', bg: 'bg-neon-orange/10', border: 'border-neon-orange/25', glow: '' },
        purple: { text: 'text-neon-purple', bg: 'bg-neon-purple/10', border: 'border-neon-purple/25', glow: '' },
        red: { text: 'text-neon-red', bg: 'bg-neon-red/10', border: 'border-neon-red/25', glow: '' },
    }
    const c = colors[color] || colors.blue

    const ChangeIcon = change > 0 ? TrendingUp : change < 0 ? TrendingDown : Minus
    const changeColor = change > 0 ? 'text-neon-green' : change < 0 ? 'text-neon-red' : 'text-text-muted'

    return (
        <motion.div
            whileHover={{ y: -3, scale: 1.01 }}
            transition={{ duration: 0.2 }}
            className={`glass-panel rounded-xl p-5 border ${c.border} relative overflow-hidden group cursor-default`}
        >
            {/* Background glow */}
            <div className={`absolute inset-0 ${c.bg} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />

            {/* Corner accent */}
            <div className={`absolute top-0 right-0 w-16 h-16 ${c.bg} rounded-bl-full opacity-30`} />

            <div className="relative">
                <div className="flex items-start justify-between mb-3">
                    <div className={`p-2 rounded-lg ${c.bg} border ${c.border}`}>
                        {Icon && <Icon className={`w-4 h-4 ${c.text}`} />}
                    </div>
                    {change !== undefined && (
                        <div className={`flex items-center gap-1 text-xs font-medium ${changeColor}`}>
                            <ChangeIcon className="w-3.5 h-3.5" />
                            <span>{Math.abs(change)}%</span>
                        </div>
                    )}
                </div>

                <div className="mb-1">
                    <span className="text-xs text-text-muted font-medium tracking-wide uppercase">{title}</span>
                </div>

                <div className="flex items-baseline gap-1.5">
                    <span className={`text-2xl font-display font-bold ${c.text} stat-number`}>{value}</span>
                    {unit && <span className="text-sm text-text-muted">{unit}</span>}
                </div>

                {description && (
                    <p className="text-xs text-text-muted mt-2 leading-relaxed">{description}</p>
                )}
            </div>
        </motion.div>
    )
}
