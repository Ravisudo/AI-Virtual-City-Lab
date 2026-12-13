import { useState } from 'react'
import Head from 'next/head'
import { motion, AnimatePresence } from 'framer-motion'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import {
    Brain, TrendingUp, AlertTriangle, Sun, Car, Leaf,
    Shield, ChevronRight, Sparkles, Clock, CheckCircle,
    ArrowUpRight, BarChart3, Zap, Users, RefreshCw, Filter
} from 'lucide-react'
import toast from 'react-hot-toast'

const policies = [
    {
        id: 1,
        category: 'Transport',
        priority: 'High',
        title: 'Implement Congestion Pricing in CBD',
        description: 'AI analysis shows that introducing dynamic congestion pricing during peak hours (7–10am, 4–7pm) in the Central Business District will reduce vehicle entries by 32% and increase public transport ridership by 18%.',
        impact: { traffic: -32, pollution: -24, revenue: +18 },
        roi: '+$2.4B over 5 years',
        confidence: 94,
        timeframe: '12–18 months',
        icon: Car,
        color: 'blue',
        tags: ['Traffic', 'Revenue', 'Emissions'],
        status: 'Recommended',
    },
    {
        id: 2,
        category: 'Energy',
        priority: 'High',
        title: 'Deploy Solar Canopies on Parking Structures',
        description: 'Installing solar canopies across 47 identified parking structures can generate 340 MW peak capacity, covering 28% of daytime office district demand. Payback period: 6.2 years.',
        impact: { energy: +340, emissions: -180, cost: -22 },
        roi: '+$890M NPV',
        confidence: 91,
        timeframe: '18–24 months',
        icon: Sun,
        color: 'orange',
        tags: ['Solar', 'Energy', 'Green'],
        status: 'Recommended',
    },
    {
        id: 3,
        category: 'Disaster',
        priority: 'Critical',
        title: 'Build Flood Retention Wetlands — District 4',
        description: 'Flood modeling identifies District 4 (East Residential) as highest risk. Creating 3.2 km² of engineered wetlands would reduce 100-year flood damage by 67% and provide ecological co-benefits.',
        impact: { floodRisk: -67, greenCoverage: +3.2, property: +12 },
        roi: '$4.1B avoided damages',
        confidence: 88,
        timeframe: '24–36 months',
        icon: Shield,
        color: 'red',
        tags: ['Flood', 'Resilience', 'Green'],
        status: 'Critical',
    },
    {
        id: 4,
        category: 'Urban',
        priority: 'Medium',
        title: 'Convert Underused Retail to Mixed-Use',
        description: '12 identified commercial zones show >40% vacancy. Rezoning for mixed residential/retail use will add 24,000 housing units, reduce commute distances by 8%, and revitalize local economies.',
        impact: { housing: +24000, commute: -8, economy: +15 },
        roi: '+$1.1B economic activity',
        confidence: 82,
        timeframe: '36–48 months',
        icon: Users,
        color: 'purple',
        tags: ['Housing', 'Zoning', 'Economy'],
        status: 'Recommended',
    },
    {
        id: 5,
        category: 'Environment',
        priority: 'Medium',
        title: 'Urban Tree Corridor — North–South Greenway',
        description: 'Planting a 14 km continuous tree corridor linking north and south parks will reduce urban heat island effect by 2.2°C, lower air conditioning demands by 11%, and improve air quality index by 18 points.',
        impact: { temperature: -2.2, energy: -11, airQuality: +18 },
        roi: '$320M health cost savings',
        confidence: 87,
        timeframe: '18–30 months',
        icon: Leaf,
        color: 'green',
        tags: ['Green', 'Climate', 'Health'],
        status: 'Recommended',
    },
    {
        id: 6,
        category: 'Transport',
        priority: 'High',
        title: 'Expand Metro to Industrial Zone',
        description: 'Extending Metro Line 2 by 8.4 km to Industrial Zone will serve 120,000 daily commuters, reduce 42,000 car trips, and cut freight logistics costs by 15% through last-mile connectivity.',
        impact: { ridership: +120000, cars: -42000, logistics: -15 },
        roi: '+$2.8B 10-year NPV',
        confidence: 89,
        timeframe: '24–42 months',
        icon: Zap,
        color: 'blue',
        tags: ['Metro', 'Jobs', 'Transport'],
        status: 'In Review',
    },
]

