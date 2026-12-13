import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

// Procedurally generates a city grid in 3D using pure canvas/Three.js-style rendering
export default function CityHeroCanvas() {
    const canvasRef = useRef(null)
    const animRef = useRef(null)
    const timeRef = useRef(0)

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return
        const ctx = canvas.getContext('2d')

        const resize = () => {
            canvas.width = canvas.offsetWidth
            canvas.height = canvas.offsetHeight
        }
        resize()
        window.addEventListener('resize', resize)

        const buildings = []
        const vehicles = []
        const particles = []

        // Generate buildings
        const cols = 22, rows = 14
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                if (Math.random() < 0.7) {
                    buildings.push({
                        col: c, row: r,
                        height: Math.random() * 80 + 20,
                        width: Math.random() * 18 + 12,
                        color: Math.random() > 0.7 ? '#00d4ff' : Math.random() > 0.5 ? '#0099cc' : '#003355',
                        windows: Math.floor(Math.random() * 8) + 2,
                        lit: Math.random() > 0.3,
                    })
                }
            }
        }

        // Generate vehicles
        for (let i = 0; i < 30; i++) {
            vehicles.push({
                x: Math.random() * 800,
                y: Math.random() * 600,
                speed: Math.random() * 1.5 + 0.3,
                dir: Math.floor(Math.random() * 4),
                color: Math.random() > 0.6 ? '#00ff88' : '#00d4ff',
                size: Math.random() * 3 + 2,
            })
        }

        // Particles
        for (let i = 0; i < 60; i++) {
            particles.push({
                x: Math.random() * 1000,
                y: Math.random() * 700,
                vx: (Math.random() - 0.5) * 0.4,
                vy: (Math.random() - 0.5) * 0.4,
                size: Math.random() * 1.5 + 0.5,
                alpha: Math.random() * 0.6 + 0.2,
                color: Math.random() > 0.5 ? '#00d4ff' : '#00ff88',
            })
        }

        const iso = (col, row, canvas) => {
            const tileW = canvas.width / cols
            const tileH = canvas.height / rows / 2.5
            const ox = canvas.width / 2
            const oy = canvas.height * 0.15
            const x = ox + (col - row) * (tileW * 0.55)
            const y = oy + (col + row) * (tileH * 0.5)
            return { x, y }
        }

        const draw = () => {
            timeRef.current += 0.016
            const t = timeRef.current
            const w = canvas.width, h = canvas.height

            // Background
            ctx.fillStyle = '#050b18'
            ctx.fillRect(0, 0, w, h)

            // Grid fog
            const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 1.5)
            grad.addColorStop(0, 'rgba(0,50,100,0.08)')
            grad.addColorStop(1, 'rgba(0,0,0,0)')
            ctx.fillStyle = grad
            ctx.fillRect(0, 0, w, h)

            // Draw ground grid
            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    const p = iso(c, r, canvas)
                    const tileW = canvas.width / cols
                    const tileH = canvas.height / rows / 2.5
                    const hw = tileW * 0.55
                    const hh = tileH * 0.5

                    ctx.beginPath()
                    ctx.moveTo(p.x, p.y - hh)
                    ctx.lineTo(p.x + hw, p.y)
                    ctx.lineTo(p.x, p.y + hh)
                    ctx.lineTo(p.x - hw, p.y)
                    ctx.closePath()
                    ctx.fillStyle = 'rgba(0,50,80,0.25)'
                    ctx.fill()
                    ctx.strokeStyle = 'rgba(0,212,255,0.06)'
                    ctx.lineWidth = 0.5
                    ctx.stroke()
                }
            }

            // Draw roads (horizontal + vertical lanes)
            ctx.strokeStyle = 'rgba(0,180,255,0.12)'
            ctx.lineWidth = 1.5
            for (let r = 0; r < rows; r += 3) {
                const p1 = iso(0, r, canvas)
                const p2 = iso(cols - 1, r, canvas)
                ctx.beginPath()
                ctx.moveTo(p1.x - canvas.width / cols * 0.55, p1.y)
                ctx.lineTo(p2.x + canvas.width / cols * 0.55, p2.y)
                ctx.stroke()
            }

            // Sort buildings by row+col for correct depth ordering
            const sorted = [...buildings].sort((a, b) => (a.row + a.col) - (b.row + b.col))

            sorted.forEach((b) => {
                const p = iso(b.col, b.row, canvas)
                const tileW = canvas.width / cols
                const tileH = canvas.height / rows / 2.5
                const hw = tileW * 0.55 * 0.7
                const hh = tileH * 0.4
                const bh = b.height * (canvas.height / 700)

                // Pulse effect for key buildings
                const pulse = b.lit ? 1 + 0.05 * Math.sin(t * 2 + b.col) : 1

                // Left face
                ctx.beginPath()
                ctx.moveTo(p.x - hw * pulse, p.y - bh)
                ctx.lineTo(p.x, p.y - hh - bh)
                ctx.lineTo(p.x, p.y + hh)
                ctx.lineTo(p.x - hw * pulse, p.y + hh - hh)
                ctx.closePath()
                ctx.fillStyle = b.lit
                    ? `rgba(0,60,100,${0.7 + 0.1 * Math.sin(t + b.row)})`
                    : 'rgba(0,30,50,0.8)'
                ctx.fill()
                ctx.strokeStyle = b.lit ? 'rgba(0,212,255,0.3)' : 'rgba(0,100,150,0.1)'
                ctx.lineWidth = 0.5
                ctx.stroke()

                // Right face
                ctx.beginPath()
                ctx.moveTo(p.x, p.y - hh - bh)
                ctx.lineTo(p.x + hw * pulse, p.y - bh)
                ctx.lineTo(p.x + hw * pulse, p.y + hh - hh)
                ctx.lineTo(p.x, p.y + hh)
                ctx.closePath()
                ctx.fillStyle = b.lit
                    ? `rgba(0,40,70,${0.7 + 0.1 * Math.sin(t - b.col)})`
                    : 'rgba(0,20,40,0.8)'
                ctx.fill()
                ctx.strokeStyle = b.lit ? 'rgba(0,180,255,0.3)' : 'rgba(0,80,120,0.1)'
                ctx.lineWidth = 0.5
                ctx.stroke()

                // Top face
                ctx.beginPath()
                ctx.moveTo(p.x, p.y - hh - bh)
                ctx.lineTo(p.x - hw * pulse, p.y - bh)
                ctx.lineTo(p.x, p.y - hh * 0 - bh + hh * 2)
                ctx.lineTo(p.x + hw * pulse, p.y - bh)
                ctx.closePath()
                ctx.fillStyle = b.lit
                    ? `rgba(0,180,255,${0.4 + 0.1 * Math.sin(t + b.col)})`
                    : 'rgba(0,60,100,0.4)'
                ctx.fill()
                ctx.strokeStyle = b.lit ? 'rgba(0,212,255,0.5)' : 'rgba(0,120,180,0.2)'
                ctx.lineWidth = 0.5
                ctx.stroke()

                // Windows
                if (b.lit && bh > 20) {
                    const wRows = Math.floor(bh / 10)
                    const wCols = 2
                    for (let wi = 0; wi < wRows; wi++) {
                        for (let wj = 0; wj < wCols; wj++) {
                            const lit = Math.sin(t * 0.5 + wi + wj + b.col) > 0
                            if (lit) {
                                ctx.fillStyle = 'rgba(255,220,100,0.6)'
                                ctx.fillRect(
                                    p.x - hw * pulse + wj * 6 + 4,
                                    p.y - bh + wi * 8 + 4,
                                    3, 4
                                )
                            }
                        }
                    }
                }

                // Antenna / beacon
                if (b.height > 70) {
                    ctx.beginPath()
                    ctx.moveTo(p.x, p.y - hh - bh)
                    ctx.lineTo(p.x, p.y - hh - bh - 12)
                    ctx.strokeStyle = 'rgba(0,212,255,0.6)'
                    ctx.lineWidth = 1
                    ctx.stroke()
                    // Blinking beacon
                    const blink = Math.sin(t * 4) > 0
                    if (blink) {
                        ctx.beginPath()
                        ctx.arc(p.x, p.y - hh - bh - 12, 2, 0, Math.PI * 2)
                        ctx.fillStyle = '#ff2244'
                        ctx.fill()
                    }
                }
            })

            // Move and draw vehicles
            vehicles.forEach((v) => {
                v.x += v.dir === 0 ? v.speed : v.dir === 1 ? -v.speed : 0
                v.y += v.dir === 2 ? v.speed * 0.5 : v.dir === 3 ? -v.speed * 0.5 : 0
                if (v.x > w + 20) v.x = -20
                if (v.x < -20) v.x = w + 20
                if (v.y > h + 20) v.y = -20
                if (v.y < -20) v.y = h + 20

                ctx.beginPath()
                ctx.arc(v.x, v.y, v.size, 0, Math.PI * 2)
                ctx.fillStyle = v.color
                ctx.fill()
                // Headlight glow
                ctx.beginPath()
                ctx.arc(v.x, v.y, v.size * 2, 0, Math.PI * 2)
                ctx.fillStyle = v.color.replace(')', ',0.1)').replace('rgb', 'rgba').replace('#00d4ff', 'rgba(0,212,255,0.1)').replace('#00ff88', 'rgba(0,255,136,0.1)')
                ctx.fill()
            })

            // Particles
            particles.forEach((p) => {
                p.x += p.vx
                p.y += p.vy
                if (p.x > w) p.x = 0
                if (p.x < 0) p.x = w
                if (p.y > h) p.y = 0
                if (p.y < 0) p.y = h

                ctx.beginPath()
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
                ctx.fillStyle = p.color + Math.floor(p.alpha * 255).toString(16).padStart(2, '0')
                ctx.fill()
            })

            // Scan line
            const scanY = ((t * 60) % (h * 1.5)) - h * 0.25
            const scanGrad = ctx.createLinearGradient(0, scanY - 20, 0, scanY + 20)
            scanGrad.addColorStop(0, 'transparent')
            scanGrad.addColorStop(0.5, 'rgba(0,212,255,0.04)')
            scanGrad.addColorStop(1, 'transparent')
            ctx.fillStyle = scanGrad
            ctx.fillRect(0, scanY - 20, w, 40)

            // Data overlays
            ctx.fillStyle = 'rgba(0,212,255,0.5)'
            ctx.font = '9px JetBrains Mono, monospace'
            ctx.fillText(`AGENTS: 124,432`, 10, 20)
            ctx.fillText(`SIM TIME: ${Math.floor(t * 2)}s`, 10, 32)
            ctx.fillText(`FPS: 60`, 10, 44)

            animRef.current = requestAnimationFrame(draw)
        }

        animRef.current = requestAnimationFrame(draw)

        return () => {
            cancelAnimationFrame(animRef.current)
            window.removeEventListener('resize', resize)
        }
    }, [])

    return (
        <canvas
            ref={canvasRef}
            className="w-full h-full"
            style={{ imageRendering: 'pixelated' }}
        />
    )
}
