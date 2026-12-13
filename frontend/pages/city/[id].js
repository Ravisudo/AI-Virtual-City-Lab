import { useEffect, useRef, useState } from 'react'
import Head from 'next/head'
import { useRouter } from 'next/router'
import { motion, AnimatePresence } from 'framer-motion'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import {
    Globe, ZoomIn, ZoomOut, RotateCcw, Layers, Building2, Car,
    Sun, AlertTriangle, Info, Eye, EyeOff, Settings, Download,
    Users, Zap, Activity, Map
} from 'lucide-react'

const DISTRICTS = [
    { id: 'cbd', name: 'CBD Core', type: 'commercial', x: 45, y: 35, w: 12, h: 12, pop: 245000, color: '#00d4ff' },
    { id: 'res1', name: 'North Residential', type: 'residential', x: 30, y: 15, w: 18, h: 14, pop: 890000, color: '#00ff88' },
    { id: 'ind', name: 'Industrial Zone', type: 'industrial', x: 70, y: 55, w: 20, h: 15, pop: 45000, color: '#ff9500' },
    { id: 'med', name: 'Medical District', type: 'medical', x: 15, y: 45, w: 12, h: 12, pop: 32000, color: '#9d00ff' },
    { id: 'edu', name: 'University Quarter', type: 'education', x: 55, y: 15, w: 14, h: 12, pop: 65000, color: '#ff6b00' },
    { id: 'res2', name: 'East Residential', type: 'residential', x: 72, y: 25, w: 20, h: 20, pop: 680000, color: '#00ff88' },
    { id: 'park', name: 'Green Park Zone', type: 'park', x: 35, y: 60, w: 16, h: 14, pop: 5000, color: '#22dd66' },
    { id: 'port', name: 'Harbor District', type: 'port', x: 5, y: 65, w: 15, h: 25, pop: 28000, color: '#0099cc' },
]

const overlayOptions = [
    { id: 'none', label: 'Standard', color: null },
    { id: 'traffic', label: 'Traffic Density', color: '#ff2244' },
    { id: 'energy', label: 'Energy Grid', color: '#ff9500' },
    { id: 'population', label: 'Population', color: '#9d00ff' },
    { id: 'risk', label: 'Risk Zones', color: '#ff6b00' },
]