const colorMap = {
    blue: { border: 'border-neon-blue/25', iconBg: 'bg-neon-blue/10 border-neon-blue/20', icon: 'text-neon-blue', badge: 'bg-neon-blue/10 text-neon-blue border-neon-blue/25', bar: '#00d4ff' },
    orange: { border: 'border-neon-orange/25', iconBg: 'bg-neon-orange/10 border-neon-orange/20', icon: 'text-neon-orange', badge: 'bg-neon-orange/10 text-neon-orange border-neon-orange/25', bar: '#ff9500' },
    red: { border: 'border-neon-red/25', iconBg: 'bg-neon-red/10 border-neon-red/20', icon: 'text-neon-red', badge: 'bg-neon-red/10 text-neon-red border-neon-red/25', bar: '#ff2244' },
    green: { border: 'border-neon-green/25', iconBg: 'bg-neon-green/10 border-neon-green/20', icon: 'text-neon-green', badge: 'bg-neon-green/10 text-neon-green border-neon-green/25', bar: '#00ff88' },
    purple: { border: 'border-neon-purple/25', iconBg: 'bg-neon-purple/10 border-neon-purple/20', icon: 'text-neon-purple', badge: 'bg-neon-purple/10 text-neon-purple border-neon-purple/25', bar: '#9d00ff' },
}

const priorityColor = { Critical: 'text-neon-red bg-neon-red/10 border-neon-red/30', High: 'text-neon-orange bg-neon-orange/10 border-neon-orange/30', Medium: 'text-neon-blue bg-neon-blue/10 border-neon-blue/30' }

