import { useState } from 'react'
import Head from 'next/head'
import { motion } from 'framer-motion'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import {
    BarChart3, TrendingUp, TrendingDown, Users, Car, Sun,
    AlertTriangle, Download, Calendar, RefreshCw, Filter, Globe
} from 'lucide-react'
import {
    AreaChart, Area, LineChart, Line, BarChart, Bar, RadarChart, Radar,
    PolarGrid, PolarAngleAxis, ScatterChart, Scatter, XAxis, YAxis,
    CartesianGrid, Tooltip, ResponsiveContainer, Legend, PolarRadiusAxis
} from 'recharts'

const trafficHourly = Array.from({ length: 24 }, (_, i) => ({
    hour: `${i}:00`,
    cars: Math.floor(2000 + Math.sin(i * 0.4 + 1) * 2000 + Math.random() * 500),
    buses: Math.floor(400 + Math.sin(i * 0.35) * 300 + Math.random() * 100),
    bikes: Math.floor(100 + Math.abs(Math.sin(i * 0.5)) * 400 + Math.random() * 50),
    pedestrians: Math.floor(500 + Math.abs(Math.sin(i * 0.3 + 2)) * 1500 + Math.random() * 200),
}))

const populationGrowth = Array.from({ length: 10 }, (_, i) => ({
    year: 2015 + i,
    population: Math.floor(2800000 + i * 150000 + Math.random() * 80000),
    density: Math.floor(3200 + i * 180),
}))

const energyMonthly = Array.from({ length: 12 }, (_, i) => ({
    month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i],
    solar: Math.floor(200 + Math.sin(i * 0.5) * 150 + Math.random() * 50),
    wind: Math.floor(180 + Math.cos(i * 0.4) * 100 + Math.random() * 40),
    coal: Math.floor(450 - i * 15 + Math.random() * 30),
    demand: Math.floor(820 + Math.sin(i * 0.3) * 100 + Math.random() * 50),
}))

const cityRadar = [
    { subject: 'Transport', A: 82, fullMark: 100 },
    { subject: 'Energy', A: 76, fullMark: 100 },
    { subject: 'Safety', A: 88, fullMark: 100 },
    { subject: 'Green', A: 64, fullMark: 100 },
    { subject: 'Economy', A: 91, fullMark: 100 },
    { subject: 'Healthcare', A: 79, fullMark: 100 },
]

const districtStats = [
    { name: 'CBD Core', population: 245000, traffic: 89, energy: 240, health: 94 },
    { name: 'N. Residential', population: 890000, traffic: 56, energy: 680, health: 88 },
    { name: 'Industrial', population: 45000, traffic: 72, energy: 420, health: 71 },
    { name: 'Medical', population: 32000, traffic: 45, energy: 180, health: 96 },
    { name: 'University', population: 65000, traffic: 61, energy: 130, health: 90 },
    { name: 'Coastal', population: 680000, traffic: 48, energy: 520, health: 85 },
]

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null
    return (
        <div className="glass-panel rounded-lg p-3 text-xs border border-city-border">
            <p className="text-neon-blue font-mono mb-2">{label}</p>
            {payload.map(p => (
                <p key={p.name} className="mb-0.5" style={{ color: p.color }}>{p.name}: <span className="font-mono">{typeof p.value === 'number' ? p.value.toLocaleString() : p.value}</span></p>
            ))}
        </div>
    )
}

