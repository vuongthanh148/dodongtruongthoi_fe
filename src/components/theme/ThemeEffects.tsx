'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { useTheme } from './ThemeProvider'

interface Particle {
  x: number
  y: number
  r: number
  vx: number
  vy: number
  rot: number
  vr: number
  phase: number
  hue: number
}

const BASE_COUNT = { petals: 60, snow: 110, embers: 50 } as const

// Falling petals / snow / rising embers on one fixed canvas. Never intercepts input, never shifts layout.
// Off for prefers-reduced-motion; thinner on phones, tablets and weak devices; paused in background tabs.
export function ThemeEffects() {
  const { theme, config } = useTheme()
  const effect = config.themes[theme].effect
  const ref = useRef<HTMLCanvasElement>(null)
  const pathname = usePathname()
  const inAdmin = pathname.startsWith('/admin') || pathname.startsWith('/preview')
  // Tết and Giáng sinh use the static full-page ornaments (no falling petals or snow); only Đồng đêm embers remain.
  const seasonalFull = theme === 'tet' || theme === 'christmas'
  const active = !inAdmin && !seasonalFull && effect.enabled && effect.type !== 'none' && effect.intensity > 0

  useEffect(() => {
    const canvas = ref.current
    if (!active || !canvas) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const type = effect.type as 'petals' | 'snow' | 'embers'

    let w = 0
    let h = 0
    let particles: Particle[] = []
    let raf = 0
    let last = 0

    const make = (initial: boolean): Particle => {
      const small = w < 768
      const r = type === 'snow' ? 1.5 + Math.random() * (small ? 2 : 3) : type === 'petals' ? 5 + Math.random() * 5 : 1 + Math.random() * 2.2
      const rising = type === 'embers'
      return {
        x: Math.random() * w,
        y: initial ? Math.random() * h : rising ? h + 10 : -12,
        r,
        vx: (Math.random() - 0.5) * (type === 'snow' ? 0.5 : 0.9),
        vy: rising ? -(0.3 + Math.random() * 0.7) : type === 'snow' ? 0.5 + Math.random() * 1.1 : 0.6 + Math.random() * 1.0,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.05,
        phase: Math.random() * Math.PI * 2,
        hue: Math.random(),
      }
    }

    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const screen = w < 768 ? 0.4 : w < 1100 ? 0.6 : 1
      const nav = navigator as Navigator & { deviceMemory?: number }
      const weak = (navigator.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4 ? 0.6 : 1
      const count = Math.max(6, Math.round(BASE_COUNT[type] * (effect.intensity / 100) * screen * weak))
      particles = Array.from({ length: count }, () => make(true))
    }

    const draw = (p: Particle) => {
      ctx.save()
      ctx.translate(p.x, p.y)
      if (type === 'snow') {
        ctx.beginPath()
        ctx.arc(0, 0, p.r, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(255,255,255,0.95)'
        ctx.fill()
        ctx.strokeStyle = 'rgba(120,150,185,0.5)'
        ctx.lineWidth = 0.8
        ctx.stroke()
      } else if (type === 'petals') {
        ctx.rotate(p.rot)
        ctx.beginPath()
        ctx.ellipse(0, 0, p.r, p.r * 0.62, 0, 0, Math.PI * 2)
        ctx.fillStyle = p.hue > 0.5 ? 'rgba(244,143,170,0.88)' : 'rgba(250,184,203,0.88)'
        ctx.fill()
      } else {
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, p.r * 4)
        g.addColorStop(0, 'rgba(255,196,110,0.95)')
        g.addColorStop(0.35, 'rgba(232,130,40,0.45)')
        g.addColorStop(1, 'rgba(232,130,40,0)')
        ctx.globalCompositeOperation = 'lighter'
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(0, 0, p.r * 4, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
    }

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame)
      // 30 fps cap below desktop width keeps phones and tablets cool.
      if (w < 1100 && t - last < 33) return
      last = t
      ctx.clearRect(0, 0, w, h)
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        p.phase += 0.015
        p.x += p.vx + Math.sin(p.phase) * 0.35
        p.y += p.vy
        p.rot += p.vr
        const out = type === 'embers' ? p.y < -12 : p.y > h + 12
        if (out || p.x < -20 || p.x > w + 20) particles[i] = make(false)
        else draw(p)
      }
    }

    const onVisibility = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden) raf = requestAnimationFrame(frame)
    }
    const onResize = () => build()

    build()
    raf = requestAnimationFrame(frame)
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('resize', onResize)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }
  }, [active, effect.type, effect.intensity])

  if (!active) return null
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      data-theme-effect={effect.type}
      style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 20 }}
    />
  )
}
