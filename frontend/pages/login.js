import { useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Globe, Eye, EyeOff, ArrowRight, Github, Chrome } from 'lucide-react'
import toast from 'react-hot-toast'

export default function LoginPage() {
    const [mode, setMode] = useState('login')
    const [showPass, setShowPass] = useState(false)
    const [form, setForm] = useState({ name: '', email: '', password: '', role: 'researcher' })
    const [loading, setLoading] = useState(false)

    const handleSubmit = (e) => {
        e.preventDefault()
        if (!form.email || !form.password) { toast.error('Please fill all fields'); return }
        setLoading(true)
        setTimeout(() => {
            setLoading(false)
            toast.success(mode === 'login' ? 'Welcome back!' : 'Account created!')
            window.location.href = '/dashboard'
        }, 1500)
    }

    return (
        <>
            <Head><title>{mode === 'login' ? 'Sign In' : 'Register'} — AI Virtual City Lab</title></Head>
            <div className="min-h-screen bg-city-dark grid-bg flex items-center justify-center px-4 relative overflow-hidden">

                {/* Background effects */}
                <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 60% 60% at 50% 50%, rgba(0,50,100,0.25) 0%, transparent 70%)' }} />
                <div className="absolute top-1/4 -left-20 w-60 h-60 rounded-full bg-neon-blue/5 blur-3xl" />
                <div className="absolute bottom-1/4 -right-20 w-60 h-60 rounded-full bg-neon-purple/5 blur-3xl" />

                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="relative w-full max-w-md"
                >
                    {/* Logo */}
                    <div className="text-center mb-8">
                        <Link href="/" className="inline-flex items-center gap-3">
                            <div className="w-12 h-12 rounded-2xl bg-neon-blue/15 border border-neon-blue/40 flex items-center justify-center">
                                <Globe className="w-7 h-7 text-neon-blue" />
                            </div>
                            <div className="text-left">
                                <div className="font-display text-lg font-black neon-text tracking-widest uppercase">AI City Lab</div>
                                <div className="text-xs text-text-muted tracking-widest uppercase">Virtual Simulation</div>
                            </div>
                        </Link>
                    </div>

                    {/* Card */}
                    <div className="glass-panel rounded-3xl p-8 border border-city-border">
                        {/* Mode toggle */}
                        <div className="flex rounded-xl bg-city-panel border border-city-border p-1 mb-8">
                            {['login', 'register'].map(m => (
                                <button key={m} onClick={() => setMode(m)}
                                    className={`flex-1 py-2 rounded-lg text-sm font-medium capitalize transition-all ${mode === m ? 'bg-neon-blue/20 text-neon-blue border border-neon-blue/35' : 'text-text-muted hover:text-text-primary'}`}>
                                    {m === 'login' ? 'Sign In' : 'Register'}
                                </button>
                            ))}
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {mode === 'register' && (
                                <div>
                                    <label className="block text-xs text-text-muted mb-1.5">Full Name</label>
                                    <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                                        placeholder="Alex Chen"
                                        className="w-full bg-city-panel border border-city-border rounded-xl px-4 py-3 text-sm text-text-primary placeholder-text-muted focus:outline-none focus:border-neon-blue transition-colors" />
                                </div>
                            )}

                            <div>
                                <label className="block text-xs text-text-muted mb-1.5">Email</label>
                                <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                                    placeholder="you@citylab.io"
                                    className="w-full bg-city-panel border border-city-border rounded-xl px-4 py-3 text-sm text-text-primary placeholder-text-muted focus:outline-none focus:border-neon-blue transition-colors" />
                            </div>

                            <div>
                                <label className="block text-xs text-text-muted mb-1.5">Password</label>
                                <div className="relative">
                                    <input type={showPass ? 'text' : 'password'} value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                                        placeholder="••••••••"
                                        className="w-full bg-city-panel border border-city-border rounded-xl px-4 py-3 pr-11 text-sm text-text-primary placeholder-text-muted focus:outline-none focus:border-neon-blue transition-colors" />
                                    <button type="button" onClick={() => setShowPass(v => !v)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-neon-blue transition-colors">
                                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>

                            {mode === 'register' && (
                                <div>
                                    <label className="block text-xs text-text-muted mb-1.5">Role</label>
                                    <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
                                        className="w-full bg-city-panel border border-city-border rounded-xl px-4 py-3 text-sm text-text-primary focus:outline-none focus:border-neon-blue transition-colors">
                                        <option value="user">Registered User</option>
                                        <option value="researcher">Researcher</option>
                                        <option value="government">Government Planner</option>
                                    </select>
                                </div>
                            )}

                            <button type="submit" disabled={loading}
                                className="w-full py-3 rounded-xl font-bold text-sm text-city-dark flex items-center justify-center gap-2 transition-all hover:scale-[1.02] hover:shadow-neon-green disabled:opacity-60 disabled:scale-100"
                                style={{ background: 'linear-gradient(135deg, #00ff88, #00d4ff)' }}>
                                {loading ? (
                                    <div className="w-4 h-4 rounded-full border-2 border-city-dark border-t-transparent animate-spin" />
                                ) : (
                                    <>{mode === 'login' ? 'Sign In' : 'Create Account'} <ArrowRight className="w-4 h-4" /></>
                                )}
                            </button>
                        </form>

                        <div className="flex items-center gap-3 my-6">
                            <div className="flex-1 h-px bg-city-border" />
                            <span className="text-xs text-text-muted">or continue with</span>
                            <div className="flex-1 h-px bg-city-border" />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            {[{ label: 'Google', Icon: Chrome }, { label: 'GitHub', Icon: Github }].map(({ label, Icon }) => (
                                <button key={label} onClick={() => toast.success(`${label} OAuth coming soon`)}
                                    className="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-city-border text-text-muted hover:text-text-primary hover:border-neon-blue/30 text-sm transition-all">
                                    <Icon className="w-4 h-4" /> {label}
                                </button>
                            ))}
                        </div>

                        {mode === 'login' && (
                            <p className="text-center text-xs text-text-muted mt-4">
                                No account? <button onClick={() => setMode('register')} className="text-neon-blue hover:underline">Register here</button>
                            </p>
                        )}
                    </div>

                    <p className="text-center text-xs text-text-muted mt-6">
                        <Link href="/" className="hover:text-neon-blue transition-colors">← Back to home</Link>
                    </p>
                </motion.div>
            </div>
        </>
    )
}
