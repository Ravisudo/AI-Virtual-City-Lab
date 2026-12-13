import { useEffect, useState, useRef } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { motion, useInView } from 'framer-motion'
import dynamic from 'next/dynamic'
import Navbar from '../components/Navbar'
import {
    Globe, Zap, Car, AlertTriangle, Building2, Brain,
    ChevronRight, ArrowRight, Play, Users, BarChart3,
    Sun, Layers, Shield, TrendingUp, Activity, Map
} from 'lucide-react'

const CityHeroCanvas = dynamic(() => import('../components/CityHeroCanvas'), { ssr: false })

const features = [
    {
        id: 'generator',
        icon: Globe,
        title: 'AI City Generator',
        description: 'Generate entire cities procedurally using AI — roads, districts, utilities, and transport networks instantly.',
        color: 'blue',
        stat: '1M+ agents',
        href: '/dashboard'
    },
    {
        id: 'transport',
        icon: Car,
        title: 'Transportation Sim',
        description: 'Simulate cars, buses, metro, bicycles with AI traffic optimization and real-time congestion heatmaps.',
        color: 'green',
        stat: 'RL optimized',
        href: '/simulation?tab=transport'
    },
    {
        id: 'energy',
        icon: Sun,
        title: 'Energy Grid Sim',
        description: 'Model solar, wind, nuclear and coal power systems. Track consumption and predict failures.',
        color: 'orange',
        stat: '6 energy types',
        href: '/simulation?tab=energy'
    },
    {
        id: 'disaster',
        icon: AlertTriangle,
        title: 'Disaster Response',
        description: 'Simulate earthquakes, floods, fires, cyclones & pandemics. Generate evacuation routes & recovery plans.',
        color: 'pink',
        stat: '5 disasters',
        href: '/simulation?tab=disaster'
    },
    {
        id: 'sandbox',
        icon: Building2,
        title: 'Urban Planning Sandbox',
        description: 'Add roads, parks, hospitals, schools, metro lines and power plants. Simulation updates in real time.',
        color: 'purple',
        stat: 'Real-time',
        href: '/simulation?tab=urban'
    },
    {
        id: 'policy',
        icon: Brain,
        title: 'AI Policy Advisor',
        description: 'ML-powered policy recommendations to reduce traffic, pollution, optimize energy and improve resilience.',
        color: 'blue',
        stat: 'ML predictions',
        href: '/policy'
    },
]

const colorMap = {
    blue: {
        border: 'border-neon-blue/25', bg: 'bg-neon-blue/8', icon: 'text-neon-blue',
        iconBg: 'bg-neon-blue/15 border-neon-blue/30', badge: 'text-neon-blue bg-neon-blue/10 border-neon-blue/25'
    },
    green: {
        border: 'border-neon-green/25', bg: 'bg-neon-green/8', icon: 'text-neon-green',
        iconBg: 'bg-neon-green/15 border-neon-green/30', badge: 'text-neon-green bg-neon-green/10 border-neon-green/25'
    },
    orange: {
        border: 'border-neon-orange/25', bg: 'bg-neon-orange/8', icon: 'text-neon-orange',
        iconBg: 'bg-neon-orange/15 border-neon-orange/30', badge: 'text-neon-orange bg-neon-orange/10 border-neon-orange/25'
    },
    pink: {
        border: 'border-neon-pink/25', bg: 'bg-neon-pink/8', icon: 'text-neon-pink',
        iconBg: 'bg-neon-pink/15 border-neon-pink/30', badge: 'text-neon-pink bg-neon-pink/10 border-neon-pink/25'
    },
    purple: {
        border: 'border-neon-purple/25', bg: 'bg-neon-purple/8', icon: 'text-neon-purple',
        iconBg: 'bg-neon-purple/15 border-neon-purple/30', badge: 'text-neon-purple bg-neon-purple/10 border-neon-purple/25'
    },
}

const stats = [
    { label: 'Cities Generated', value: '10,450+', icon: Globe },
    { label: 'Active Simulations', value: '2,341', icon: Activity },
    { label: 'Urban Planners', value: '1,200+', icon: Users },
    { label: 'Data Points/sec', value: '4.8M', icon: BarChart3 },
]

