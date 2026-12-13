/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        './pages/**/*.{js,jsx}',
        './components/**/*.{js,jsx}',
        './app/**/*.{js,jsx}',
    ],
    theme: {
        extend: {
            colors: {
                'city-dark': '#07070a',
                'city-darker': '#040406',
                'city-panel': '#111118',
                'city-card': '#1a1a24',
                'city-border': '#2d2146',
                'neon-blue': '#4cc9f0',
                'neon-blue-dim': '#3185a0',
                'neon-green': '#00ff88',
                'neon-green-dim': '#00cc66',
                'neon-purple': '#7209b7',
                'neon-pink': '#f72585',
                'neon-orange': '#ff6b00',
                'neon-red': '#ff2244',
                'text-primary': '#f8f9fa',
                'text-secondary': '#a09bb5',
                'text-muted': '#58527a',
            },
            fontFamily: {
                sans: ['Inter', 'Rajdhani', 'system-ui', 'sans-serif'],
                display: ['Orbitron', 'Inter', 'sans-serif'],
                mono: ['JetBrains Mono', 'monospace'],
            },
            backgroundImage: {
                'grid-pattern': "linear-gradient(rgba(0,212,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.05) 1px, transparent 1px)",
                'hero-gradient': 'radial-gradient(ellipse at 50% 50%, rgba(0,100,200,0.15) 0%, rgba(0,20,50,0.8) 70%)',
                'card-gradient': 'linear-gradient(135deg, rgba(13,30,53,0.9) 0%, rgba(5,11,24,0.95) 100%)',
                'neon-glow': 'radial-gradient(ellipse at center, rgba(0,212,255,0.15) 0%, transparent 70%)',
            },
            boxShadow: {
                'neon-blue': '0 0 20px rgba(0,212,255,0.4), 0 0 60px rgba(0,212,255,0.1)',
                'neon-green': '0 0 20px rgba(0,255,136,0.4), 0 0 60px rgba(0,255,136,0.1)',
                'neon-panel': '0 0 0 1px rgba(0,212,255,0.2), 0 4px 40px rgba(0,0,0,0.6)',
                'card-hover': '0 0 0 1px rgba(0,212,255,0.4), 0 8px 40px rgba(0,212,255,0.15)',
            },
            animation: {
                'pulse-slow': 'pulse 3s ease-in-out infinite',
                'float': 'float 6s ease-in-out infinite',
                'scan': 'scan 4s linear infinite',
                'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
                'rotate-slow': 'rotate-slow 20s linear infinite',
            },
            keyframes: {
                float: {
                    '0%, 100%': { transform: 'translateY(0px)' },
                    '50%': { transform: 'translateY(-10px)' },
                },
                scan: {
                    '0%': { transform: 'translateY(-100%)' },
                    '100%': { transform: 'translateY(100%)' },
                },
                'glow-pulse': {
                    '0%, 100%': { opacity: '0.6', boxShadow: '0 0 20px rgba(0,212,255,0.3)' },
                    '50%': { opacity: '1', boxShadow: '0 0 40px rgba(0,212,255,0.6)' },
                },
                'rotate-slow': {
                    '0%': { transform: 'rotate(0deg)' },
                    '100%': { transform: 'rotate(360deg)' },
                },
            },
            backdropBlur: {
                xs: '2px',
            },
        },
    },
    plugins: [],
}
