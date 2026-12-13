import { useState, useEffect } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { motion } from 'framer-motion'
import dynamic from 'next/dynamic'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import StatsCard from '../components/StatsCard'
import {
    Users, Car, Sun, AlertTriangle, Activity, Globe,
    TrendingUp, TrendingDown, Zap, Building2, BarChart3,
    RefreshCw, Plus, Play, Clock, ChevronRight, Map, Search, Loader2
} from 'lucide-react'
import {
    AreaChart, Area, LineChart, Line, BarChart, Bar,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'

const trafficData = Array.from({ length: 24 }, (_, i) => ({
    hour: `${i}:00`,
    cars: Math.floor(Math.sin(i * 0.3) * 3000 + 5000 + Math.random() * 1000),
    metro: Math.floor(Math.cos(i * 0.25) * 1500 + 3000 + Math.random() * 500),
    bikes: Math.floor(Math.abs(Math.sin(i * 0.4)) * 800 + 200 + Math.random() * 200),
}))

const energyData = Array.from({ length: 12 }, (_, i) => ({
    month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i],
    solar: Math.floor(Math.random() * 400 + 300),
    wind: Math.floor(Math.random() * 300 + 200),
    coal: Math.floor(Math.random() * 600 + 400),
    nuclear: 800,
}))

const defaultCities = [
    { id: 'demo', name: 'NeoMetro Alpha', population: '4.2M', area: '850 km²', status: 'Running', health: 94, districts: 12 },
    { id: 'beta', name: 'GreenCity Beta', population: '1.8M', area: '320 km²', status: 'Paused', health: 78, districts: 7 },
    { id: 'gamma', name: 'CostalCity Gamma', population: '2.9M', area: '520 km²', status: 'Running', health: 88, districts: 9 },
]

const recentSims = [
    { id: 1, name: 'Metro Flood Response', type: 'Disaster', status: 'Completed', time: '2m ago', result: 'Critical zones identified' },
    { id: 2, name: 'Traffic Optimization Run', type: 'Transport', status: 'Completed', time: '15m ago', result: '23% congestion reduction' },
    { id: 3, name: 'Solar Grid Expansion', type: 'Energy', status: 'Running', time: 'Active', result: 'In progress' },
    { id: 4, name: 'Population Growth Model', type: 'Urban', status: 'Queued', time: 'Queued', result: 'Awaiting resources' },
]

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload) return null
    return (
        <div className="glass-panel rounded-lg p-3 text-xs border border-city-border">
            <p className="text-neon-blue font-mono mb-1">{label}</p>
            {payload.map((p) => (
                <p key={p.name} style={{ color: p.color }}>{p.name}: {p.value?.toLocaleString()}</p>
            ))}
        </div>
    )
}

