import Link from 'next/link'
import { useRouter } from 'next/router'
import { motion } from 'framer-motion'
import {
    LayoutDashboard, Map, Zap, BarChart3, Brain, User,
    Globe, Car, Sun, AlertTriangle, Building2, Settings,
    ChevronRight, Activity, Database
} from 'lucide-react'

const sections = [
    {
        label: 'Main',
        items: [
            { href: '/', label: 'Home', icon: Globe },
            { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { href: '/city/demo', label: '3D City View', icon: Map },
        ]
    },
    {
        label: 'Simulations',
        items: [
            { href: '/simulation', label: 'Control Panel', icon: Zap },
            { href: '/simulation?tab=transport', label: 'Transport', icon: Car },
            { href: '/simulation?tab=energy', label: 'Energy Grid', icon: Sun },
            { href: '/simulation?tab=disaster', label: 'Disasters', icon: AlertTriangle },
            { href: '/simulation?tab=urban', label: 'Urban Planning', icon: Building2 },
        ]
    },
    {
        label: 'Intelligence',
        items: [
            { href: '/analytics', label: 'Analytics', icon: BarChart3 },
            { href: '/policy', label: 'AI Policy', icon: Brain },
        ]
    },
    {
        label: 'System',
        items: [
            { href: '/account', label: 'Account', icon: User },
            { href: '/account?tab=settings', label: 'Settings', icon: Settings },
        ]
    }
]

export default function Sidebar({ collapsed = false }) {
    const router = useRouter()

    const isActive = (href) => {
        const path = href.split('?')[0]
        return router.pathname === path || (path !== '/' && router.pathname.startsWith(path))
    }

    return (
        <motion.aside
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col h-full glass-panel overflow-hidden"
            style={{
                width: collapsed ? '60px' : '220px',
                minWidth: collapsed ? '60px' : '220px',
                transition: 'width 0.3s ease, min-width 0.3s ease',
                borderRight: '1px solid rgba(0,212,255,0.12)'
            }}
        >
            {/* Live status indicator */}
            <div className={`flex items-center gap-2 px-4 py-3 border-b border-city-border/50 ${collapsed ? 'justify-center' : ''}`}>
                <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-neon-pink animate-pulse-slow" />
                    {!collapsed && <span className="text-xs text-neon-pink font-mono font-medium">SYSTEM ONLINE</span>}
                </div>
                {!collapsed && (
                    <div className="ml-auto flex items-center gap-1 text-text-muted">
                        <Activity className="w-3 h-3" />
                        <span className="text-xs font-mono">99.9%</span>
                    </div>
                )}
            </div>

            {/* Nav sections */}
            <nav className="flex-1 overflow-y-auto py-4 space-y-1 custom-scroll">
                {sections.map((section) => (
                    <div key={section.label} className="mb-4">
                        {!collapsed && (
                            <div className="px-4 mb-2">
                                <span className="text-xs font-bold text-text-muted tracking-widest uppercase">{section.label}</span>
                            </div>
                        )}
                        {section.items.map(({ href, label, icon: Icon }) => {
                            const active = isActive(href)
                            return (
                                <Link
                                    key={href}
                                    href={href}
                                    className={`relative flex items-center gap-3 mx-2 px-3 py-2 rounded-lg text-sm transition-all duration-200 group ${active
                                        ? 'bg-neon-pink/10 text-neon-pink border border-neon-pink/25'
                                        : 'text-text-secondary hover:text-text-primary hover:bg-white/5'
                                        } ${collapsed ? 'justify-center' : ''}`}
                                >
                                    {active && (
                                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 bg-neon-pink rounded-r-full" />
                                    )}
                                    <Icon className={`w-4 h-4 flex-shrink-0 ${active ? 'text-neon-pink' : ''}`} />
                                    {!collapsed && (
                                        <span className="flex-1 font-medium truncate">{label}</span>
                                    )}
                                    {!collapsed && active && (
                                        <ChevronRight className="w-3 h-3 text-neon-pink/60" />
                                    )}
                                </Link>
                            )
                        })}
                    </div>
                ))}
            </nav>

            {/* Bottom info */}
            {!collapsed && (
                <div className="p-4 border-t border-city-border/50">
                    <div className="glass-panel rounded-lg p-3 text-xs space-y-1">
                        <div className="flex justify-between items-center">
                            <span className="text-text-muted flex items-center gap-1"><Database className="w-3 h-3" /> Sim Engine</span>
                            <span className="text-neon-green font-mono">Active</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-text-muted">Cities Loaded</span>
                            <span className="text-neon-blue font-mono">3</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-text-muted">Agents</span>
                            <span className="text-neon-blue font-mono">124K</span>
                        </div>
                    </div>

                    <div className="mt-6 text-center">
                        <p className="text-[10px] text-text-muted uppercase tracking-widest font-mono">
                            AI City Planner v1.0
                        </p>
                        <p className="text-[10px] text-text-muted/60 mt-1 pb-4">
                            Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline hover:text-neon-blue">OSM contributors</a>
                        </p>
                    </div>
                </div>
            )}
        </motion.aside>
    )
}
