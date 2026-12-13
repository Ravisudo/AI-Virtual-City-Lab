import { useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { motion } from 'framer-motion'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import {
    User, Settings, Shield, Bell, Database, Globe, LogOut,
    Edit2, Camera, CheckCircle, Award, Activity, Clock, BarChart3
} from 'lucide-react'
import toast from 'react-hot-toast'

const tabs = ['Profile', 'Settings', 'Security', 'Activity']

const activityLog = [
    { action: 'Ran earthquake simulation on NeoMetro Alpha', time: '5 minutes ago', type: 'simulation' },
    { action: 'Adopted "Congestion Pricing" policy', time: '14 minutes ago', type: 'policy' },
    { action: 'Created new district: Medical Hub West', time: '1 hour ago', type: 'urban' },
    { action: 'Exported analytics report (PDF)', time: '2 hours ago', type: 'report' },
    { action: 'Generated GreenCity Beta', time: '3 hours ago', type: 'city' },
    { action: 'Energy grid simulation completed', time: '5 hours ago', type: 'simulation' },
]

const typeColor = {
    simulation: 'text-neon-blue', policy: 'text-neon-purple',
    urban: 'text-neon-green', report: 'text-neon-orange', city: 'text-neon-green'
}

export default function AccountPage() {
    const [activeTab, setActiveTab] = useState('Profile')
    const [editMode, setEditMode] = useState(false)
    const [profile, setProfile] = useState({ name: 'Alex Chen', role: 'Urban Researcher', org: 'CityLab Institute', email: 'alex.chen@citylab.io', plan: 'Researcher Pro' })
    const [notifications, setNotifications] = useState({ simComplete: true, policyUpdate: true, weeklyReport: false, alerts: true })

    return (
        <>
            <Head><title>Account — AI Virtual City Lab</title></Head>
            <Navbar />
            <div className="flex h-screen pt-16 bg-city-dark">
                <div className="hidden lg:flex"><Sidebar /></div>
                <main className="flex-1 overflow-y-auto p-6 space-y-6">

                    {/* Header */}
                    <div className="flex items-center gap-4 flex-wrap">
                        {/* Avatar */}
                        <div className="relative">
                            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-neon-blue to-neon-purple flex items-center justify-center text-3xl font-display font-black text-white shadow-neon-blue">
                                A
                            </div>
                            <button className="absolute -bottom-2 -right-2 w-7 h-7 rounded-full bg-city-panel border border-neon-blue/40 flex items-center justify-center hover:bg-neon-blue/20 transition-colors">
                                <Camera className="w-3.5 h-3.5 text-neon-blue" />
                            </button>
                        </div>
                        <div>
                            <h1 className="font-display text-2xl font-bold text-text-primary">{profile.name}</h1>
                            <div className="flex items-center gap-3 mt-1">
                                <span className="text-text-muted text-sm">{profile.role}</span>
                                <span className="text-city-border">·</span>
                                <span className="text-xs px-2 py-0.5 rounded-full bg-neon-purple/15 text-neon-purple border border-neon-purple/30 font-medium">{profile.plan}</span>
                            </div>
                        </div>
                        <div className="ml-auto flex items-center gap-3">
                            <button onClick={() => { setEditMode(e => !e); if (editMode) toast.success('Profile saved!') }}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${editMode ? 'btn-neon-green' : 'btn-neon'}`}>
                                {editMode ? <><CheckCircle className="w-4 h-4" /> Save</> : <><Edit2 className="w-4 h-4" /> Edit Profile</>}
                            </button>
                            <button onClick={() => toast('Logging out...')} className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm text-neon-red border border-neon-red/30 hover:bg-neon-red/10 transition-all">
                                <LogOut className="w-4 h-4" /> Logout
                            </button>
                        </div>
                    </div>

                    {/* Stats row */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                            { label: 'Cities Created', value: '3', icon: Globe, color: 'text-neon-blue' },
                            { label: 'Simulations Run', value: '47', icon: Activity, color: 'text-neon-green' },
                            { label: 'Policies Adopted', value: '12', icon: Award, color: 'text-neon-purple' },
                            { label: 'Hours Active', value: '284', icon: Clock, color: 'text-neon-orange' },
                        ].map(s => (
                            <div key={s.label} className="glass-panel rounded-xl p-4 border border-city-border text-center">
                                <s.icon className={`w-5 h-5 ${s.color} mx-auto mb-2`} />
                                <div className={`text-2xl font-display font-black ${s.color}`}>{s.value}</div>
                                <div className="text-xs text-text-muted mt-0.5">{s.label}</div>
                            </div>
                        ))}
                    </div>

                    {/* Tabs */}
                    <div className="flex gap-1 border-b border-city-border">
                        {tabs.map(tab => (
                            <button key={tab} onClick={() => setActiveTab(tab)}
                                className={`px-4 py-2.5 text-sm font-medium transition-all -mb-px ${activeTab === tab ? 'text-neon-blue border-b-2 border-neon-blue' : 'text-text-muted hover:text-text-primary'}`}>
                                {tab}
                            </button>
                        ))}
                    </div>

                    {/* Tab content */}
                    {activeTab === 'Profile' && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div className="glass-panel rounded-2xl p-6 border border-city-border space-y-5">
                                <h3 className="font-bold text-text-primary">Personal Information</h3>
                                {[
                                    { label: 'Full Name', key: 'name' },
                                    { label: 'Role', key: 'role' },
                                    { label: 'Organization', key: 'org' },
                                    { label: 'Email', key: 'email' },
                                ].map(field => (
                                    <div key={field.key}>
                                        <label className="block text-xs text-text-muted mb-1.5">{field.label}</label>
                                        {editMode ? (
                                            <input
                                                value={profile[field.key]}
                                                onChange={e => setProfile(p => ({ ...p, [field.key]: e.target.value }))}
                                                className="w-full bg-city-panel border border-neon-blue/30 rounded-lg px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-neon-blue transition-colors"
                                            />
                                        ) : (
                                            <div className="text-sm text-text-primary font-medium">{profile[field.key]}</div>
                                        )}
                                    </div>
                                ))}
                            </div>

                            <div className="space-y-4">
                                <div className="glass-panel rounded-2xl p-6 border border-city-border">
                                    <h3 className="font-bold text-text-primary mb-4">Plan & Usage</h3>
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-text-muted">Current Plan</span>
                                            <span className="text-sm font-medium text-neon-purple">{profile.plan}</span>
                                        </div>
                                        {[
                                            { label: 'Cities', used: 3, max: 10 },
                                            { label: 'Simulations / month', used: 47, max: 200 },
                                            { label: 'Agent count', used: 124432, max: 1000000 },
                                        ].map(u => (
                                            <div key={u.label}>
                                                <div className="flex justify-between text-xs text-text-muted mb-1.5">
                                                    <span>{u.label}</span>
                                                    <span className="font-mono">{u.used.toLocaleString()} / {u.max.toLocaleString()}</span>
                                                </div>
                                                <div className="h-1.5 bg-city-panel rounded-full overflow-hidden">
                                                    <div className="h-full rounded-full bg-gradient-to-r from-neon-blue/60 to-neon-blue transition-all duration-500"
                                                        style={{ width: `${Math.min((u.used / u.max) * 100, 100)}%` }} />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="glass-panel rounded-2xl p-6 border border-city-border">
                                    <h3 className="font-bold text-text-primary mb-4">User Role</h3>
                                    <div className="space-y-2">
                                        {[
                                            { role: 'Guest', desc: 'View public simulations', active: false },
                                            { role: 'Registered User', desc: 'Create & run simulations', active: false },
                                            { role: 'Researcher', desc: 'Advanced AI tools + export', active: true },
                                            { role: 'Government Planner', desc: 'Policy tools + collaboration', active: false },
                                            { role: 'Admin', desc: 'Full platform access', active: false },
                                        ].map(r => (
                                            <div key={r.role} className={`flex items-center justify-between p-3 rounded-lg border ${r.active ? 'border-neon-blue/35 bg-neon-blue/8' : 'border-city-border/50'}`}>
                                                <div>
                                                    <div className={`text-sm font-medium ${r.active ? 'text-neon-blue' : 'text-text-muted'}`}>{r.role}</div>
                                                    <div className="text-xs text-text-muted">{r.desc}</div>
                                                </div>
                                                {r.active && <CheckCircle className="w-4 h-4 text-neon-blue" />}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {activeTab === 'Settings' && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div className="glass-panel rounded-2xl p-6 border border-city-border">
                                <h3 className="font-bold text-text-primary mb-5">Notifications</h3>
                                <div className="space-y-4">
                                    {[
                                        { key: 'simComplete', label: 'Simulation Complete', desc: 'Notify when simulations finish' },
                                        { key: 'policyUpdate', label: 'AI Policy Updates', desc: 'New policy recommendations' },
                                        { key: 'weeklyReport', label: 'Weekly Report', desc: 'Weekly city analytics digest' },
                                        { key: 'alerts', label: 'Critical Alerts', desc: 'Disaster & failure warnings' },
                                    ].map(n => (
                                        <div key={n.key} className="flex items-center justify-between">
                                            <div>
                                                <div className="text-sm font-medium text-text-primary">{n.label}</div>
                                                <div className="text-xs text-text-muted">{n.desc}</div>
                                            </div>
                                            <button
                                                onClick={() => setNotifications(prev => ({ ...prev, [n.key]: !prev[n.key] }))}
                                                className={`w-11 h-6 rounded-full relative transition-all duration-300 ${notifications[n.key] ? 'bg-neon-blue/25 border border-neon-blue/50' : 'bg-city-panel border border-city-border'}`}
                                            >
                                                <div className={`w-4 h-4 rounded-full absolute top-0.5 transition-all duration-300 ${notifications[n.key] ? 'left-6 bg-neon-blue' : 'left-0.5 bg-text-muted'}`} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="glass-panel rounded-2xl p-6 border border-city-border">
                                <h3 className="font-bold text-text-primary mb-5">Preferences</h3>
                                <div className="space-y-4">
                                    {[
                                        { label: 'Default City', value: 'NeoMetro Alpha' },
                                        { label: 'Simulation Speed', value: '1× Real-time' },
                                        { label: 'Map Style', value: 'Neon Dark' },
                                        { label: 'Data Export Format', value: 'JSON + CSV' },
                                        { label: 'Language', value: 'English (US)' },
                                    ].map(p => (
                                        <div key={p.label} className="flex justify-between items-center py-2 border-b border-city-border/50">
                                            <span className="text-sm text-text-muted">{p.label}</span>
                                            <span className="text-sm text-text-primary font-medium">{p.value}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {activeTab === 'Security' && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-xl space-y-6">
                            <div className="glass-panel rounded-2xl p-6 border border-city-border space-y-4">
                                <h3 className="font-bold text-text-primary">Security Settings</h3>
                                {[
                                    { label: 'Two-Factor Authentication', value: 'Enabled', color: 'text-neon-green' },
                                    { label: 'OAuth Login', value: 'Google · GitHub', color: 'text-neon-blue' },
                                    { label: 'Last Login', value: '2026-03-04, 09:58 IST', color: 'text-text-secondary' },
                                    { label: 'Active Sessions', value: '1 device', color: 'text-neon-blue' },
                                    { label: 'API Key', value: '••••••••••••••••••2f9a', color: 'text-text-muted' },
                                ].map(s => (
                                    <div key={s.label} className="flex justify-between py-2 border-b border-city-border/50">
                                        <span className="text-sm text-text-muted">{s.label}</span>
                                        <span className={`text-sm font-mono ${s.color}`}>{s.value}</span>
                                    </div>
                                ))}
                                <button className="btn-neon px-4 py-2 rounded-lg text-sm w-full" onClick={() => toast.success('API key regenerated!')}>
                                    Regenerate API Key
                                </button>
                            </div>
                        </motion.div>
                    )}

                    {activeTab === 'Activity' && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-panel rounded-2xl border border-city-border overflow-hidden">
                            <div className="px-6 py-4 border-b border-city-border">
                                <h3 className="font-bold text-text-primary">Recent Activity</h3>
                            </div>
                            <div className="divide-y divide-city-border/50">
                                {activityLog.map((entry, i) => (
                                    <div key={i} className="flex items-center gap-4 px-6 py-4 hover:bg-white/3 transition-colors">
                                        <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${typeColor[entry.type]?.replace('text-', 'bg-')}`} />
                                        <span className="text-sm text-text-primary flex-1">{entry.action}</span>
                                        <span className="text-xs text-text-muted font-mono flex-shrink-0">{entry.time}</span>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </main>
            </div>
        </>
    )
}