const useCases = [
    { role: 'Government Planners', desc: 'Test infrastructure investments before committing billions', icon: Building2 },
    { role: 'Urban Researchers', desc: 'Model and study complex city dynamics at scale', icon: BarChart3 },
    { role: 'Transport Engineers', desc: 'Optimize traffic networks with AI reinforcement learning', icon: Car },
    { role: 'Emergency Services', desc: 'Plan disaster response and evaluate evacuation routes', icon: Shield },
]

const FeatureCard = ({ feature, index }) => {
    const ref = useRef(null)
    const inView = useInView(ref, { once: true, margin: '-60px' })
    const c = colorMap[feature.color]

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: index * 0.08 }}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className={`glass-panel rounded-2xl p-6 border ${c.border} relative overflow-hidden group cursor-pointer`}
        >
            <div className={`absolute inset-0 ${c.bg} opacity-0 group-hover:opacity-100 transition-all duration-400`} />
            <div className="absolute top-0 right-0 w-24 h-24 rounded-bl-full opacity-10"
                style={{ background: feature.color === 'blue' ? '#4cc9f0' : feature.color === 'green' ? '#00ff88' : feature.color === 'orange' ? '#ff6b00' : feature.color === 'pink' ? '#f72585' : '#7209b7' }} />

            <div className="relative">
                <div className="flex items-start justify-between mb-4">
                    <div className={`p-3 rounded-xl border ${c.iconBg}`}>
                        <feature.icon className={`w-6 h-6 ${c.icon}`} />
                    </div>
                    <span className={`text-xs font-mono px-2 py-1 rounded-full border ${c.badge}`}>
                        {feature.stat}
                    </span>
                </div>

                <h3 className="font-display font-bold text-lg text-text-primary mb-2 group-hover:text-white transition-colors">
                    {feature.title}
                </h3>
                <p className="text-sm text-text-secondary leading-relaxed mb-4">
                    {feature.description}
                </p>

                <Link
                    href={feature.href}
                    className={`flex items-center gap-2 text-sm font-medium ${c.icon} group-hover:gap-3 transition-all duration-200`}
                >
                    Explore <ChevronRight className="w-4 h-4" />
                </Link>
            </div>
        </motion.div>
    )
}

