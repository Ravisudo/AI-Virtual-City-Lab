import { useState, useEffect, useRef } from 'react'
import Head from 'next/head'
import { useRouter } from 'next/router'
import { motion, AnimatePresence } from 'framer-motion'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import {
    Play, Pause, RotateCcw, Settings, Car, Sun, AlertTriangle,
    Building2, ChevronDown, Zap, Clock, CheckCircle, XCircle,
    Sliders, TrendingUp, Users, Globe, Activity, Plus
} from 'lucide-react'
import toast from 'react-hot-toast'

const tabs = [
    { id: 'transport', label: 'Transport', icon: Car, color: 'green' },
    { id: 'energy', label: 'Energy Grid', icon: Sun, color: 'orange' },
    { id: 'disaster', label: 'Disasters', icon: AlertTriangle, color: 'red' },
    { id: 'urban', label: 'Urban Planning', icon: Building2, color: 'purple' },
]

const disasters = [
    { id: 'earthquake', label: 'Earthquake', desc: 'Magnitude 6.5–8.0 seismic event', icon: '🌍', intensity: 7 },
    { id: 'flood', label: 'Flood', desc: '100-year flood event simulation', icon: '🌊', intensity: 6 },
    { id: 'fire', label: 'Wildfire', desc: 'Urban fire spread simulation', icon: '🔥', intensity: 5 },
    { id: 'cyclone', label: 'Cyclone', desc: 'Category 4 tropical cyclone', icon: '🌀', intensity: 8 },
    { id: 'pandemic', label: 'Pandemic', desc: 'Infectious disease spread model', icon: '🦠', intensity: 9 },
]

const energySources = [
    { id: 'solar', label: 'Solar', icon: '☀️', capacity: 2400, current: 1820, color: '#ff9500' },
    { id: 'wind', label: 'Wind', icon: '💨', capacity: 1800, current: 1450, color: '#00d4ff' },
    { id: 'nuclear', label: 'Nuclear', icon: '⚛️', capacity: 3200, current: 3200, color: '#9d00ff' },
    { id: 'coal', label: 'Coal', icon: '🏭', capacity: 2000, current: 900, color: '#666' },
    { id: 'hydro', label: 'Hydro', icon: '💧', capacity: 1200, current: 950, color: '#0099cc' },
]

const urbanTools = [
    { id: 'road', label: 'Add Road', icon: Car, color: '#00d4ff' },
    { id: 'park', label: 'Add Park', icon: Globe, color: '#00ff88' },
    { id: 'hospital', label: 'Hospital', icon: Plus, color: '#ff2244' },
    { id: 'school', label: 'School', icon: Users, color: '#ff9500' },
    { id: 'metro', label: 'Metro Line', icon: Zap, color: '#9d00ff' },
    { id: 'power', label: 'Power Plant', icon: Sun, color: '#ff6b00' },
]

function Slider({ label, value, onChange, min = 0, max = 100, unit = '%', color = '#00d4ff' }) {
    return (
        <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
                <span className="text-text-muted">{label}</span>
                <span className="font-mono" style={{ color }}>{value}{unit}</span>
            </div>
            <div className="relative h-2 bg-city-panel rounded-full cursor-pointer overflow-hidden">
                <div
                    className="absolute inset-y-0 left-0 rounded-full transition-all duration-200"
                    style={{ width: `${((value - min) / (max - min)) * 100}%`, background: `linear-gradient(90deg, ${color}88, ${color})` }}
                />
                <input
                    type="range" min={min} max={max} value={value}
                    onChange={e => onChange(Number(e.target.value))}
                    className="absolute inset-0 w-full opacity-0 cursor-pointer"
                />
            </div>
        </div>
    )
}