export default function CityView() {
    const router = useRouter()
    const { id } = router.query
    const svgRef = useRef(null)
    const [zoom, setZoom] = useState(1)
    const [pan, setPan] = useState({ x: 0, y: 0 })
    const [dragging, setDragging] = useState(false)
    const [lastPos, setLastPos] = useState({ x: 0, y: 0 })
    const [selectedDistrict, setSelectedDistrict] = useState(null)
    const [overlay, setOverlay] = useState('none')
    const [showLabels, setShowLabels] = useState(true)
    const [layers, setLayers] = useState({ roads: true, buildings: true, transport: true, utilities: true })
    const [time, setTime] = useState(0)

    useEffect(() => {
        const interval = setInterval(() => setTime(t => t + 1), 50)
        return () => clearInterval(interval)
    }, [])

    const handleMouseDown = (e) => {
        setDragging(true)
        setLastPos({ x: e.clientX, y: e.clientY })
    }
    const handleMouseMove = (e) => {
        if (!dragging) return
        const dx = e.clientX - lastPos.x
        const dy = e.clientY - lastPos.y
        setPan(p => ({ x: p.x + dx, y: p.y + dy }))
        setLastPos({ x: e.clientX, y: e.clientY })
    }
    const handleMouseUp = () => setDragging(false)

    const handleZoom = (dir) => setZoom(z => Math.max(0.4, Math.min(3, z + dir * 0.2)))
    const resetView = () => { setZoom(1); setPan({ x: 0, y: 0 }) }

    const getOverlayColor = (district) => {
        if (overlay === 'none') return district.color + '25'
        if (overlay === 'traffic') {
            const density = Math.sin(time * 0.02 + district.x * 0.1) * 0.5 + 0.5
            return `rgba(255,${50 - density * 50},${50 - density * 50},${0.2 + density * 0.4})`
        }
        if (overlay === 'population') return `rgba(157,0,255,${district.pop / 1000000 * 0.6 + 0.1})`
        if (overlay === 'energy') return `rgba(255,149,0,${Math.sin(time * 0.03 + district.y * 0.1) * 0.2 + 0.2})`
        if (overlay === 'risk') return `rgba(255,107,0,${Math.cos(time * 0.015 + district.x * 0.08) * 0.2 + 0.15})`
        return district.color + '25'
    }

    return (
        <>
            <Head><title>3D City View — AI Virtual City Lab</title></Head>
            <Navbar />

            <div className="flex h-screen pt-16 bg-city-dark">
                <div className="hidden lg:flex">
                    <Sidebar />
                </div>

                <main className="flex-1 flex flex-col overflow-hidden">
                    {/* Toolbar */}
                    <div className="glass-panel border-b border-city-border px-4 py-2 flex items-center justify-between gap-4 flex-wrap">
                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1.5">
                                <div className="w-2 h-2 rounded-full bg-neon-green animate-pulse-slow" />
                                <span className="text-xs font-mono text-neon-green">NeoMetro Alpha</span>
                            </div>
                            <span className="text-city-border">|</span>
                            <span className="text-xs text-text-muted font-mono">Pop: 4.2M · 12 Districts</span>
                        </div>

                        <div className="flex items-center gap-2">
                            {/* Overlay selector */}
                            <div className="flex items-center gap-1">
                                {overlayOptions.map(o => (
                                    <button
                                        key={o.id}
                                        onClick={() => setOverlay(o.id)}
                                        className={`px-2 py-1 rounded text-xs transition-all ${overlay === o.id ? 'bg-neon-blue/20 text-neon-blue border border-neon-blue/40' : 'text-text-muted hover:text-text-primary'}`}
                                    >
                                        {o.label}
                                    </button>
                                ))}
                            </div>

                            {/* Controls */}
                            <div className="flex items-center gap-1 ml-2">
                                <button onClick={() => handleZoom(1)} className="p-1.5 rounded hover:bg-white/10 text-text-secondary hover:text-neon-blue transition-colors">
                                    <ZoomIn className="w-4 h-4" />
                                </button>
                                <button onClick={() => handleZoom(-1)} className="p-1.5 rounded hover:bg-white/10 text-text-secondary hover:text-neon-blue transition-colors">
                                    <ZoomOut className="w-4 h-4" />
                                </button>
                                <button onClick={resetView} className="p-1.5 rounded hover:bg-white/10 text-text-secondary hover:text-neon-blue transition-colors">
                                    <RotateCcw className="w-4 h-4" />
                                </button>
                                <button onClick={() => setShowLabels(l => !l)} className="p-1.5 rounded hover:bg-white/10 text-text-secondary hover:text-neon-blue transition-colors">
                                    {showLabels ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Main view */}
                    <div className="flex flex-1 overflow-hidden">
                        {/* City Map Canvas */}
                        <div
                            className="flex-1 relative overflow-hidden cursor-grab active:cursor-grabbing grid-bg"
                            onMouseDown={handleMouseDown}
                            onMouseMove={handleMouseMove}
                            onMouseUp={handleMouseUp}
                            onMouseLeave={handleMouseUp}
                        >
                            <svg
                                ref={svgRef}
                                width="100%"
                                height="100%"
                                viewBox="0 0 100 100"
                                preserveAspectRatio="xMidYMid meet"
                                style={{
                                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                                    transformOrigin: 'center',
                                    transition: dragging ? 'none' : 'transform 0.1s ease',
                                    userSelect: 'none'
                                }}
                            >
                                {/* Ocean / background */}
                                <rect width="100" height="100" fill="rgba(0,20,40,0.6)" />

                                {/* Grid */}
                                <defs>
                                    <pattern id="cityGrid" x="0" y="0" width="5" height="5" patternUnits="userSpaceOnUse">
                                        <path d="M 5 0 L 0 0 0 5" fill="none" stroke="rgba(0,212,255,0.06)" strokeWidth="0.15" />
                                    </pattern>
                                </defs>
                                <rect width="100" height="100" fill="url(#cityGrid)" />

                                {/* Districts */}
                                {DISTRICTS.map((d) => (
                                    <g key={d.id} onClick={() => setSelectedDistrict(selectedDistrict?.id === d.id ? null : d)} className="cursor-pointer">
                                        {/* District fill */}
                                        <rect
                                            x={d.x} y={d.y} width={d.w} height={d.h}
                                            fill={getOverlayColor(d)}
                                            stroke={selectedDistrict?.id === d.id ? '#00d4ff' : d.color + '60'}
                                            strokeWidth={selectedDistrict?.id === d.id ? 0.4 : 0.2}
                                            rx="0.5"
                                        />

                                        {/* Building blocks inside district */}
                                        {Array.from({ length: Math.floor(d.w * d.h / 8) }, (_, i) => {
                                            const bx = d.x + (i % Math.floor(d.w / 2)) * 2.2 + 0.5
                                            const by = d.y + Math.floor(i / Math.floor(d.w / 2)) * 2.2 + 0.5
                                            const bh = Math.sin(i * 0.7 + d.x) * 0.5 + 1.2
                                            return bx < d.x + d.w - 1 && by < d.y + d.h - 1 ? (
                                                <rect
                                                    key={i}
                                                    x={bx} y={by - bh * 0.3}
                                                    width={1.2} height={1.5 + bh * 0.3}
                                                    fill={d.color + '40'}
                                                    stroke={d.color + '80'}
                                                    strokeWidth="0.05"
                                                />
                                            ) : null
                                        })}

                                        {/* Label */}
                                        {showLabels && (
                                            <text
                                                x={d.x + d.w / 2} y={d.y + d.h / 2}
                                                textAnchor="middle"
                                                fontSize="1.6"
                                                fill={d.color}
                                                opacity="0.9"
                                                fontFamily="Inter, sans-serif"
                                                fontWeight="600"
                                                pointerEvents="none"
                                            >
                                                {d.name}
                                            </text>
                                        )}
                                    </g>
                                ))}

                                {/* Roads - horizontal */}
                                {[28, 50, 67, 82].map(y => (
                                    <line key={y} x1="0" y1={y} x2="100" y2={y}
                                        stroke="rgba(0,212,255,0.3)" strokeWidth="0.4" />
                                ))}
                                {/* Roads - vertical */}
                                {[28, 45, 60, 75].map(x => (
                                    <line key={x} x1={x} y1="0" x2={x} y2="100"
                                        stroke="rgba(0,212,255,0.3)" strokeWidth="0.4" />
                                ))}

                                {/* Metro lines */}
                                {layers.transport && (
                                    <>
                                        <path d="M 10 50 Q 40 45 55 45 Q 70 45 85 50"
                                            fill="none" stroke="#ff2244" strokeWidth="0.5" strokeDasharray="1 0.5" opacity="0.8" />
                                        <path d="M 30 10 L 30 90"
                                            fill="none" stroke="#00ff88" strokeWidth="0.5" strokeDasharray="1 0.5" opacity="0.8" />
                                    </>
                                )}

                                {/* Animated vehicles */}
                                {Array.from({ length: 15 }, (_, i) => {
                                    const roads = [28, 50, 67, 82]
                                    const road = roads[i % roads.length]
                                    const x = ((time * (0.3 + i * 0.05) + i * 20) % 110) - 5
                                    return (
                                        <circle key={i} cx={x} cy={road}
                                            r="0.6" fill={i % 3 === 0 ? '#00ff88' : '#00d4ff'} opacity="0.9" />
                                    )
                                })}

                                {/* Power nodes */}
                                {layers.utilities && [
                                    { x: 20, y: 30 }, { x: 60, y: 60 }, { x: 80, y: 20 }
                                ].map((p, i) => (
                                    <g key={i}>
                                        <circle cx={p.x} cy={p.y} r="2" fill="none"
                                            stroke={`rgba(255,149,0,${0.4 + 0.4 * Math.sin(time * 0.04 + i)})`}
                                            strokeWidth="0.3" />
                                        <circle cx={p.x} cy={p.y} r="0.8" fill="#ff9500" opacity="0.8" />
                                    </g>
                                ))}

                                {/* Compass */}
                                <text x="96" y="5" fontSize="2" fill="rgba(0,212,255,0.6)" textAnchor="middle" fontFamily="monospace">N</text>
                                <line x1="96" y1="6" x2="96" y2="10" stroke="rgba(0,212,255,0.4)" strokeWidth="0.3" />
                            </svg>

                            {/* HUD Overlays */}
                            <div className="absolute top-3 left-3 flex flex-col gap-2 pointer-events-none">
                                <div className="glass-panel rounded-lg px-3 py-1.5 text-xs font-mono text-neon-green border border-neon-green/25">
                                    ZOOM: {(zoom * 100).toFixed(0)}%
                                </div>
                                <div className="glass-panel rounded-lg px-3 py-1.5 text-xs font-mono text-neon-blue border border-neon-blue/25">
                                    LAT: 28.6139° N · LNG: 77.2090° E
                                </div>
                            </div>

                            {/* OSM Legal Attribution */}
                            <div className="absolute bottom-3 right-3 glass-panel rounded-lg px-3 py-1 text-[10px] text-text-muted hover:text-text-primary transition-colors border border-city-border/50">
                                Map data &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline hover:text-neon-blue">OpenStreetMap contributors</a>
                            </div>

                            {/* Legend */}
                            <div className="absolute bottom-3 left-3 glass-panel rounded-xl p-3 border border-city-border/50">
                                <p className="text-xs font-mono text-text-muted mb-2 uppercase tracking-wider">Districts</p>
                                <div className="space-y-1">
                                    {[
                                        { color: '#00ff88', label: 'Residential' },
                                        { color: '#00d4ff', label: 'Commercial' },
                                        { color: '#ff9500', label: 'Industrial' },
                                        { color: '#9d00ff', label: 'Civic' },
                                        { color: '#22dd66', label: 'Parks' },
                                    ].map(l => (
                                        <div key={l.label} className="flex items-center gap-2 text-xs text-text-muted">
                                            <div className="w-3 h-2 rounded" style={{ background: l.color + '60', border: `1px solid ${l.color}` }} />
                                            {l.label}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Info Panel */}
                        <AnimatePresence>
                            {selectedDistrict && (
                                <motion.div
                                    initial={{ width: 0, opacity: 0 }}
                                    animate={{ width: 260, opacity: 1 }}
                                    exit={{ width: 0, opacity: 0 }}
                                    className="glass-panel border-l border-city-border overflow-hidden flex-shrink-0"
                                >
                                    <div className="p-5 w-64">
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className="font-bold text-text-primary">{selectedDistrict.name}</h3>
                                            <button onClick={() => setSelectedDistrict(null)} className="text-text-muted hover:text-text-primary">✕</button>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="p-3 rounded-xl bg-city-panel border border-city-border">
                                                <div className="text-xs text-text-muted mb-1">Type</div>
                                                <div className="text-sm font-medium capitalize" style={{ color: selectedDistrict.color }}>
                                                    {selectedDistrict.type}
                                                </div>
                                            </div>

                                            {[
                                                { label: 'Population', value: selectedDistrict.pop.toLocaleString(), icon: Users },
                                                { label: 'Area', value: `${selectedDistrict.w * selectedDistrict.h * 2.5} km²`, icon: Map },
                                                { label: 'Energy Use', value: `${(selectedDistrict.pop / 50000).toFixed(1)} GW`, icon: Zap },
                                                { label: 'Traffic Level', value: 'Moderate', icon: Car },
                                            ].map(stat => (
                                                <div key={stat.label} className="flex items-center gap-3">
                                                    <div className="p-2 rounded-lg bg-neon-blue/10 border border-neon-blue/20">
                                                        <stat.icon className="w-3.5 h-3.5 text-neon-blue" />
                                                    </div>
                                                    <div>
                                                        <div className="text-xs text-text-muted">{stat.label}</div>
                                                        <div className="text-sm font-mono text-text-primary">{stat.value}</div>
                                                    </div>
                                                </div>
                                            ))}

                                            <div>
                                                <div className="text-xs text-text-muted mb-2">Health Score</div>
                                                <div className="progress-bar">
                                                    <div className="progress-fill" style={{ width: '87%' }} />
                                                </div>
                                                <div className="text-xs text-neon-blue font-mono mt-1">87 / 100</div>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </main>
            </div>
        </>
    )
}
