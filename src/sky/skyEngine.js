// Ciel animé, repris du design « Le ciel, revu » : une scène par type de temps,
// dessinée dans un <canvas>. Le risque de pluie règle la densité, le vent la
// direction et la vitesse.

// Largeur à partir de laquelle la page passe en version bureau : la même que le
// @container de sky.css.
const WIDE = 1024

const S = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const out = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3)
const rnd = (seed) => () => {
  seed |= 0
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

const T = {
  sun: { sun: 1, c: 0 },
  partly: { sun: 1, c: 2 },
  cloud: { c: 5 },
  rain: { sun: 0.8, c: 4, p: 'pluie', k: 1, shower: 1 },
  downpour: { c: 6, p: 'pluie', k: 2.1, tone: 1 },
  drizzle: { c: 5, p: 'bruine', k: 1.5 },
  storm: { c: 6, p: 'pluie', k: 1.7, tone: 2, bolt: 1 },
  snow: { c: 4, p: 'neige', k: 1 },
  sleet: { c: 5, p: 'mixte', k: 1.1 },
  fog: { c: 0, fog: 1 },
  hail: { c: 5, p: 'grele', k: 0.9, tone: 1 },
}

const TONES = {
  day: [
    ['#FFFFFF', '#DCE9F4'],
    ['#F2F7FC', '#BFD3E6'],
    ['#97A3D0', '#7380B4'],
  ],
  night: [
    ['#9DB8DE', '#7F9CC8'],
    ['#8FACD4', '#6F8DBB'],
    ['#7C8CC0', '#5F6EA6'],
  ],
}

const PUFFS = [
  [
    [30, 62, 24],
    [62, 44, 34],
    [104, 34, 42],
    [146, 50, 32],
    [174, 66, 20],
  ],
  [
    [26, 66, 20],
    [54, 50, 28],
    [90, 46, 34],
    [128, 36, 38],
    [168, 58, 26],
  ],
  [
    [28, 64, 22],
    [66, 38, 36],
    [112, 46, 34],
    [150, 60, 24],
    [172, 68, 16],
  ],
]

const sprites = {}

function sprite(v, tone, night, dpr) {
  const key = [v, tone, night, dpr].join()
  if (sprites[key]) return sprites[key]
  const k = 2 * dpr,
    cv = document.createElement('canvas')
  cv.width = 204 * k
  cv.height = 108 * k
  const g = cv.getContext('2d'),
    [hi, lo] = TONES[night ? 'night' : 'day'][tone]
  g.scale(k, k)
  g.translate(0, 12)
  g.fillStyle = lo
  g.beginPath()
  for (const [x, y, r] of PUFFS[v]) {
    g.moveTo(x + r, y)
    g.arc(x, y, r, 0, 7)
  }
  g.roundRect(8, 54, 186, 34, 17)
  g.fill()
  g.globalCompositeOperation = 'source-atop'
  const gr = g.createLinearGradient(0, 4, 0, 76)
  gr.addColorStop(0, hi)
  gr.addColorStop(0.62, hi)
  gr.addColorStop(1, lo)
  g.fillStyle = gr
  g.beginPath()
  for (const [x, y, r] of PUFFS[v]) {
    g.moveTo(x - 3 + r * 0.96, y - 7)
    g.arc(x - 3, y - 7, r * 0.96, 0, 7)
  }
  g.roundRect(8, 44, 176, 32, 16)
  g.fill()
  return (sprites[key] = cv)
}
// Anime `cv`. Options : zones (voir sceneZones), wind (km/h), dx (-1 à 1, vers la
// droite si positif), pop (%), night. Renvoie { play, destroy }.
export function mountSky(cv, o) {
  const main = cv.getContext('2d'),
    couche = document.createElement('canvas'),
    pluie = couche.getContext('2d')
  let g = main
  const mq = matchMedia('(prefers-reduced-motion: reduce)')
  let W = 0,
    H = 0,
    dpr = 1,
    raf = 0,
    last = 0,
    t = 0,
    on = true,
    seen = true,
    zones = [],
    flash = null,
    dead = false
  // Place prise par le texte : le ciel se range autour, quelle que soit sa longueur.
  const ici = (n) => cv.parentElement && cv.parentElement.querySelector(`[data-sky="${n}"]`)
  function boite() {
    const m = (n) => {
      let e = ici(n)
      if (!e) return null
      const r = { w: e.offsetWidth, h: e.offsetHeight, x: 0, y: 0 }
      while (e && e !== cv.parentElement) {
        r.x += e.offsetLeft
        r.y += e.offsetTop
        e = e.offsetParent
      }
      return r
    }
    const a = m('temps'),
      b = m('facts')
    return a && b ? { droite: a.x + a.w, haut: a.y, bas: b.y + b.h } : null
  }
  function build() {
    const R = rnd(11)
    zones = []
    for (const z of o.zones(W, H, boite())) {
      const d = z.seul ? { ...T[z.type], sun: 0, bolt: 0 } : T[z.type],
        A = z.sky,
        P = z.fall,
        dx = o.dx || 0,
        wind = o.wind || 0,
        m = z.scale || 1
      const n = d.c,
        clouds = []
      for (let i = 0; i < n; i++) {
        const depth = n < 2 ? 1 : i / (n - 1)
        clouds.push({
          v: i % 3,
          x: (i * 0.618 + 0.12) % 1,
          y: (i * 0.382 + 0.06) % 1,
          s: (0.55 + depth * 0.75) * m,
          a: d.p ? 0.9 + depth * 0.1 : 0.62 + depth * 0.38,
          z: 0.5 + depth * 0.7,
          ph: R() * 6,
        })
      }
      const drops = []
      if (d.p) {
        const kind = d.p,
          dens = (o.pop / 100) * d.k * (m < 0.8 ? 2.4 : 1.35),
          unit = kind === 'neige' ? 1250 : kind === 'grele' ? 2600 : 820
        clouds.forEach((c, ci) => {
          const w = 204 * c.s,
            top = A.y + c.y * Math.max(0, A.h - 108 * c.s) + 84 * c.s,
            len = Math.max(40, P.y + P.h - top)
          const N = Math.min(130, Math.round(((w * 0.8 * len) / unit) * dens))
          for (let i = 0; i < N; i++)
            drops.push({
              c,
              top,
              len,
              l: R(),
              q: R(),
              ph: R(),
              n: ci * 977 + i,
              k: kind === 'mixte' ? (R() < 0.45 ? 'neige' : 'pluie') : kind,
            })
        })
      }
      zones.push({ z, d, A, P, clouds, drops, dx, wind, m })
    }
  }
  function size() {
    const r = cv.getBoundingClientRect(),
      w = cv.offsetWidth || r.width,
      h = cv.offsetHeight || r.height
    if (!w || !h) return
    dpr = Math.min(2, window.devicePixelRatio || 1)
    W = w
    H = h
    cv.width = couche.width = w * dpr
    cv.height = couche.height = h * dpr
    build()
    draw()
  }
  function bolt(x, y, len, seed) {
    const R = rnd(seed),
      pts = [[x, y]]
    let cx = x,
      cy = y
    while (cy < y + len) {
      cy += 16 + R() * 20
      cx += (R() - 0.5) * 40 - 3
      pts.push([cx, cy])
    }
    const k = 2 + Math.floor(R() * 2),
      br = [pts[k].slice()]
    let bx = br[0][0],
      by = br[0][1]
    for (let i = 0; i < 4; i++) {
      by += 12 + R() * 14
      bx += 10 + R() * 16
      br.push([bx, by])
    }
    return [pts, br]
  }
  function line(p, w, c) {
    g.strokeStyle = c
    g.lineWidth = w
    g.beginPath()
    p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
    g.stroke()
  }
  function place(q, c, at) {
    const w = 204 * c.s,
      span = q.A.w + w * 0.5,
      dir = q.dx < -0.05 ? -1 : 1,
      v = (5 + q.wind * 0.9) * Math.max(0.25, Math.abs(q.dx))
    let u = c.x * span + dir * v * c.z * at
    u = ((u % span) + span) % span
    return { x: q.A.x + u - w * 0.5, w, a: S(0, span * 0.16, u) * (1 - S(span * 0.84, span, u)) }
  }
  const hash = (n) => {
    const v = Math.sin(n * 12.9898) * 43758.5453
    return v - Math.floor(v)
  }
  function draw() {
    if (!W) return
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, W, H)
    g.lineCap = 'round'
    g.lineJoin = 'round'
    const still = mq.matches,
      intro = still ? 1 : t / 1.4
    for (const q of zones) {
      const { z, d, A, P, dx, wind, m } = q,
        dir = dx < -0.05 ? -1 : 1
      if (d.sun) {
        const r = z.sun.r,
          x = z.sun.x,
          y = z.sun.y + (1 - out(intro)) * 60,
          a = out(intro)
        g.globalAlpha = a
        let gr = g.createRadialGradient(x, y, r * 0.6, x, y, r * 3)
        gr.addColorStop(0, o.night ? 'rgba(255,214,120,.34)' : 'rgba(255,241,190,.85)')
        gr.addColorStop(1, 'rgba(255,241,190,0)')
        g.fillStyle = gr
        g.beginPath()
        g.arc(x, y, r * 3, 0, 7)
        g.fill()
        g.save()
        g.translate(x, y)
        g.rotate(t * 0.06)
        for (let i = 0; i < 12; i++) {
          g.rotate(Math.PI / 6)
          const L = r * (1.42 + 0.07 * Math.sin(t * 0.9 + i * 2.1))
          g.strokeStyle = o.night ? 'rgba(255,214,120,.7)' : '#FFD452'
          g.lineWidth = r * 0.09
          g.beginPath()
          g.moveTo(r * 1.22, 0)
          g.lineTo(L + r * 0.06, 0)
          g.stroke()
        }
        g.restore()
        gr = g.createLinearGradient(x, y - r, x, y + r)
        gr.addColorStop(0, o.night ? '#FFE08A' : '#FFDF6B')
        gr.addColorStop(1, o.night ? '#F3BC45' : '#FFBE2E')
        g.fillStyle = gr
        g.beginPath()
        g.arc(x, y, r, 0, 7)
        g.fill()
        g.globalAlpha = 1
      }
      if (d.fog)
        for (let i = 0; i < 7; i++) {
          const w = A.w * (0.5 + 0.35 * ((i * 0.37) % 1)),
            hh = 26 * m + (i % 3) * 7,
            x =
              A.x +
              A.w / 2 -
              w / 2 +
              Math.sin(t * 0.13 * (1 + (i % 3) * 0.3) + i * 1.9) * A.w * 0.13 * (i % 2 ? 1 : -1),
            y = A.y + A.h * (0.08 + i * 0.13)
          const c = o.night ? '160,184,220' : '255,255,255',
            a = (0.72 + 0.2 * Math.sin(t * 0.4 + i)) * out(intro),
            rx = w / 2,
            ry = hh * 1.1
          g.save()
          g.translate(x + rx, y + hh / 2)
          g.scale(1, ry / rx)
          const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx)
          gr.addColorStop(0, `rgba(${c},${a})`)
          gr.addColorStop(0.55, `rgba(${c},${a * 0.6})`)
          gr.addColorStop(1, `rgba(${c},0)`)
          g.fillStyle = gr
          g.beginPath()
          g.arc(0, 0, rx, 0, 7)
          g.fill()
          g.restore()
        }
      let glow = 0
      if (d.bolt) {
        if (still || !flash) flash = { at: still ? t : 1.6, seed: 5, x: 0.5 }
        let e = still ? 0.12 : t - flash.at
        if (e > 0.75) {
          const R = rnd(Math.floor(t * 100))
          flash = { at: t + 3.5 + R() * 3.5, seed: Math.floor(R() * 1e6), x: 0.25 + R() * 0.55 }
          e = -1
        }
        if (e >= 0) {
          glow = Math.min(1, e / 0.05) * (1 - S(0.12, 0.75, e))
          if (flash.c == null) {
            let best = -1
            q.clouds.forEach((c, i) => {
              const pl = place(q, c, t),
                cx = pl.x + pl.w / 2,
                sc =
                  pl.a *
                  c.s *
                  (cx > P.x + 30 && cx < P.x + P.w - 30 ? 1 : 0) *
                  (0.7 + 0.6 * hash(flash.seed + i))
              if (sc > best) {
                best = sc
                flash.c = i
                flash.bx = pl.x + pl.w * 0.5
                flash.by = A.y + c.y * Math.max(0, A.h - 108 * c.s) + 84 * c.s
              }
            })
          }
          const [p, b] = bolt(flash.bx, flash.by, P.y + P.h - flash.by - 10, flash.seed)
          g.fillStyle = `rgba(205,215,255,${glow * 0.22})`
          g.fillRect(P.x, 0, P.w, H)
          g.globalAlpha = glow
          line(p, 13 * m, 'rgba(255,226,140,.25)')
          line(p, 6 * m, '#FFD65A')
          line(b, 3 * m, '#FFD65A')
          line(p, 2 * m, '#FFFFFF')
          g.globalAlpha = 1
        }
      }
      const inten = d.shower && !still ? 0.68 + 0.32 * Math.sin(t * 0.75 + 1) : 1
      if (q.drops.length) {
        g = pluie
        g.setTransform(dpr, 0, 0, dpr, 0, 0)
        g.clearRect(0, 0, W, H)
        g.lineCap = 'round'
      }
      for (const p of q.drops) {
        const nx = p.k === 'neige',
          gr = p.k === 'grele',
          br = p.k === 'bruine',
          layer = 0.4 + p.l * 0.6
        const vy = nx
            ? 34 + p.l * 46
            : gr
              ? 520 + p.l * 200
              : br
                ? 190 + p.l * 80
                : 420 + p.l * 380,
          vx = dx * wind * (nx ? 1.6 : 5) * (0.6 + p.l * 0.4)
        const life = p.len / vy,
          k = t / life + p.ph,
          age = (k - Math.floor(k)) * life,
          src = place(q, p.c, t - age),
          f = age / life
        let X = src.x + src.w * (0.12 + 0.76 * hash(p.n + Math.floor(k) * 7.31)) + vx * age
        const Y = p.top + vy * age
        if (nx) X += Math.sin(t * (0.7 + p.l) + p.ph * 6.3) * 10 * Math.min(1, age)
        let a = src.a * (1 - S(0.72, 1, f)) * out((intro - 0.25) * 1.4)
        if (d.shower) a *= S(p.q - 0.12, p.q + 0.12, inten)
        if (a < 0.02) continue
        if (nx) {
          const r = (1.6 + p.l * 3) * Math.min(1.2, m + 0.15)
          g.globalAlpha = a * (0.55 + p.l * 0.45)
          g.strokeStyle = g.fillStyle = o.night ? '#E4EEFB' : '#FFFFFF'
          if (p.l > 0.62) {
            g.save()
            g.translate(X, Y)
            g.rotate(t * 0.4 * (p.q - 0.5) * 2 + p.ph)
            g.lineWidth = 1.7
            g.beginPath()
            for (let i = 0; i < 3; i++) {
              const c = Math.cos((i * Math.PI) / 3) * r * 1.7,
                s = Math.sin((i * Math.PI) / 3) * r * 1.7
              g.moveTo(-c, -s)
              g.lineTo(c, s)
            }
            g.stroke()
            g.restore()
          } else {
            g.beginPath()
            g.arc(X, Y, r, 0, 7)
            g.fill()
          }
        } else if (gr) {
          g.globalAlpha = a
          g.fillStyle = '#FFFFFF'
          g.beginPath()
          g.arc(X, Y, 2.4 + p.l * 2.6, 0, 7)
          g.fill()
        } else {
          const L = (br ? 6 : 11 + p.l * 17) * (0.75 + m * 0.25),
            sx = (vx / vy) * L
          g.globalAlpha = a * (br ? 0.6 : 0.25 + layer * 0.55)
          g.strokeStyle = o.night || d.tone === 2 ? '#BCD3F7' : '#2E7CC6'
          g.lineWidth = br ? 1.6 : 1 + p.l * 1.5
          g.beginPath()
          g.moveTo(X, Y)
          g.lineTo(X - sx, Y - L)
          g.stroke()
        }
      }
      if (q.drops.length) {
        // Rien ne se voit à travers un nuage, même quand il s'efface.
        g.globalCompositeOperation = 'destination-out'
        for (const c of q.clouds) {
          const pl = place(q, c, t),
            hh = 108 * c.s
          g.globalAlpha = Math.min(1, pl.a * 6)
          g.drawImage(
            sprite(c.v, d.tone || 0, !!o.night, dpr),
            pl.x,
            A.y + c.y * Math.max(0, A.h - hh) + Math.sin(t * 0.35 + c.ph) * 3,
            pl.w,
            hh,
          )
        }
        g.globalCompositeOperation = 'source-over'
        g.globalAlpha = 1
        g = main
        g.globalAlpha = 1
        g.drawImage(couche, 0, 0, W, H)
      }
      g.globalAlpha = 1
      for (const c of q.clouds) {
        const pl = place(q, c, t),
          w = pl.w,
          hh = 108 * c.s,
          x = pl.x - dir * (1 - out(intro)) * 50,
          y = A.y + c.y * Math.max(0, A.h - hh) + Math.sin(t * 0.35 + c.ph) * 3
        const a = c.a * pl.a * out(intro)
        g.globalAlpha = a
        g.drawImage(sprite(c.v, d.tone || 0, !!o.night, dpr), x, y, w, hh)
        if (glow > 0.05) {
          g.globalAlpha = a * glow * 0.5
          g.globalCompositeOperation = 'lighter'
          g.drawImage(sprite(c.v, 2, false, dpr), x, y, w, hh)
          g.globalCompositeOperation = 'source-over'
        }
      }
      g.globalAlpha = 1
    }
  }
  function tick(n) {
    raf = 0
    if (dead) return
    const d = Math.min(0.05, (n - last) / 1000 || 0)
    last = n
    t += d
    draw()
    go()
  }
  function go() {
    if (!raf && on && seen && !mq.matches && !dead) raf = requestAnimationFrame(tick)
  }
  function halt() {
    if (raf) cancelAnimationFrame(raf)
    raf = 0
  }
  const ro = new ResizeObserver(() => {
    const w = cv.offsetWidth,
      h = cv.offsetHeight
    if (Math.abs(w - W) > 1 || Math.abs(h - H) > 1) size()
  })
  const io = new IntersectionObserver((e) => {
    seen = e[e.length - 1].isIntersecting
    if (seen) {
      last = performance.now()
      go()
    } else halt()
  })
  const mqc = () => {
    halt()
    draw()
    last = performance.now()
    go()
  }
  size()
  ro.observe(cv)
  const ro2 = new ResizeObserver(() => {
    if (W) {
      build()
      draw()
    }
  })
  ;['temps', 'facts'].forEach((n) => ici(n) && ro2.observe(ici(n)))
  io.observe(cv)
  mq.addEventListener('change', mqc)
  last = performance.now()
  if (mq.matches) t = 3
  draw()
  go()
  return {
    play(v) {
      on = v
      if (v) {
        last = performance.now()
        go()
      } else halt()
    },
    destroy() {
      dead = true
      halt()
      ro.disconnect()
      ro2.disconnect()
      io.disconnect()
      mq.removeEventListener('change', mqc)
    },
  }
}
// Mise en page de la scène : matin puis après-midi, hors des textes. `b` est la
// place mesurée du texte (null sans bulletin).
export function sceneZones(am, pm) {
  return (W, H, b) => {
    // Téléphone : le texte en haut, le ciel à droite des températures puis dans
    // une bande libre en bas.
    if (W < WIDE) {
      b = b || { droite: 202, haut: 160, bas: H - 200 }
      const libre = W - b.droite,
        u = Math.max(0.5, Math.min(1, (libre - 20) / 150)),
        haut = { x: b.droite + 34, y: b.haut - 6, w: libre, h: 112 },
        bas = { x: 0, y: b.bas + 10, w: W + 30, h: 96 },
        solo = am === pm
      const chute = { x: 0, y: b.bas + 10, w: W, h: H - b.bas },
        astre = {
          x: b.droite + libre * 0.54,
          y: b.haut + 46,
          r: Math.max(16, Math.min(36, libre * 0.22)),
        }
      if (solo && am === 'fog')
        return [
          {
            type: am,
            scale: 0.9,
            sky: { x: -60, y: H - 200, w: W + 120, h: 190 },
            fall: {},
            sun: {},
          },
        ]
      if (solo && am === 'sun') return [{ type: am, scale: 0.6, sky: haut, fall: {}, sun: astre }]
      const Z =
        am === 'fog'
          ? []
          : [
              {
                type: am,
                scale: 0.52 * u,
                sky: haut,
                fall: { x: b.droite, y: b.haut, w: libre, h: 124 },
                sun: astre,
              },
            ]
      return [
        ...Z,
        {
          type: pm,
          seul: solo ? 1 : 0,
          scale: 0.66,
          sky: pm === 'fog' ? { x: -60, y: H - 170, w: W + 120, h: 170 } : bas,
          fall: chute,
          sun: { x: W - 88, y: H - 142, r: 30 },
        },
      ]
    }
    // Bureau : le texte occupe la gauche, le ciel tout le reste.
    const g = W * 0.43
    if (am === pm)
      return [
        {
          type: am,
          scale: 1.2,
          sky: { x: g, y: 64, w: W - g + 40, h: H * 0.56 },
          fall: { x: g, y: 64, w: W - g, h: H * 0.98 - 64 },
          sun: { x: W * 0.78, y: H * 0.36, r: 74 },
        },
      ]
    return [
      {
        type: am,
        scale: 0.95,
        sky: { x: g, y: 64, w: W * 0.22, h: H * 0.5 },
        fall: { x: g, y: 64, w: W * 0.2, h: H * 0.98 - 64 },
        sun: { x: W * 0.52, y: H * 0.3, r: 50 },
      },
      {
        type: pm,
        scale: 1.25,
        sky: { x: W * 0.6, y: 70, w: W * 0.44, h: H * 0.5 },
        fall: { x: W * 0.6, y: 70, w: W * 0.4, h: H * 0.98 - 70 },
        sun: { x: W * 0.84, y: H * 0.33, r: 62 },
      },
    ]
  }
}