export default function SimulationPage() {
    const router = useRouter()
    const { tab: queryTab } = router.query
    const [activeTab, setActiveTab] = useState('transport')
    const [running, setRunning] = useState(false)
    const [progress, setProgress] = useState(0)
    const [simTime, setSimTime] = useState(0)
    const progressRef = useRef(null)

    // Transport params
    const [carDensity, setCarDensity] = useState(65)
    const [metroFreq, setMetroFreq] = useState(8)
    const [cycleRoutes, setCycleRoutes] = useState(40)
    const [aiOptimize, setAiOptimize] = useState(true)

    // Energy params
    const [solarShare, setSolarShare] = useState(35)
    const [windShare, setWindShare] = useState(25)
    const [demand, setDemand] = useState(70)

    // Disaster params
    const [selectedDisaster, setSelectedDisaster] = useState(null)
    const [disasterIntensity, setDisasterIntensity] = useState(6)

    // Urban params
    const [selectedTool, setSelectedTool] = useState(null)

    useEffect(() => {
        if (queryTab) setActiveTab(queryTab)
    }, [queryTab])

    const handleRunToggle = () => {
        if (running) {
            setRunning(false)
            clearInterval(progressRef.current)
            toast('Simulation paused', { icon: '⏸' })
        } else {
            if (!running && activeTab === 'disaster' && !selectedDisaster) {
                toast.error('Please select a disaster type first')
                return
            }
            setRunning(true)
            setProgress(0)
            setSimTime(0)
            toast.success(`${tabs.find(t => t.id === activeTab)?.label} simulation started!`)
            progressRef.current = setInterval(() => {
                setProgress(p => {
                    if (p >= 100) {
                        setRunning(false)
                        clearInterval(progressRef.current)
                        toast.success('Simulation completed! Results ready in Analytics.')
                        return 100
                    }
                    return p + 0.5
                })
                setSimTime(t => t + 1)
            }, 100)
        }
    }

    const handleReset = () => {
        setRunning(false)
        clearInterval(progressRef.current)
        setProgress(0)
        setSimTime(0)
        toast('Simulation reset', { icon: '🔄' })
    }

    useEffect(() => () => clearInterval(progressRef.current), [])

    return (
        <>
            <Head><title>Simulation Control — AI Virtual City Lab</title></Head>
            <Navbar />

            <div className="flex h-screen pt-16 bg-city-dark">
                <div className="hidden lg:flex">
                    <Sidebar />
                </div>

                <main className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between flex-wrap gap-4">
                        <div>
                            <h1 className="font-display text-2xl font-bold text-text-primary">Simulation Control Panel</h1>
                            <p className="text-text-muted text-sm mt-0.5">Configure and run urban simulations in real time</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <button onClick={handleReset}
                                className="text-text-muted hover:text-text-primary flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/5 text-sm transition-all">
                                <RotateCcw className="w-4 h-4" /> Reset
                            </button>
                            <button
                                onClick={handleRunToggle}
                                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm uppercase tracking-wider transition-all duration-200 hover:scale-105 ${running
                                        ? 'bg-neon-orange/20 text-neon-orange border border-neon-orange/40 hover:bg-neon-orange/30'
                                        : 'text-city-dark hover:shadow-neon-green'
                                    }`}
                                style={running ? {} : { background: 'linear-gradient(135deg, #00ff88, #00d4ff)' }}
                            >
                                {running ? <><Pause className="w-4 h-4" /> Pause</> : <><Play className="w-4 h-4" /> Run Simulation</>}
                            </button>
                        </div>
                    </div>

                    {/* Status Bar */}
                    <div className="glass-panel rounded-xl p-4 border border-city-border">
                        <div className="flex items-center justify-between flex-wrap gap-4 mb-3">
                            <div className="flex items-center gap-6">
                                <div className="flex items-center gap-2">
                                    <div className={`w-2.5 h-2.5 rounded-full ${running ? 'bg-neon-green animate-pulse-slow' : progress === 100 ? 'bg-neon-blue' : 'bg-text-muted'}`} />
                                    <span className={`text-sm font-mono ${running ? 'text-neon-green' : progress === 100 ? 'text-neon-blue' : 'text-text-muted'}`}>
                                        {running ? 'RUNNING' : progress === 100 ? 'COMPLETED' : 'READY'}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 text-text-muted text-sm">
                                    <Clock className="w-4 h-4" />
                                    <span className="font-mono">{simTime}s elapsed</span>
                                </div>
                                <div className="text-sm text-text-muted">
                                    City: <span className="text-neon-blue font-mono">NeoMetro Alpha</span>
                                </div>
                            </div>
                            <div className="text-sm font-mono text-neon-blue">{progress.toFixed(1)}%</div>
                        </div>
                        <div className="progress-bar">
                            <div className="progress-fill" style={{ width: `${progress}%` }} />
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex gap-2 flex-wrap">
                        {tabs.map(tab => {
                            const colorMap = { green: 'border-neon-green/40 text-neon-green bg-neon-green/10', orange: 'border-neon-orange/40 text-neon-orange bg-neon-orange/10', red: 'border-neon-red/40 text-neon-red bg-neon-red/10', purple: 'border-neon-purple/40 text-neon-purple bg-neon-purple/10' }
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-all ${activeTab === tab.id ? colorMap[tab.color] : 'border-city-border text-text-secondary hover:border-city-border/80 hover:text-text-primary'
                                        }`}
                                >
                                    <tab.icon className="w-4 h-4" />
                                    {tab.label}
                                </button>
                            )
                        })}
                    </div>

                    {/* Tab Content */}
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                        >
                            {/* TRANSPORT TAB */}
                            {activeTab === 'transport' && (
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                    <div className="lg:col-span-2 glass-panel rounded-2xl p-6 border border-city-border space-y-6">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Car className="w-5 h-5 text-neon-green" />
                                            <h3 className="font-bold text-text-primary">Transportation Parameters</h3>
                                        </div>
                                        <Slider label="Vehicle Density" value={carDensity} onChange={setCarDensity} unit="%" color="#00d4ff" />
                                        <Slider label="Metro Frequency" value={metroFreq} onChange={setMetroFreq} min={1} max={30} unit=" min" color="#00ff88" />
                                        <Slider label="Cycle Route Coverage" value={cycleRoutes} onChange={setCycleRoutes} unit="%" color="#9d00ff" />
                                        <Slider label="Pedestrian Flow" value={72} onChange={() => { }} unit="%" color="#ff9500" />
                                        <div className="flex items-center justify-between pt-2 border-t border-city-border">
                                            <span className="text-sm text-text-secondary">AI Traffic Optimization</span>
                                            <button
                                                onClick={() => setAiOptimize(v => !v)}
                                                className={`w-12 h-6 rounded-full transition-all duration-300 relative ${aiOptimize ? 'bg-neon-green/30 border border-neon-green/50' : 'bg-city-panel border border-city-border'}`}
                                            >
                                                <div className={`w-4 h-4 rounded-full absolute top-0.5 transition-all duration-300 ${aiOptimize ? 'left-7 bg-neon-green' : 'left-0.5 bg-text-muted'}`} />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        {[
                                            { label: 'Avg Travel Time', value: '24 min', change: -12, color: 'text-neon-green' },
                                            { label: 'Congestion Level', value: '34%', change: -8, color: 'text-neon-blue' },
                                            { label: 'Metro Ridership', value: '1.4M/day', change: 18, color: 'text-neon-purple' },
                                            { label: 'Emissions (CO₂)', value: '2.1 Mt', change: -22, color: 'text-neon-green' },
                                        ].map(m => (
                                            <div key={m.label} className="glass-panel rounded-xl p-4 border border-city-border">
                                                <div className="text-xs text-text-muted mb-1">{m.label}</div>
                                                <div className={`text-xl font-display font-bold ${m.color}`}>{m.value}</div>
                                                <div className={`text-xs mt-1 ${m.change > 0 ? 'text-neon-green' : 'text-neon-red'}`}>
                                                    {m.change > 0 ? '↑' : '↓'} {Math.abs(m.change)}% vs baseline
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* ENERGY TAB */}
                            {activeTab === 'energy' && (
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                    <div className="lg:col-span-2 glass-panel rounded-2xl p-6 border border-city-border">
                                        <div className="flex items-center gap-2 mb-6">
                                            <Sun className="w-5 h-5 text-neon-orange" />
                                            <h3 className="font-bold text-text-primary">Energy Source Configuration</h3>
                                        </div>
                                        <div className="space-y-4">
                                            {energySources.map(src => (
                                                <div key={src.id} className="space-y-1.5">
                                                    <div className="flex justify-between text-xs">
                                                        <span className="text-text-secondary">{src.icon} {src.label}</span>
                                                        <span className="font-mono" style={{ color: src.color }}>{src.current} / {src.capacity} MW</span>
                                                    </div>
                                                    <div className="h-3 bg-city-panel rounded-full overflow-hidden border border-city-border">
                                                        <div
                                                            className="h-full rounded-full"
                                                            style={{ width: `${(src.current / src.capacity) * 100}%`, background: `linear-gradient(90deg, ${src.color}88, ${src.color})`, boxShadow: `0 0 8px ${src.color}66` }}
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="mt-6 pt-4 border-t border-city-border space-y-3">
                                            <Slider label="Peak Demand Load" value={demand} onChange={setDemand} unit="%" color="#ff9500" />
                                            <Slider label="Grid Stability" value={88} onChange={() => { }} unit="%" color="#00d4ff" />
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        {[
                                            { label: 'Total Generation', value: '8.42 GW', color: 'text-neon-orange' },
                                            { label: 'Peak Demand', value: '7.85 GW', color: 'text-neon-blue' },
                                            { label: 'Renewables Share', value: '62%', color: 'text-neon-green' },
                                            { label: 'Grid Stability', value: '97.3%', color: 'text-neon-green' },
                                            { label: 'CO₂ Intensity', value: '0.28 kg/kWh', color: 'text-neon-blue' },
                                        ].map(m => (
                                            <div key={m.label} className="glass-panel rounded-xl p-4 border border-city-border">
                                                <div className="text-xs text-text-muted mb-1">{m.label}</div>
                                                <div className={`text-xl font-display font-bold ${m.color}`}>{m.value}</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* DISASTER TAB */}
                            {activeTab === 'disaster' && (
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                    <div className="lg:col-span-2 space-y-4">
                                        <div className="glass-panel rounded-2xl p-6 border border-city-border">
                                            <div className="flex items-center gap-2 mb-5">
                                                <AlertTriangle className="w-5 h-5 text-neon-red" />
                                                <h3 className="font-bold text-text-primary">Select Disaster Type</h3>
                                            </div>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                {disasters.map(d => (
                                                    <button
                                                        key={d.id}
                                                        onClick={() => setSelectedDisaster(d.id === selectedDisaster ? null : d.id)}
                                                        className={`p-4 rounded-xl border text-left transition-all ${selectedDisaster === d.id
                                                                ? 'border-neon-red/50 bg-neon-red/10'
                                                                : 'border-city-border hover:border-neon-red/30 hover:bg-neon-red/5'
                                                            }`}
                                                    >
                                                        <div className="flex items-center gap-3 mb-2">
                                                            <span className="text-2xl">{d.icon}</span>
                                                            <div>
                                                                <div className="font-medium text-text-primary text-sm">{d.label}</div>
                                                                <div className="text-xs text-text-muted">Intensity: {d.intensity}/10</div>
                                                            </div>
                                                        </div>
                                                        <p className="text-xs text-text-muted">{d.desc}</p>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                        {selectedDisaster && (
                                            <div className="glass-panel rounded-2xl p-6 border border-neon-red/25">
                                                <h4 className="text-sm font-bold text-text-primary mb-4">Simulation Parameters</h4>
                                                <div className="space-y-4">
                                                    <Slider label="Intensity" value={disasterIntensity} onChange={setDisasterIntensity} min={1} max={10} unit="/10" color="#ff2244" />
                                                    <Slider label="Affected Area" value={45} onChange={() => { }} unit="%" color="#ff6b00" />
                                                    <Slider label="Emergency Response Level" value={80} onChange={() => { }} unit="%" color="#00d4ff" />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    <div className="space-y-4">
                                        {[
                                            { label: 'Affected Population', value: selectedDisaster ? '2.1M' : '—', color: 'text-neon-red' },
                                            { label: 'Evacuation Routes', value: selectedDisaster ? '12 active' : '—', color: 'text-neon-orange' },
                                            { label: 'Infrastructure Damage', value: selectedDisaster ? '34%' : '—', color: 'text-neon-red' },
                                            { label: 'Recovery Estimate', value: selectedDisaster ? '18 months' : '—', color: 'text-neon-blue' },
                                        ].map(m => (
                                            <div key={m.label} className="glass-panel rounded-xl p-4 border border-city-border">
                                                <div className="text-xs text-text-muted mb-1">{m.label}</div>
                                                <div className={`text-xl font-display font-bold ${m.color}`}>{m.value}</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* URBAN PLANNING TAB */}
                            {activeTab === 'urban' && (
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                    <div className="lg:col-span-2 glass-panel rounded-2xl p-6 border border-city-border">
                                        <div className="flex items-center gap-2 mb-5">
                                            <Building2 className="w-5 h-5 text-neon-purple" />
                                            <h3 className="font-bold text-text-primary">Urban Planning Sandbox</h3>
                                        </div>
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
                                            {urbanTools.map(tool => (
                                                <button
                                                    key={tool.id}
                                                    onClick={() => { setSelectedTool(tool.id === selectedTool ? null : tool.id); if (tool.id !== selectedTool) toast.success(`${tool.label} tool selected`) }}
                                                    className={`p-4 rounded-xl border text-center transition-all ${selectedTool === tool.id ? 'bg-neon-blue/10 border-neon-blue/40' : 'border-city-border hover:border-neon-blue/30'
                                                        }`}
                                                >
                                                    <tool.icon className="w-6 h-6 mx-auto mb-2" style={{ color: tool.color }} />
                                                    <span className="text-xs text-text-secondary">{tool.label}</span>
                                                </button>
                                            ))}
                                        </div>
                                        <div className="glass-panel rounded-xl p-4 border border-neon-purple/25 text-center">
                                            <p className="text-sm text-text-muted mb-2">
                                                {selectedTool ? `🛠 ${urbanTools.find(t => t.id === selectedTool)?.label} selected — Click on 3D City View to place` : 'Select a tool above, then use the 3D City View to place elements'}
                                            </p>
                                            <a href="/city/demo" className="text-xs text-neon-blue hover:underline">Open 3D City View →</a>
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        {[
                                            { label: 'City Health Score', value: '87/100', icon: Activity, change: '+4' },
                                            { label: 'Livability Index', value: '8.2/10', icon: Users, change: '+0.3' },
                                            { label: 'Infrastructure', value: '74%', icon: Building2, change: '+12%' },
                                            { label: 'Green Coverage', value: '28%', icon: Globe, change: '+5%' },
                                        ].map(m => (
                                            <div key={m.label} className="glass-panel rounded-xl p-4 border border-city-border">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <m.icon className="w-3.5 h-3.5 text-neon-purple" />
                                                    <span className="text-xs text-text-muted">{m.label}</span>
                                                </div>
                                                <div className="text-xl font-display font-bold text-neon-purple">{m.value}</div>
                                                <div className="text-xs text-neon-green mt-0.5">↑ {m.change} projected</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </main>
            </div>
        </>
    )
}