export default function LandingPage() {
    const [count, setCount] = useState({ agents: 0, cities: 0, sims: 0 })
    const statsRef = useRef(null)
    const statsInView = useInView(statsRef, { once: true })

    useEffect(() => {
        if (!statsInView) return
        const targets = { agents: 124432, cities: 10450, sims: 2341 }
        const duration = 2000
        const start = Date.now()
        const interval = setInterval(() => {
            const elapsed = Date.now() - start
            const progress = Math.min(elapsed / duration, 1)
            const ease = 1 - Math.pow(1 - progress, 3)
            setCount({
                agents: Math.floor(targets.agents * ease),
                cities: Math.floor(targets.cities * ease),
                sims: Math.floor(targets.sims * ease),
            })
            if (progress >= 1) clearInterval(interval)
        }, 16)
        return () => clearInterval(interval)
    }, [statsInView])

    return (
        <>
            <Head>
                <title>AI Virtual City Lab — Digital Twin Urban Simulation Platform</title>
                <meta name="description" content="Generate and simulate virtual cities using AI. Test transportation, energy, disaster response and urban planning scenarios at scale." />
            </Head>

            <Navbar />

            {/* HERO */}
            <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden grid-bg">
                {/* Animated city canvas */}
                <div className="absolute inset-0 z-0 opacity-60">
                    <CityHeroCanvas />
                </div>

                {/* Gradient overlays */}
                <div className="absolute inset-0 z-1 bg-gradient-to-b from-city-dark/30 via-transparent to-city-dark" />
                <div className="absolute inset-0 z-1 pointer-events-none"
                    style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 60%, rgba(114,9,183,0.3) 0%, transparent 70%)' }} />

                {/* Content */}
                <div className="relative z-10 text-center px-6 max-w-5xl mx-auto pt-20">
                    {/* Badge */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-neon-blue/30 bg-neon-blue/10 mb-8"
                    >
                        <div className="w-2 h-2 rounded-full bg-neon-green animate-pulse-slow" />
                        <span className="text-xs font-mono text-neon-blue tracking-widest uppercase">AI-Powered Digital Twin Platform</span>
                    </motion.div>

                    {/* Headline */}
                    <motion.h1
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.1 }}
                        className="font-display text-5xl md:text-7xl font-black mb-6 leading-none tracking-tight"
                    >
                        <span className="text-text-primary">AI</span>
                        <span className="neon-text"> Virtual </span>
                        <br />
                        <span className="text-text-primary">City </span>
                        <span className="neon-text-green">Lab</span>
                    </motion.h1>

                    {/* Subheadline */}
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.2 }}
                        className="text-lg md:text-xl text-text-secondary max-w-3xl mx-auto mb-10 leading-relaxed"
                    >
                        Generate and simulate entire virtual cities using AI. Test transportation networks,
                        energy systems, disaster responses, and urban policies at unprecedented scale —
                        before building a single road.
                    </motion.p>

                    {/* CTAs */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.3 }}
                        className="flex flex-wrap items-center justify-center gap-4"
                    >
                        <Link
                            href="/dashboard"
                            className="flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-sm uppercase tracking-wider text-city-darker transition-all duration-300 hover:scale-105 hover:shadow-neon-green"
                            style={{ background: 'linear-gradient(135deg, #00ff88, #4cc9f0)' }}
                        >
                            <Play className="w-4 h-4" />
                            Launch City Lab
                        </Link>
                        <Link
                            href="/simulation"
                            className="btn-neon flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-sm uppercase tracking-wider"
                        >
                            Run Simulation
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </motion.div>

                    {/* Live stats ticker */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.6, delay: 0.6 }}
                        className="flex flex-wrap items-center justify-center gap-8 mt-16"
                        ref={statsRef}
                    >
                        {[
                            { label: 'Active Agents', value: count.agents.toLocaleString() },
                            { label: 'Cities Generated', value: count.cities.toLocaleString() },
                            { label: 'Simulations Run', value: count.sims.toLocaleString() },
                        ].map((s) => (
                            <div key={s.label} className="text-center">
                                <div className="font-display text-3xl font-black neon-text">{s.value}</div>
                                <div className="text-xs text-text-muted mt-1 tracking-wide">{s.label}</div>
                            </div>
                        ))}
                    </motion.div>
                </div>

                {/* Scroll indicator */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.2 }}
                    className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-text-muted"
                >
                    <span className="text-xs tracking-widest uppercase">Scroll to explore</span>
                    <motion.div
                        animate={{ y: [0, 8, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                        className="w-6 h-9 rounded-full border border-city-border flex items-center justify-center"
                    >
                        <div className="w-1 h-2 rounded-full bg-neon-blue" />
                    </motion.div>
                </motion.div>
            </section>

            {/* FEATURES */}
            <section className="py-24 px-6 grid-bg relative">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-neon-blue/25 bg-neon-blue/8 mb-4"
                        >
                            <Layers className="w-3.5 h-3.5 text-neon-blue" />
                            <span className="text-xs font-mono text-neon-blue tracking-widest uppercase">Core Capabilities</span>
                        </motion.div>
                        <motion.h2
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.1 }}
                            className="font-display text-4xl md:text-5xl font-black text-text-primary mb-4"
                        >
                            Everything a City <span className="neon-text">Needs</span>
                        </motion.h2>
                        <motion.p
                            initial={{ opacity: 0 }}
                            whileInView={{ opacity: 1 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.2 }}
                            className="text-text-secondary max-w-2xl mx-auto"
                        >
                            Six integrated simulation modules powered by AI — from city generation to disaster response.
                        </motion.p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {features.map((f, i) => <FeatureCard key={f.id} feature={f} index={i} />)}
                    </div>
                </div>
            </section>

            {/* STATS BAND */}
            <section className="py-16 px-6 border-y border-city-border relative overflow-hidden"
                style={{ background: 'linear-gradient(90deg, rgba(76,201,240,0.03) 0%, rgba(247,37,133,0.05) 50%, rgba(76,201,240,0.03) 100%)' }}>
                <div className="max-w-6xl mx-auto">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        {stats.map((s, i) => (
                            <motion.div
                                key={s.label}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                                className="text-center"
                            >
                                <div className="flex justify-center mb-3">
                                    <div className="p-3 rounded-xl bg-neon-blue/10 border border-neon-blue/20">
                                        <s.icon className="w-5 h-5 text-neon-blue" />
                                    </div>
                                </div>
                                <div className="font-display text-3xl font-black neon-text mb-1">{s.value}</div>
                                <div className="text-sm text-text-muted">{s.label}</div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* USE CASES */}
            <section className="py-24 px-6">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-16">
                        <motion.h2
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="font-display text-4xl font-black text-text-primary mb-4"
                        >
                            Built for <span className="neon-text-green">Decision Makers</span>
                        </motion.h2>
                        <p className="text-text-secondary">Who uses the AI Virtual City Lab?</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {useCases.map((u, i) => (
                            <motion.div
                                key={u.role}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                                className="glass-panel rounded-2xl p-6 border border-city-border text-center group hover:border-neon-blue/40 transition-all duration-300"
                            >
                                <div className="w-12 h-12 rounded-2xl bg-neon-blue/10 border border-neon-blue/20 flex items-center justify-center mx-auto mb-4 group-hover:bg-neon-blue/20 transition-colors">
                                    <u.icon className="w-6 h-6 text-neon-blue" />
                                </div>
                                <h3 className="font-bold text-text-primary mb-2">{u.role}</h3>
                                <p className="text-sm text-text-secondary leading-relaxed">{u.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA SECTION */}
            <section className="py-24 px-6 relative overflow-hidden">
                <div className="absolute inset-0 pointer-events-none"
                    style={{ background: 'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(247,37,133,0.15) 0%, transparent 70%)' }} />
                <div className="relative max-w-4xl mx-auto text-center">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        className="animated-border inline-block rounded-3xl mb-1"
                    >
                        <div className="glass-panel rounded-3xl px-12 py-14">
                            <h2 className="font-display text-4xl md:text-5xl font-black text-text-primary mb-6">
                                Start Simulating <br />
                                <span className="neon-text">Your City</span>
                            </h2>
                            <p className="text-text-secondary mb-10 max-w-xl mx-auto">
                                Join 1,200+ urban planners, researchers, and government bodies
                                already using AI Virtual City Lab to design smarter cities.
                            </p>
                            <div className="flex flex-wrap gap-4 justify-center">
                                <Link
                                    href="/dashboard"
                                    className="flex items-center gap-2 px-10 py-4 rounded-xl font-bold text-city-darker hover:scale-105 transition-transform duration-200"
                                    style={{ background: 'linear-gradient(135deg, #00ff88, #4cc9f0)' }}
                                >
                                    <Play className="w-5 h-5" />
                                    Get Started Free
                                </Link>
                                <Link
                                    href="/analytics"
                                    className="btn-neon flex items-center gap-2 px-10 py-4 rounded-xl font-bold"
                                >
                                    View Analytics
                                    <TrendingUp className="w-4 h-4" />
                                </Link>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* FOOTER */}
            <footer className="border-t border-city-border py-10 px-6">
                <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <Globe className="w-5 h-5 text-neon-blue" />
                        <span className="font-display font-bold text-neon-blue tracking-widest text-sm uppercase">AI Virtual City Lab</span>
                    </div>
                    <p className="text-text-muted text-sm">© 2026 AI Virtual City Lab. Built for the future of cities.</p>
                    <div className="flex items-center gap-6 text-sm text-text-muted">
                        <Link href="/dashboard" className="hover:text-neon-blue transition-colors">Dashboard</Link>
                        <Link href="/simulation" className="hover:text-neon-blue transition-colors">Simulations</Link>
                        <Link href="/policy" className="hover:text-neon-blue transition-colors">AI Policy</Link>
                    </div>
                </div>
            </footer>
        </>
    )
}