export default function Dashboard() {
    const router = useRouter()
    const [time, setTime] = useState(new Date())
    const [refreshing, setRefreshing] = useState(false)
    const [cities, setCities] = useState(defaultCities)

    // Real City Import States
    const [searchCity, setSearchCity] = useState('')
    const [isImporting, setIsImporting] = useState(false)
    const [importStatus, setImportStatus] = useState('')

    useEffect(() => {
        const t = setInterval(() => setTime(new Date()), 1000)
        return () => clearInterval(t)
    }, [])

    const handleRefresh = () => {
        setRefreshing(true)
        setTimeout(() => setRefreshing(false), 1200)
    }

    const pollJobStatus = async (taskId) => {
        try {
            const res = await fetch(`http://localhost:8000/jobs/${taskId}`)
            const data = await res.json()

            if (data.status === 'completed') {
                setIsImporting(false)
                setImportStatus('Done!')
                // Add city to list
                setCities(prev => [{
                    id: data.result?.city_name || 'new-city',
                    name: data.result?.city_name || searchCity,
                    population: 'Real Data',
                    area: 'Real Data',
                    status: 'Running',
                    health: 100,
                    districts: data.result?.metrics?.nodes || 'Building'
                }, ...prev])
                // Redirect user to city view map
                router.push(`/city/${data.result?.city_name || 'demo'}`)
            } else if (data.status === 'failed') {
                setIsImporting(false)
                setImportStatus('Import failed')
                alert(`Error: ${data.error}`)
            } else {
                setImportStatus(data.meta?.step || 'Processing...')
                setTimeout(() => pollJobStatus(taskId), 3000)
            }
        } catch (e) {
            console.error("Polling error", e)
            setTimeout(() => pollJobStatus(taskId), 5000)
        }
    }

    const handleImportRealCity = async (e) => {
        e.preventDefault()
        if (!searchCity.trim()) return

        setIsImporting(true)
        setImportStatus('Connecting to OSM...')

        try {
            const token = localStorage.getItem("token") || ""
            const res = await fetch(`http://localhost:8000/cities/import-real`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ city_name: searchCity })
            })
            const data = await res.json()

            if (data.task_id) {
                setImportStatus('Task queued...')
                pollJobStatus(data.task_id)
            } else if (data.city_id) {
                // Already in cache
                setIsImporting(false)
                router.push(`/city/${data.city_id}`)
            }
        } catch (e) {
            console.error(e)
            setIsImporting(false)
            alert("Failed to start city import.")
        }
    }

    return (
        <>
            <Head>
                <title>Dashboard — AI Virtual City Lab</title>
            </Head>
            <Navbar />

            <div className="flex h-screen pt-16 bg-city-dark">
                <div className="hidden lg:flex">
                    <Sidebar />
                </div>

                <main className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between flex-wrap gap-4">
                        <div>
                            <h1 className="font-display text-2xl font-bold text-text-primary">City Dashboard</h1>
                            <p className="text-text-muted text-sm mt-0.5 font-mono">
                                <Activity className="w-3 h-3 inline mr-1 text-neon-green" />
                                Updated: {time.toLocaleTimeString()}
                            </p>
                        </div>
                        <div className="flex items-center gap-3 w-full md:w-auto">
                            <form onSubmit={handleImportRealCity} className="relative flex items-center w-full md:w-64">
                                <input
                                    type="text"
                                    placeholder="Import Real City (e.g. Delhi, India)"
                                    value={searchCity}
                                    onChange={(e) => setSearchCity(e.target.value)}
                                    disabled={isImporting}
                                    className="w-full bg-city-panel border border-city-border rounded-lg pl-9 pr-3 py-2 text-sm text-text-primary focus:border-neon-blue focus:ring-1 focus:ring-neon-blue transition-all"
                                />
                                <Search className="w-4 h-4 text-text-muted absolute left-3" />
                                <button type="submit" disabled={isImporting || !searchCity} className="absolute right-2 text-neon-blue hover:text-neon-green transition-colors disabled:opacity-50">
                                    {isImporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
                                </button>
                            </form>

                            {isImporting && (
                                <div className="text-xs font-mono text-neon-green ml-2 min-w-24 whitespace-nowrap animate-pulse">
                                    {importStatus}
                                </div>
                            )}

                            <div className="hidden md:block w-px h-6 bg-city-border mx-1" />

                            <button
                                onClick={handleRefresh}
                                className="btn-neon flex-shrink-0 flex items-center gap-2 px-3 py-2 rounded-lg text-sm"
                            >
                                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                            </button>
                            <Link
                                href="/simulation"
                                className="btn-neon-green flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-lg text-sm"
                            >
                                <Plus className="w-4 h-4" />
                                New Sim
                            </Link>
                        </div>
                    </div>

                    {/* Stats Cards */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <StatsCard title="Total Population" value="8.9M" unit="citizens" change={2.1} icon={Users} color="blue"
                            description="Across 3 active cities" />
                        <StatsCard title="Traffic Flow" value="84,320" unit="veh/hr" change={-5.2} icon={Car} color="green"
                            description="Peak hour average" />
                        <StatsCard title="Energy Output" value="12.4" unit="GW" change={3.8} icon={Sun} color="orange"
                            description="Total grid generation" />
                        <StatsCard title="Risk Index" value="2.1" unit="/10" change={-0.4} icon={AlertTriangle} color="pink"
                            description="Disaster readiness score" />
                    </div>

                    {/* Charts Row */}
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                        {/* Traffic Chart */}
                        <div className="glass-panel rounded-2xl p-6 border border-city-border">
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h3 className="font-bold text-text-primary">Traffic Flow (24h)</h3>
                                    <p className="text-xs text-text-muted mt-0.5">Vehicles per hour by transport type</p>
                                </div>
                                <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-neon-green/10 border border-neon-green/25">
                                    <div className="w-1.5 h-1.5 rounded-full bg-neon-green animate-pulse-slow" />
                                    <span className="text-xs font-mono text-neon-green">Live</span>
                                </div>
                            </div>
                            <ResponsiveContainer width="100%" height={200}>
                                <AreaChart data={trafficData}>
                                    <defs>
                                        <linearGradient id="carGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#4cc9f0" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#4cc9f0" stopOpacity={0} />
                                        </linearGradient>
                                        <linearGradient id="metroGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#00ff88" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#00ff88" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(76,201,240,0.08)" />
                                    <XAxis dataKey="hour" tick={{ fill: '#58527a', fontSize: 10 }} interval={4} />
                                    <YAxis tick={{ fill: '#58527a', fontSize: 10 }} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Area type="monotone" dataKey="cars" stroke="#4cc9f0" fill="url(#carGrad)" strokeWidth={2} />
                                    <Area type="monotone" dataKey="metro" stroke="#00ff88" fill="url(#metroGrad)" strokeWidth={2} />
                                    <Area type="monotone" dataKey="bikes" stroke="#f72585" fill="none" strokeWidth={1.5} strokeDasharray="4 2" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Energy Chart */}
                        <div className="glass-panel rounded-2xl p-6 border border-city-border">
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h3 className="font-bold text-text-primary">Energy Generation (GWh)</h3>
                                    <p className="text-xs text-text-muted mt-0.5">Monthly by source type</p>
                                </div>
                            </div>
                            <ResponsiveContainer width="100%" height={200}>
                                <BarChart data={energyData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(76,201,240,0.08)" />
                                    <XAxis dataKey="month" tick={{ fill: '#58527a', fontSize: 10 }} />
                                    <YAxis tick={{ fill: '#58527a', fontSize: 10 }} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Bar dataKey="solar" fill="#ff9500" opacity={0.8} radius={[2, 2, 0, 0]} />
                                    <Bar dataKey="wind" fill="#4cc9f0" opacity={0.8} radius={[2, 2, 0, 0]} />
                                    <Bar dataKey="nuclear" fill="#f72585" opacity={0.8} radius={[2, 2, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Cities + Simulations Row */}
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                        {/* City Cards */}
                        <div className="glass-panel rounded-2xl p-6 border border-city-border">
                            <div className="flex items-center justify-between mb-5">
                                <h3 className="font-bold text-text-primary">Active Cities</h3>
                                <Link href="/city/demo" className="text-xs text-neon-blue hover:text-neon-green flex items-center gap-1 transition-colors">
                                    View All <ChevronRight className="w-3 h-3" />
                                </Link>
                            </div>
                            <div className="space-y-3">
                                {cities.map((city) => (
                                    <Link
                                        key={city.id}
                                        href={`/city/${city.id}`}
                                        className="flex items-center gap-4 p-3 rounded-xl border border-city-border hover:border-neon-blue/40 hover:bg-neon-blue/5 transition-all group"
                                    >
                                        <div className="w-10 h-10 rounded-xl bg-neon-blue/10 border border-neon-blue/20 flex items-center justify-center flex-shrink-0 group-hover:bg-neon-blue/20 transition-colors">
                                            <Globe className="w-5 h-5 text-neon-blue" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium text-sm text-text-primary truncate">{city.name}</span>
                                                <span className={`text-xs px-1.5 py-0.5 rounded-full ${city.status === 'Running' ? 'bg-neon-green/15 text-neon-green' : 'bg-neon-orange/15 text-neon-orange'}`}>
                                                    {city.status}
                                                </span>
                                            </div>
                                            <p className="text-xs text-text-muted mt-0.5">{city.population} pop · {city.area} · {city.districts} districts</p>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-sm font-mono text-neon-blue">{city.health}%</div>
                                            <div className="text-xs text-text-muted">health</div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>

                        {/* Recent Simulations */}
                        <div className="glass-panel rounded-2xl p-6 border border-city-border">
                            <div className="flex items-center justify-between mb-5">
                                <h3 className="font-bold text-text-primary">Recent Simulations</h3>
                                <Link href="/simulation" className="text-xs text-neon-blue hover:text-neon-green flex items-center gap-1 transition-colors">
                                    View All <ChevronRight className="w-3 h-3" />
                                </Link>
                            </div>
                            <div className="space-y-3">
                                {recentSims.map((sim) => (
                                    <div key={sim.id} className="flex items-start gap-3 p-3 rounded-xl border border-city-border/60 hover:border-neon-blue/30 transition-colors">
                                        <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${sim.status === 'Completed' ? 'bg-neon-green' :
                                            sim.status === 'Running' ? 'bg-neon-blue animate-pulse-slow' : 'bg-text-muted'
                                            }`} />
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-medium text-text-primary">{sim.name}</span>
                                                <span className="text-xs text-text-muted bg-city-panel px-1.5 py-0.5 rounded">{sim.type}</span>
                                            </div>
                                            <p className="text-xs text-text-muted mt-0.5">{sim.result}</p>
                                        </div>
                                        <div className="flex items-center gap-1 text-xs text-text-muted flex-shrink-0">
                                            <Clock className="w-3 h-3" />
                                            {sim.time}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Quick actions */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                            { label: 'Generate City', icon: Globe, href: '/simulation', color: 'blue' },
                            { label: '3D City View', icon: Map, href: '/city/demo', color: 'green' },
                            { label: 'Analytics', icon: BarChart3, href: '/analytics', color: 'orange' },
                            { label: 'AI Policy', icon: Zap, href: '/policy', color: 'purple' },
                        ].map((a) => (
                            <Link
                                key={a.label}
                                href={a.href}
                                className="glass-panel rounded-xl p-4 border border-city-border text-center hover:border-neon-blue/40 hover:bg-neon-blue/5 transition-all group"
                            >
                                <a.icon className="w-6 h-6 text-neon-blue mx-auto mb-2 group-hover:scale-110 transition-transform" />
                                <span className="text-sm text-text-secondary group-hover:text-text-primary transition-colors">{a.label}</span>
                            </Link>
                        ))}
                    </div>
                </main>
            </div>
        </>
    )
}
