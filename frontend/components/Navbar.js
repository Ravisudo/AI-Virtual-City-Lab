import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Globe, BarChart3, Zap, AlertTriangle, Map, Brain,
    User, Menu, X, Bell, Settings, ChevronDown, Activity
} from 'lucide-react'

const navItems = [
    { href: '/', label: 'Home', icon: Globe },
    { href: '/dashboard', label: 'Dashboard', icon: Activity },
    { href: '/city/demo', label: '3D City View', icon: Map },
    { href: '/simulation', label: 'Simulation', icon: Zap },
    { href: '/analytics', label: 'Analytics', icon: BarChart3 },
    { href: '/policy', label: 'AI Policy', icon: Brain },
    { href: '/account', label: 'Account', icon: User },
]

export default function Navbar() {
    const router = useRouter()
    const [scrolled, setScrolled] = useState(false)
    const [mobileOpen, setMobileOpen] = useState(false)
    const [notifOpen, setNotifOpen] = useState(false)

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20)
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    const notifications = [
        { id: 1, msg: 'Simulation "Metro City" completed', time: '2m ago', type: 'success' },
        { id: 2, msg: 'Traffic congestion detected in District 4', time: '5m ago', type: 'warning' },
        { id: 3, msg: 'Earthquake simulation ready', time: '12m ago', type: 'info' },
        { id: 4, msg: 'AI Policy update: Carbon reduction plan', time: '1h ago', type: 'ai' },
    ]

    return (
        <>
            <motion.nav
                initial={{ y: -80 }}
                animate={{ y: 0 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'glass-panel' : 'bg-transparent'
                    }`}
                style={{ borderBottom: scrolled ? '1px solid rgba(0,212,255,0.15)' : 'none' }}
            >
                <div className="max-w-screen-2xl mx-auto px-6">
                    <div className="flex items-center justify-between h-16">
                        {/* Logo */}
                        <Link href="/" className="flex items-center gap-3 group">
                            <div className="relative">
                                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-neon-blue/30 to-neon-pink/20 border border-neon-blue/40 flex items-center justify-center group-hover:border-neon-blue transition-all duration-300">
                                    <Globe className="w-5 h-5 text-neon-blue" />
                                </div>
                                <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-neon-pink animate-pulse-slow" />
                            </div>
                            <div className="hidden sm:block">
                                <span className="font-display text-sm font-bold text-neon-blue tracking-widest uppercase">AI City</span>
                                <span className="block font-display text-xs text-text-secondary tracking-widest uppercase -mt-0.5">Virtual Lab</span>
                            </div>
                        </Link>

                        {/* Desktop Nav */}
                        <div className="hidden lg:flex items-center gap-1">
                            {navItems.map(({ href, label, icon: Icon }) => {
                                const active = router.pathname === href || (href !== '/' && router.pathname.startsWith(href.split('/')[1] ? `/${href.split('/')[1]}` : href))
                                return (
                                    <Link
                                        key={href}
                                        href={href}
                                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${active
                                            ? 'bg-neon-blue/10 text-neon-blue border border-neon-blue/30'
                                            : 'text-text-secondary hover:text-text-primary hover:bg-white/5'
                                            }`}
                                    >
                                        <Icon className="w-3.5 h-3.5" />
                                        {label}
                                    </Link>
                                )
                            })}
                        </div>

                        {/* Right actions */}
                        <div className="flex items-center gap-2">
                            {/* Notifications */}
                            <div className="relative">
                                <button
                                    onClick={() => setNotifOpen(!notifOpen)}
                                    className="relative p-2 rounded-lg text-text-secondary hover:text-neon-pink hover:bg-neon-pink/10 transition-all"
                                >
                                    <Bell className="w-4 h-4" />
                                    <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-neon-pink" />
                                </button>
                                <AnimatePresence>
                                    {notifOpen && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -10, scale: 0.95 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: -10, scale: 0.95 }}
                                            className="absolute right-0 top-10 w-72 glass-panel rounded-xl overflow-hidden z-50"
                                        >
                                            <div className="px-4 py-3 border-b border-city-border">
                                                <span className="text-xs font-display font-bold text-neon-blue tracking-widest uppercase">Notifications</span>
                                            </div>
                                            {notifications.map((n) => (
                                                <div key={n.id} className="px-4 py-3 border-b border-city-border/50 hover:bg-white/5 cursor-pointer transition-colors">
                                                    <div className="flex items-start gap-2">
                                                        <div className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${n.type === 'success' ? 'bg-neon-green' :
                                                            n.type === 'warning' ? 'bg-neon-orange' :
                                                                n.type === 'ai' ? 'bg-neon-pink' : 'bg-neon-blue'
                                                            }`} />
                                                        <div>
                                                            <p className="text-xs text-text-primary">{n.msg}</p>
                                                            <p className="text-xs text-text-muted mt-0.5">{n.time}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            <Link href="/account" className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-city-border hover:border-neon-pink/50 transition-all text-sm">
                                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-neon-blue to-neon-pink flex items-center justify-center">
                                    <span className="text-xs font-bold text-white">U</span>
                                </div>
                                <span className="hidden sm:block text-text-secondary text-xs">User</span>
                                <ChevronDown className="w-3 h-3 text-text-muted" />
                            </Link>

                            {/* Mobile menu button */}
                            <button
                                className="lg:hidden p-2 rounded-lg text-text-secondary hover:text-neon-blue"
                                onClick={() => setMobileOpen(!mobileOpen)}
                            >
                                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Menu */}
                <AnimatePresence>
                    {mobileOpen && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="lg:hidden glass-panel border-t border-city-border overflow-hidden"
                        >
                            <div className="px-4 py-4 space-y-1">
                                {navItems.map(({ href, label, icon: Icon }) => (
                                    <Link
                                        key={href}
                                        href={href}
                                        onClick={() => setMobileOpen(false)}
                                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-text-secondary hover:text-neon-blue hover:bg-neon-blue/10 transition-all"
                                    >
                                        <Icon className="w-4 h-4" />
                                        {label}
                                    </Link>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.nav>

            {/* Overlay for notifications */}
            {notifOpen && (
                <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
            )}
        </>
    )
}