export default function PolicyPage() {
    const [selected, setSelected] = useState(null)
    const [filter, setFilter] = useState('All')
    const [refreshing, setRefreshing] = useState(false)
    const [adopted, setAdopted] = useState([])

    const categories = ['All', 'Transport', 'Energy', 'Disaster', 'Urban', 'Environment']
    const filtered = filter === 'All' ? policies : policies.filter(p => p.category === filter)

    const handleAdopt = (id) => {
        setAdopted(a => a.includes(id) ? a.filter(x => x !== id) : [...a, id])
        const policy = policies.find(p => p.id === id)
        if (!adopted.includes(id)) toast.success(`Policy adopted: ${policy.title.slice(0, 35)}...`)
        else toast('Policy removed from plan', { icon: '↩' })
    }

    const handleRefresh = () => {
        setRefreshing(true)
        toast.success('AI analysing latest simulation data...')
        setTimeout(() => { setRefreshing(false); toast.success('Policy recommendations updated!') }, 2000)
    }

    return (
        <>
            <Head><title>AI Policy Advisor — AI Virtual City Lab</title></Head>
            <Navbar />
            <div className="flex h-screen pt-16 bg-city-dark">
                <div className="hidden lg:flex"><Sidebar /></div>
                <main className="flex-1 overflow-y-auto p-6 space-y-6">

                    {/* Header */}
                    <div className="flex items-center justify-between flex-wrap gap-4">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-xl bg-neon-purple/15 border border-neon-purple/30">
                                <Brain className="w-6 h-6 text-neon-purple" />
                            </div>
                            <div>
                                <h1 className="font-display text-2xl font-bold text-text-primary">AI Policy Advisor</h1>
                                <p className="text-text-muted text-sm mt-0.5">ML-powered urban planning recommendations for NeoMetro Alpha</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button onClick={handleRefresh} className="btn-neon flex items-center gap-2 px-4 py-2 rounded-lg text-sm">
                                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} /> Refresh Analysis
                            </button>
                            {adopted.length > 0 && (
                                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-neon-green/15 border border-neon-green/30 text-neon-green text-sm">
                                    <CheckCircle className="w-4 h-4" />
                                    {adopted.length} Adopted
                                </div>
                            )}
                        </div>
                    </div>

                    {/* AI Status Banner */}
                    <div className="glass-panel rounded-2xl p-5 border border-neon-purple/25"
                        style={{ background: 'linear-gradient(135deg, rgba(157,0,255,0.08) 0%, rgba(0,20,50,0.9) 100%)' }}>
                        <div className="flex items-start gap-4 flex-wrap">
                            <div className="flex items-center gap-2 flex-shrink-0">
                                <div className="relative">
                                    <div className="w-10 h-10 rounded-xl bg-neon-purple/20 border border-neon-purple/40 flex items-center justify-center">
                                        <Brain className="w-5 h-5 text-neon-purple" />
                                    </div>
                                    <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-neon-green animate-pulse-slow" />
                                </div>
                                <div>
                                    <div className="text-xs font-bold text-neon-purple font-mono uppercase tracking-widest">Policy AI v3.2</div>
                                    <div className="text-xs text-text-muted">Analyzing 847 data streams</div>
                                </div>
                            </div>
                            <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-4">
                                {[
                                    { label: 'Policies Generated', value: '6 active' },
                                    { label: 'Data Sources', value: '847 streams' },
                                    { label: 'Model Confidence', value: '89% avg' },
                                    { label: 'Last Updated', value: '2 min ago' },
                                ].map(s => (
                                    <div key={s.label}>
                                        <div className="text-xs text-text-muted">{s.label}</div>
                                        <div className="text-sm font-mono text-neon-purple font-bold">{s.value}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Filters */}
                    <div className="flex gap-2 flex-wrap items-center">
                        <Filter className="w-4 h-4 text-text-muted" />
                        {categories.map(c => (
                            <button key={c} onClick={() => setFilter(c)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${filter === c ? 'bg-neon-blue/15 text-neon-blue border-neon-blue/35' : 'text-text-muted border-city-border hover:border-neon-blue/25 hover:text-text-primary'}`}>
                                {c}
                            </button>
                        ))}
                    </div>

                    {/* Policies */}
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                        {filtered.map((policy, i) => {
                            const c = colorMap[policy.color]
                            const isAdopted = adopted.includes(policy.id)
                            return (
                                <motion.div
                                    key={policy.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.07 }}
                                    className={`glass-panel rounded-2xl border ${c.border} overflow-hidden group`}
                                >
                                    <div className="p-6">
                                        <div className="flex items-start gap-3 mb-4">
                                            <div className={`p-2.5 rounded-xl border ${c.iconBg} flex-shrink-0`}>
                                                <policy.icon className={`w-5 h-5 ${c.icon}`} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 flex-wrap mb-1">
                                                    <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${priorityColor[policy.priority]}`}>
                                                        {policy.priority}
                                                    </span>
                                                    <span className="text-xs text-text-muted">{policy.category}</span>
                                                    {isAdopted && (
                                                        <span className="text-xs px-2 py-0.5 rounded-full bg-neon-green/10 text-neon-green border border-neon-green/25 flex items-center gap-1">
                                                            <CheckCircle className="w-3 h-3" /> Adopted
                                                        </span>
                                                    )}
                                                </div>
                                                <h3 className="font-bold text-text-primary text-sm leading-snug">{policy.title}</h3>
                                            </div>
                                        </div>

                                        <p className="text-xs text-text-secondary leading-relaxed mb-4">{policy.description}</p>

                                        {/* Confidence bar */}
                                        <div className="mb-4">
                                            <div className="flex justify-between text-xs mb-1.5">
                                                <span className="text-text-muted">AI Confidence</span>
                                                <span className="font-mono" style={{ color: c.bar }}>{policy.confidence}%</span>
                                            </div>
                                            <div className="h-1.5 bg-city-panel rounded-full overflow-hidden">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${policy.confidence}%` }}
                                                    transition={{ duration: 1, delay: i * 0.1 }}
                                                    className="h-full rounded-full"
                                                    style={{ background: `linear-gradient(90deg, ${c.bar}88, ${c.bar})`, boxShadow: `0 0 8px ${c.bar}55` }}
                                                />
                                            </div>
                                        </div>

                                        {/* Key metrics */}
                                        <div className="flex flex-wrap gap-2 mb-4">
                                            {Object.entries(policy.impact).slice(0, 3).map(([key, val]) => (
                                                <div key={key} className={`text-xs px-2.5 py-1 rounded-lg border ${c.badge} font-mono`}>
                                                    {key}: {val > 0 ? '+' : ''}{val}{typeof val === 'number' && Math.abs(val) < 500 ? (key.toLowerCase().includes('kmwidth') || key.toLowerCase().includes('area') ? ' km²' : '%') : ''}
                                                </div>
                                            ))}
                                        </div>

                                        <div className="flex items-center justify-between flex-wrap gap-4 pt-4 border-t border-city-border/60">
                                            <div className="flex items-center gap-4 text-xs text-text-muted">
                                                <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3 text-neon-green" /> {policy.roi}</span>
                                                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {policy.timeframe}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => setSelected(selected === policy.id ? null : policy.id)}
                                                    className="text-xs text-text-muted hover:text-neon-blue flex items-center gap-1 transition-colors"
                                                >
                                                    Details <ChevronRight className="w-3 h-3" />
                                                </button>
                                                <button
                                                    onClick={() => handleAdopt(policy.id)}
                                                    className={`text-xs px-3 py-1.5 rounded-lg font-medium border transition-all ${isAdopted ? 'bg-neon-green/15 text-neon-green border-neon-green/30 hover:bg-neon-green/25' : `${c.badge} border hover:opacity-80`}`}
                                                >
                                                    {isAdopted ? '✓ Adopted' : 'Adopt Policy'}
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Expanded tags */}
                                    <AnimatePresence>
                                        {selected === policy.id && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                className="border-t border-city-border/50 bg-city-dark/50 px-6 py-4"
                                            >
                                                <div className="flex flex-wrap gap-2">
                                                    {policy.tags.map(tag => (
                                                        <span key={tag} className={`text-xs px-2 py-0.5 rounded-full border ${c.badge}`}>{tag}</span>
                                                    ))}
                                                </div>
                                                <p className="text-xs text-text-muted mt-3">
                                                    Status: <span className="text-neon-blue font-medium">{policy.status}</span>
                                                    {' · '}Implementation confidence based on simulation runs over 12 city models with similar demographics.
                                                </p>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            )
                        })}
                    </div>

                    {/* Summary row */}
                    {adopted.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="glass-panel rounded-2xl p-6 border border-neon-green/25"
                            style={{ background: 'linear-gradient(135deg, rgba(0,255,136,0.05) 0%, rgba(5,11,24,0.95) 100%)' }}
                        >
                            <div className="flex items-center justify-between flex-wrap gap-4">
                                <div>
                                    <h3 className="font-bold text-text-primary mb-1">{adopted.length} Policies in Active Plan</h3>
                                    <p className="text-xs text-text-muted">Estimated combined ROI: <span className="text-neon-green font-mono">+$8.4B over 10 years</span> · CO₂ reduction: <span className="text-neon-green font-mono">-28%</span></p>
                                </div>
                                <button
                                    onClick={() => toast.success('Policy plan exported to PDF!')}
                                    className="btn-neon-green flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium"
                                >
                                    <ArrowUpRight className="w-4 h-4" /> Export Plan
                                </button>
                            </div>
                        </motion.div>
                    )}
                </main>
            </div>
        </>
    )
}