const MetricCard = ({ title, value, change, icon: Icon, color }) => (
    <div className="glass-panel rounded-xl p-5 border border-city-border">
        <div className="flex items-start justify-between mb-3">
            <div className={`p-2 rounded-lg ${color.bg} border ${color.border}`}>
                <Icon className={`w-4 h-4 ${color.text}`} />
            </div>
            <div className={`flex items-center gap-1 text-xs ${change >= 0 ? 'text-neon-green' : 'text-neon-red'}`}>
                {change >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {Math.abs(change)}%
            </div>
        </div>
        <div className="text-xs text-text-muted mb-1">{title}</div>
        <div className={`text-2xl font-display font-bold ${color.text}`}>{value}</div>
    </div>
)

export default function AnalyticsPage() {
    const [timeRange, setTimeRange] = useState('24h')
    const [selectedDistrict, setSelectedDistrict] = useState('all')

    return (
        <>
            <Head><title>Analytics — AI Virtual City Lab</title></Head>
            <Navbar />

            <div className="flex h-screen pt-16 bg-city-dark">
                <div className="hidden lg:flex"><Sidebar /></div>

                <main className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between flex-wrap gap-4">
                        <div>
                            <h1 className="font-display text-2xl font-bold text-text-primary">City Analytics</h1>
                            <p className="text-text-muted text-sm mt-0.5">Comprehensive data insights across all simulation modules</p>
                        </div>
                        <div className="flex items-center gap-3">
                            {['6h', '24h', '7d', '30d'].map(r => (
                                <button key={r} onClick={() => setTimeRange(r)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${timeRange === r ? 'bg-neon-blue/20 text-neon-blue border border-neon-blue/40' : 'text-text-muted hover:text-text-primary border border-city-border hover:border-neon-blue/30'}`}>
                                    {r}
                                </button>
                            ))}
                            <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-text-muted border border-city-border hover:border-neon-blue/30 hover:text-neon-blue transition-all">
                                <Download className="w-3 h-3" /> Export
                            </button>
                        </div>
                    </div>

                    {/* KPI Cards */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <MetricCard title="Total Population" value="4.2M" change={2.3} icon={Users}
                            color={{ text: 'text-neon-blue', bg: 'bg-neon-blue/10', border: 'border-neon-blue/25' }} />
                        <MetricCard title="Traffic Efficiency" value="74%" change={8.4} icon={Car}
                            color={{ text: 'text-neon-green', bg: 'bg-neon-green/10', border: 'border-neon-green/25' }} />
                        <MetricCard title="Energy Surplus" value="+580 MW" change={12.1} icon={Sun}
                            color={{ text: 'text-neon-orange', bg: 'bg-neon-orange/10', border: 'border-neon-orange/25' }} />
                        <MetricCard title="Risk Score" value="2.1/10" change={-18} icon={AlertTriangle}
                            color={{ text: 'text-neon-red', bg: 'bg-neon-red/10', border: 'border-neon-red/25' }} />
                    </div>

                    {/* Row 1 charts */}
                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                        {/* Traffic over time */}
                        <div className="xl:col-span-2 glass-panel rounded-2xl p-6 border border-city-border">
                            <h3 className="font-bold text-text-primary mb-1">Traffic Flow Analysis</h3>
                            <p className="text-xs text-text-muted mb-4">Vehicles per hour by transport mode (24h)</p>
                            <ResponsiveContainer width="100%" height={220}>
                                <AreaChart data={trafficHourly}>
                                    <defs>
                                        {[['cars', '#00d4ff'], ['buses', '#00ff88'], ['bikes', '#9d00ff']].map(([k, c]) => (
                                            <linearGradient key={k} id={`g_${k}`} x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor={c} stopOpacity={0.25} />
                                                <stop offset="95%" stopColor={c} stopOpacity={0} />
                                            </linearGradient>
                                        ))}
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,212,255,0.07)" />
                                    <XAxis dataKey="hour" tick={{ fill: '#3d6080', fontSize: 10 }} interval={3} />
                                    <YAxis tick={{ fill: '#3d6080', fontSize: 10 }} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend wrapperStyle={{ fontSize: 11, color: '#7aa8cc' }} />
                                    <Area type="monotone" dataKey="cars" stroke="#00d4ff" fill="url(#g_cars)" strokeWidth={2} />
                                    <Area type="monotone" dataKey="buses" stroke="#00ff88" fill="url(#g_buses)" strokeWidth={2} />
                                    <Area type="monotone" dataKey="bikes" stroke="#9d00ff" fill="url(#g_bikes)" strokeWidth={1.5} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>

                        {/* City Radar */}
                        <div className="glass-panel rounded-2xl p-6 border border-city-border">
                            <h3 className="font-bold text-text-primary mb-1">City Performance</h3>
                            <p className="text-xs text-text-muted mb-4">Overall health by category</p>
                            <ResponsiveContainer width="100%" height={220}>
                                <RadarChart data={cityRadar}>
                                    <PolarGrid stroke="rgba(0,212,255,0.12)" />
                                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#7aa8cc', fontSize: 10 }} />
                                    <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: '#3d6080', fontSize: 8 }} />
                                    <Radar name="City" dataKey="A" stroke="#00d4ff" fill="#00d4ff" fillOpacity={0.2} strokeWidth={2} />
                                </RadarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Row 2 charts */}
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                        {/* Energy */}
                        <div className="glass-panel rounded-2xl p-6 border border-city-border">
                            <h3 className="font-bold text-text-primary mb-1">Energy Generation vs Demand</h3>
                            <p className="text-xs text-text-muted mb-4">Monthly GWh by source (annual)</p>
                            <ResponsiveContainer width="100%" height={200}>
                                <BarChart data={energyMonthly}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,212,255,0.07)" />
                                    <XAxis dataKey="month" tick={{ fill: '#3d6080', fontSize: 10 }} />
                                    <YAxis tick={{ fill: '#3d6080', fontSize: 10 }} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend wrapperStyle={{ fontSize: 11, color: '#7aa8cc' }} />
                                    <Bar dataKey="solar" stackId="gen" fill="#ff9500" opacity={0.85} />
                                    <Bar dataKey="wind" stackId="gen" fill="#00d4ff" opacity={0.85} />
                                    <Bar dataKey="coal" stackId="gen" fill="#666" opacity={0.85} />
                                    <Line type="monotone" dataKey="demand" stroke="#ff2244" strokeWidth={2} dot={false} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Population Growth */}
                        <div className="glass-panel rounded-2xl p-6 border border-city-border">
                            <h3 className="font-bold text-text-primary mb-1">Population Growth</h3>
                            <p className="text-xs text-text-muted mb-4">Citizens and density trend (2015–2024)</p>
                            <ResponsiveContainer width="100%" height={200}>
                                <LineChart data={populationGrowth}>
                                    <defs>
                                        <linearGradient id="popGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#9d00ff" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#9d00ff" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,212,255,0.07)" />
                                    <XAxis dataKey="year" tick={{ fill: '#3d6080', fontSize: 10 }} />
                                    <YAxis yAxisId="pop" tick={{ fill: '#3d6080', fontSize: 10 }} />
                                    <YAxis yAxisId="den" orientation="right" tick={{ fill: '#3d6080', fontSize: 10 }} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Area yAxisId="pop" type="monotone" dataKey="population" stroke="#9d00ff" fill="url(#popGrad)" strokeWidth={2} />
                                    <Line yAxisId="den" type="monotone" dataKey="density" stroke="#00ff88" strokeWidth={2} dot={false} strokeDasharray="4 2" />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* District Comparison Table */}
                    <div className="glass-panel rounded-2xl p-6 border border-city-border">
                        <h3 className="font-bold text-text-primary mb-4">District Comparison</h3>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="text-left border-b border-city-border">
                                        {['District', 'Population', 'Traffic Load', 'Energy (MW)', 'Health Score'].map(h => (
                                            <th key={h} className="pb-3 pr-6 text-xs text-text-muted font-medium uppercase tracking-wide">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-city-border/50">
                                    {districtStats.map(d => (
                                        <tr key={d.name} className="hover:bg-white/3 transition-colors">
                                            <td className="py-3 pr-6 font-medium text-text-primary">{d.name}</td>
                                            <td className="py-3 pr-6 font-mono text-neon-blue">{d.population.toLocaleString()}</td>
                                            <td className="py-3 pr-6">
                                                <div className="flex items-center gap-2">
                                                    <div className="flex-1 h-1.5 bg-city-panel rounded-full overflow-hidden">
                                                        <div className="h-full rounded-full" style={{ width: `${d.traffic}%`, background: d.traffic > 75 ? '#ff2244' : d.traffic > 50 ? '#ff9500' : '#00ff88' }} />
                                                    </div>
                                                    <span className="font-mono text-xs text-text-muted">{d.traffic}%</span>
                                                </div>
                                            </td>
                                            <td className="py-3 pr-6 font-mono text-neon-orange">{d.energy}</td>
                                            <td className="py-3">
                                                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${d.health >= 90 ? 'bg-neon-green/15 text-neon-green' : d.health >= 80 ? 'bg-neon-blue/15 text-neon-blue' : 'bg-neon-orange/15 text-neon-orange'}`}>
                                                    {d.health}/100
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </main>
            </div>
        </>
    )
}
