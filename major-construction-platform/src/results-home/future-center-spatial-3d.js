/* Real-time Three.js 3D Spatial Campus engine for 未来学习中心2.
   Uses SpatialThree (public/vendor/spatial-three.min.js) so it works identically
   in Vite dev/build and directly opened file:// index.html. */
;(function (root) {
  if (root.FutureLearningCenterSpatial3D) return

  const LANDMARK_COORDS = {
    hub: { x: 0, z: 0, labelY: 4.8, focusRadius: 24, focusAngle: 0.25 },
    problem: { x: 0, z: -15.8, labelY: 8.1, focusRadius: 22, focusAngle: 0.42 },
    resource: { x: 12.2, z: -11.4, labelY: 6.2, focusRadius: 20, focusAngle: 0.72 },
    industry: { x: 16.6, z: 0.8, labelY: 5.0, focusRadius: 21, focusAngle: 1.18 },
    decision: { x: 11.8, z: 12.2, labelY: 5.2, focusRadius: 20, focusAngle: 0.55 },
    sharing: { x: 0, z: 16.0, labelY: 4.2, focusRadius: 21, focusAngle: 0.32 },
    literacy: { x: -12.0, z: 12.0, labelY: 4.6, focusRadius: 20, focusAngle: -0.42 },
    learning: { x: -16.4, z: 0.8, labelY: 6.8, focusRadius: 21, focusAngle: -0.92 },
    talent: { x: -12.0, z: -11.4, labelY: 5.2, focusRadius: 21, focusAngle: -0.58 },
  }

  const RING_ORDER = ['problem', 'resource', 'industry', 'decision', 'sharing', 'literacy', 'learning', 'talent']

  function computeLandmarkCoords(landmarks = []) {
    const result = {}
    const hasHub = !landmarks.length || landmarks.some(lm => lm.isHub || lm.id === 'hub')
    if (hasHub) {
      result.hub = { ...LANDMARK_COORDS.hub }
    }
    const outer = landmarks.filter(lm => !lm.isHub && lm.id !== 'hub' && LANDMARK_COORDS[lm.id])
    const orderIdx = id => {
      const idx = RING_ORDER.indexOf(id)
      return idx === -1 ? RING_ORDER.length : idx
    }
    outer.sort((a, b) => orderIdx(a.id) - orderIdx(b.id))
    const n = outer.length
    if (n === 8) {
      for (const lm of outer) {
        result[lm.id] = { ...LANDMARK_COORDS[lm.id] }
      }
      return result
    }
    if (n === 0) return result
    const radiusByCount = { 7: 16.5, 6: 16.0, 5: 15.6, 4: 15.0, 3: 14.6, 2: 14.2, 1: 14.2 }
    const ringRadius = radiusByCount[n] || 15.5
    const startAngle = n === 2 ? 0 : n === 4 ? -Math.PI / 4 : -Math.PI / 2
    outer.forEach((lm, i) => {
      const orig = LANDMARK_COORDS[lm.id]
      const ang = startAngle + (i / n) * Math.PI * 2
      const x = Number((Math.cos(ang) * ringRadius).toFixed(2))
      const z = Number((Math.sin(ang) * ringRadius).toFixed(2))
      const origAng = Math.atan2(orig.z, orig.x)
      const angleDelta = ang - origAng
      const focusAngle = Math.atan2(x, z) + 0.26
      result[lm.id] = { ...orig, x, z, focusAngle, angleDelta, ringAngle: ang }
    })
    return result
  }

  let vendorPromise = null
  function ensureSpatialThree() {
    if (root.SpatialThree) return Promise.resolve(root.SpatialThree)
    if (vendorPromise) return vendorPromise
    vendorPromise = new Promise((resolve, reject) => {
      const candidates = root.location?.protocol === 'file:'
        ? ['./public/vendor/spatial-three.min.js', './vendor/spatial-three.min.js']
        : ['./vendor/spatial-three.min.js', './public/vendor/spatial-three.min.js']
      const tryNext = idx => {
        if (idx >= candidates.length) {
          reject(new Error('3D 渲染引擎加载失败'))
          return
        }
        const s = document.createElement('script')
        s.src = candidates[idx]
        s.onload = () => (root.SpatialThree ? resolve(root.SpatialThree) : tryNext(idx + 1))
        s.onerror = () => {
          s.remove()
          tryNext(idx + 1)
        }
        document.head.appendChild(s)
      }
      tryNext(0)
    }).catch(err => {
      vendorPromise = null
      throw err
    })
    return vendorPromise
  }

  function createGroundTexture(T, visibleCoords = LANDMARK_COORDS) {
    const size = 1024
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')
    const cx = size / 2
    const cy = size / 2

    // Sunlit landscaped meadow gradient
    const bg = ctx.createRadialGradient(cx * 0.85, cy * 0.82, 40, cx, cy, size * 0.52)
    bg.addColorStop(0, '#78c858')
    bg.addColorStop(0.45, '#59b34b')
    bg.addColorStop(0.82, '#3d9444')
    bg.addColorStop(1, '#2b6f3d')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, size, size)

    // Subtle manicured concentric lawn bands
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)'
    for (let r = 80; r < size * 0.5; r += 26) {
      ctx.lineWidth = 10
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.stroke()
    }

    // Subtle organic lawn speckles
    for (let i = 0; i < 420; i++) {
      const ang = (i * 137.5 * Math.PI) / 180
      const rad = Math.sqrt(i / 420) * (size * 0.46)
      ctx.fillStyle = i % 2 === 0 ? 'rgba(170, 238, 120, 0.08)' : 'rgba(20, 80, 42, 0.07)'
      ctx.beginPath()
      ctx.arc(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad, 6 + (i % 9), 0, Math.PI * 2)
      ctx.fill()
    }

    // Main outer white circular walkway ring (r ≈ 11 units out of 25.5 radius)
    const unitToPx = (size * 0.5) / 26
    ctx.strokeStyle = '#e7edf4'
    ctx.lineWidth = 1.35 * unitToPx
    ctx.beginPath()
    ctx.arc(cx, cy, 10.6 * unitToPx, 0, Math.PI * 2)
    ctx.stroke()

    // Outer perimeter park trail
    ctx.strokeStyle = 'rgba(236, 243, 248, 0.72)'
    ctx.lineWidth = 0.65 * unitToPx
    ctx.beginPath()
    ctx.arc(cx, cy, 22.0 * unitToPx, 0, Math.PI * 2)
    ctx.stroke()

    // Radial walkways & plaza discs under each landmark
    ctx.strokeStyle = '#e9eff5'
    ctx.lineWidth = 0.9 * unitToPx
    for (const [id, coord] of Object.entries(visibleCoords)) {
      if (id === 'hub') continue
      const px = cx + coord.x * unitToPx
      const py = cy + coord.z * unitToPx
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.lineTo(px, py)
      ctx.stroke()

      const plazaGrad = ctx.createRadialGradient(px, py, 6, px, py, 4.4 * unitToPx)
      plazaGrad.addColorStop(0, '#eef3f8')
      plazaGrad.addColorStop(0.75, '#dce5ef')
      plazaGrad.addColorStop(1, 'rgba(220, 229, 239, 0)')
      ctx.fillStyle = plazaGrad
      ctx.beginPath()
      ctx.arc(px, py, 4.4 * unitToPx, 0, Math.PI * 2)
      ctx.fill()
    }

    // Center island lawn ring
    ctx.fillStyle = '#89d45e'
    ctx.beginPath()
    ctx.arc(cx, cy, 5.9 * unitToPx, 0, Math.PI * 2)
    ctx.fill()

    const tex = new T.CanvasTexture(canvas)
    tex.colorSpace = T.SRGBColorSpace
    return tex
  }

  function createWindowTexture(T, tintHex = '#6cc8ff', warm = false) {
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 256
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = warm ? '#27364e' : '#183354'
    ctx.fillRect(0, 0, 256, 256)

    const cols = 8
    const rows = 8
    const cw = 256 / cols
    const rh = 256 / rows
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const lit = (r * 7 + c * 13) % 5 !== 0
        ctx.fillStyle = lit ? tintHex : 'rgba(255,255,255,0.16)'
        ctx.fillRect(c * cw + 3, r * rh + 4, cw - 6, rh - 8)
      }
    }
    const tex = new T.CanvasTexture(canvas)
    tex.colorSpace = T.SRGBColorSpace
    return tex
  }

  function createWaterTexture(T) {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 512
    const ctx = canvas.getContext('2d')
    const grad = ctx.createRadialGradient(256, 256, 40, 256, 256, 256)
    grad.addColorStop(0, '#30d4e2')
    grad.addColorStop(0.55, '#19b6d2')
    grad.addColorStop(1, '#0e8fb6')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 512, 512)

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)'
    ctx.lineWidth = 2
    for (let i = 0; i < 42; i++) {
      const x = (i * 73) % 512
      const y = (i * 129) % 512
      ctx.beginPath()
      ctx.ellipse(x, y, 22 + (i % 16), 7 + (i % 5), (i % 6) * 0.4, 0, Math.PI * 2)
      ctx.stroke()
    }
    const tex = new T.CanvasTexture(canvas)
    tex.colorSpace = T.SRGBColorSpace
    return tex
  }

  function createStarTexture(T) {
    const canvas = document.createElement('canvas')
    canvas.width = 64
    canvas.height = 64
    const ctx = canvas.getContext('2d')
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)')
    grad.addColorStop(0.28, 'rgba(224, 242, 254, 0.85)')
    grad.addColorStop(0.58, 'rgba(191, 219, 254, 0.25)')
    grad.addColorStop(1, 'rgba(191, 219, 254, 0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 64, 64)
    const tex = new T.CanvasTexture(canvas)
    tex.colorSpace = T.SRGBColorSpace
    return tex
  }

  function createKnowledgePlanetTexture(T) {
    const w = 512
    const h = 256
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')

    // Deep cosmic ocean-to-emerald planetary base
    const baseGrad = ctx.createLinearGradient(0, 0, 0, h)
    baseGrad.addColorStop(0, '#0f335c')
    baseGrad.addColorStop(0.32, '#0c4a6e')
    baseGrad.addColorStop(0.55, '#0b5c67')
    baseGrad.addColorStop(0.8, '#103b66')
    baseGrad.addColorStop(1, '#12264d')
    ctx.fillStyle = baseGrad
    ctx.fillRect(0, 0, w, h)

    // Luminous knowledge-domain nebula bands across the globe
    const clusters = [
      { x: 82, y: 92, r: 78, color: 'rgba(16, 185, 129, 0.52)' },
      { x: 185, y: 146, r: 86, color: 'rgba(56, 189, 248, 0.56)' },
      { x: 292, y: 84, r: 74, color: 'rgba(129, 140, 248, 0.48)' },
      { x: 396, y: 152, r: 84, color: 'rgba(52, 211, 153, 0.52)' },
      { x: 468, y: 96, r: 68, color: 'rgba(192, 132, 252, 0.42)' },
      { x: 242, y: 186, r: 64, color: 'rgba(251, 191, 36, 0.34)' },
    ]
    for (const c of clusters) {
      const g = ctx.createRadialGradient(c.x, c.y, 4, c.x, c.y, c.r)
      g.addColorStop(0, c.color)
      g.addColorStop(1, 'rgba(12, 74, 110, 0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2)
      ctx.fill()
    }

    // Subtle latitude & longitude celestial grid
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.2)'
    ctx.lineWidth = 1.2
    for (let y = 32; y < h; y += 32) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(w, y)
      ctx.stroke()
    }
    for (let x = 32; x < w; x += 48) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, h)
      ctx.stroke()
    }

    // Knowledge-domain constellation nodes & connecting edges
    const palette = ['#6ee7b7', '#7dd3fc', '#c4b5fd', '#fde68a', '#f9a8d4', '#5eead4']
    const stars = []
    for (let i = 0; i < 42; i++) {
      const sx = ((i * 89 + 29) % (w - 28)) + 14
      const sy = ((i * 53 + 31) % (h - 56)) + 28
      const sr = 2.6 + (i % 4) * 1.15
      stars.push({ x: sx, y: sy, r: sr, color: palette[i % palette.length] })
    }

    ctx.strokeStyle = 'rgba(224, 242, 254, 0.48)'
    ctx.lineWidth = 1.15
    for (let i = 0; i < stars.length; i++) {
      for (let j = i + 1; j < stars.length; j++) {
        const dx = stars[i].x - stars[j].x
        const dy = stars[i].y - stars[j].y
        if (dx * dx + dy * dy < 5400) {
          ctx.beginPath()
          ctx.moveTo(stars[i].x, stars[i].y)
          ctx.lineTo(stars[j].x, stars[j].y)
          ctx.stroke()
        }
      }
    }

    for (const st of stars) {
      const halo = ctx.createRadialGradient(st.x, st.y, 0.5, st.x, st.y, st.r * 3.1)
      halo.addColorStop(0, '#ffffff')
      halo.addColorStop(0.38, st.color)
      halo.addColorStop(1, 'rgba(255, 255, 255, 0)')
      ctx.fillStyle = halo
      ctx.beginPath()
      ctx.arc(st.x, st.y, st.r * 3.1, 0, Math.PI * 2)
      ctx.fill()
    }

    const tex = new T.CanvasTexture(canvas)
    tex.colorSpace = T.SRGBColorSpace
    return tex
  }

  function createPlanetaryRingTexture(T) {
    const size = 512
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')
    const c = size / 2
    const grad = ctx.createRadialGradient(c, c, size * 0.34, c, c, size * 0.5)
    grad.addColorStop(0.0, 'rgba(16, 185, 129, 0)')
    grad.addColorStop(0.14, 'rgba(52, 211, 153, 0.72)')
    grad.addColorStop(0.32, 'rgba(125, 211, 252, 0.32)')
    grad.addColorStop(0.52, 'rgba(56, 189, 248, 0.78)')
    grad.addColorStop(0.68, 'rgba(167, 139, 250, 0.28)')
    grad.addColorStop(0.84, 'rgba(110, 231, 183, 0.62)')
    grad.addColorStop(1.0, 'rgba(16, 185, 129, 0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, size, size)

    const tex = new T.CanvasTexture(canvas)
    tex.colorSpace = T.SRGBColorSpace
    return tex
  }

  function createMaterials(T) {
    const winCool = createWindowTexture(T, '#89dcff', false)
    const winWarm = createWindowTexture(T, '#ffdfb0', true)
    return {
      white: new T.MeshStandardMaterial({ color: 0xf4f7fb, roughness: 0.42, metalness: 0.06 }),
      creamStone: new T.MeshStandardMaterial({ color: 0xe6d6be, roughness: 0.62, metalness: 0.04 }),
      warmStone: new T.MeshStandardMaterial({ color: 0xd4be9c, roughness: 0.68, metalness: 0.05 }),
      plaza: new T.MeshStandardMaterial({ color: 0xe8eef6, roughness: 0.66, metalness: 0.04 }),
      darkSlate: new T.MeshStandardMaterial({ color: 0x33445d, roughness: 0.55, metalness: 0.18 }),
      timber: new T.MeshStandardMaterial({ color: 0x9d6b43, roughness: 0.64, metalness: 0.05 }),
      silver: new T.MeshStandardMaterial({ color: 0xdce7f5, roughness: 0.25, metalness: 0.68 }),
      lawn: new T.MeshStandardMaterial({ color: 0x52b74a, roughness: 0.85, metalness: 0.0 }),
      glassClear: new T.MeshPhysicalMaterial({
        color: 0xdaf4ff,
        roughness: 0.1,
        metalness: 0.08,
        transmission: 0.42,
        transparent: true,
        opacity: 0.78,
        clearcoat: 0.9,
      }),
      glassBlue: new T.MeshPhysicalMaterial({
        color: 0x38a5f5,
        roughness: 0.14,
        metalness: 0.16,
        transparent: true,
        opacity: 0.82,
        clearcoat: 1.0,
      }),
      glassEmerald: new T.MeshPhysicalMaterial({
        color: 0x34d399,
        roughness: 0.16,
        metalness: 0.12,
        transparent: true,
        opacity: 0.76,
        clearcoat: 0.9,
      }),
      windowCool: new T.MeshStandardMaterial({
        map: winCool,
        emissive: new T.Color(0x52c6ff),
        emissiveMap: winCool,
        emissiveIntensity: 0.18,
        roughness: 0.22,
        metalness: 0.25,
      }),
      windowWarm: new T.MeshStandardMaterial({
        map: winWarm,
        emissive: new T.Color(0xffc97a),
        emissiveMap: winWarm,
        emissiveIntensity: 0.2,
        roughness: 0.28,
        metalness: 0.15,
      }),
      solar: new T.MeshStandardMaterial({
        color: 0x1d4e89,
        emissive: new T.Color(0x0ea5e9),
        emissiveIntensity: 0.14,
        roughness: 0.18,
        metalness: 0.55,
      }),
    }
  }

  function tagPickable(obj, landmarkId) {
    obj.traverse(child => {
      if (child.isMesh) {
        child.userData.landmarkId = landmarkId
        if (!child.userData.noShadow) {
          child.castShadow = true
          child.receiveShadow = true
        }
      }
    })
  }

  function addBeaconRing(T, parent, radius, accentHex) {
    const color = new T.Color(accentHex)
    const ringGeo = new T.RingGeometry(radius * 0.92, radius * 1.06, 64)
    const ringMat = new T.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.45,
      side: T.DoubleSide,
      depthWrite: false,
    })
    const ring = new T.Mesh(ringGeo, ringMat)
    ring.rotation.x = -Math.PI / 2
    ring.position.y = 0.08
    parent.add(ring)

    const pulseGeo = new T.RingGeometry(radius * 0.98, radius * 1.12, 64)
    const pulseMat = new T.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0,
      side: T.DoubleSide,
      depthWrite: false,
    })
    const pulse = new T.Mesh(pulseGeo, pulseMat)
    pulse.rotation.x = -Math.PI / 2
    pulse.position.y = 0.09
    parent.add(pulse)

    return { ring, ringMat, pulse, pulseMat }
  }

  // Build all 9 custom sculptural 3D architectural buildings
  function buildLandmarkModel(T, id, accentHex, mats) {
    const group = new T.Group()
    const accent = new T.Color(accentHex)
    const accentGlowMat = new T.MeshStandardMaterial({
      color: accent,
      emissive: accent,
      emissiveIntensity: 0.75,
      roughness: 0.2,
      metalness: 0.15,
    })
    const animators = []
    let beaconRadius = 3.8

    if (id === 'hub') {
      beaconRadius = 5.6
      // Multi-tiered circular marble plaza
      const step1 = new T.Mesh(new T.CylinderGeometry(5.1, 5.4, 0.28, 64), mats.plaza)
      step1.position.y = 0.14
      group.add(step1)
      const step2 = new T.Mesh(new T.CylinderGeometry(4.2, 4.5, 0.26, 64), mats.white)
      step2.position.y = 0.4
      group.add(step2)

      // Geodesic glass dome + silver structural lattice
      const domeGeo = new T.IcosahedronGeometry(3.25, 2)
      const dome = new T.Mesh(domeGeo, mats.glassClear)
      dome.scale.set(1, 0.82, 1)
      dome.position.y = 1.05
      group.add(dome)

      const lattice = new T.LineSegments(
        new T.EdgesGeometry(domeGeo, 8),
        new T.LineBasicMaterial({ color: 0xe8f6ff, transparent: true, opacity: 0.75 })
      )
      lattice.scale.copy(dome.scale)
      lattice.position.copy(dome.position)
      group.add(lattice)

      // Glowing inner energy core
      const core = new T.Mesh(new T.SphereGeometry(1.15, 24, 24), accentGlowMat)
      core.position.y = 1.55
      group.add(core)

      // 4 white entrance portals
      for (let i = 0; i < 4; i++) {
        const portal = new T.Mesh(new T.BoxGeometry(1.1, 0.9, 1.3), mats.white)
        const a = (i * Math.PI) / 2
        portal.position.set(Math.cos(a) * 3.25, 0.85, Math.sin(a) * 3.25)
        portal.rotation.y = -a
        group.add(portal)
      }

      // Rotating futuristic holographic orbital rings
      const halo1 = new T.Mesh(
        new T.TorusGeometry(4.45, 0.06, 12, 80),
        new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 })
      )
      halo1.rotation.x = Math.PI / 2 + 0.12
      halo1.position.y = 2.0
      group.add(halo1)

      const halo2 = new T.Mesh(
        new T.TorusGeometry(3.9, 0.045, 10, 64),
        new T.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.62 })
      )
      halo2.rotation.x = Math.PI / 2 - 0.18
      halo2.position.y = 2.6
      group.add(halo2)

      animators.push(t => {
        halo1.rotation.z = t * 0.35
        halo2.rotation.z = -t * 0.48
        core.scale.setScalar(1 + Math.sin(t * 2.2) * 0.06)
      })
    } else if (id === 'talent') {
      beaconRadius = 4.3
      // Grand stepped travertine academic hall (崇德学术馆)
      const base = new T.Mesh(new T.BoxGeometry(6.8, 0.36, 5.2), mats.plaza)
      base.position.y = 0.18
      group.add(base)

      // Back main academic hall block
      const back = new T.Mesh(new T.BoxGeometry(6.2, 2.7, 2.1), mats.creamStone)
      back.position.set(0, 1.7, -1.1)
      group.add(back)

      // Glass window ribbon across main hall
      const win = new T.Mesh(new T.BoxGeometry(5.6, 1.8, 0.16), mats.windowWarm)
      win.position.set(0, 1.7, -0.02)
      group.add(win)

      // Two flanking wings
      for (const side of [-1, 1]) {
        const wing = new T.Mesh(new T.BoxGeometry(1.55, 2.2, 3.0), mats.creamStone)
        wing.position.set(side * 2.32, 1.46, 0.65)
        group.add(wing)
        const wingWin = new T.Mesh(new T.BoxGeometry(0.14, 1.4, 2.3), mats.windowWarm)
        wingWin.position.set(side * 1.52, 1.45, 0.65)
        group.add(wingWin)
      }

      // Colonnade pillars along front portico
      for (let i = -2; i <= 2; i++) {
        const col = new T.Mesh(new T.CylinderGeometry(0.12, 0.14, 2.1, 12), mats.white)
        col.position.set(i * 0.72, 1.4, 0.55)
        group.add(col)
      }

      // Roof cornice + glowing skylight atrium
      const roof = new T.Mesh(new T.BoxGeometry(6.5, 0.24, 2.35), mats.white)
      roof.position.set(0, 3.16, -1.1)
      group.add(roof)
      const skylight = new T.Mesh(new T.CylinderGeometry(1.1, 1.35, 0.45, 24), mats.glassClear)
      skylight.position.set(0, 3.48, -1.1)
      group.add(skylight)

      // Stepped front amphitheater stairs
      for (let s = 0; s < 3; s++) {
        const stair = new T.Mesh(new T.BoxGeometry(3.2 - s * 0.2, 0.14, 0.55), mats.warmStone)
        stair.position.set(0, 0.36 + s * 0.14, 2.1 - s * 0.42)
        group.add(stair)
      }
      group.rotation.y = 0.62
    } else if (id === 'problem') {
      beaconRadius = 3.8
      // Sculptural twisting double-helix research tower (双螺旋探索塔)
      const plinth = new T.Mesh(new T.CylinderGeometry(3.2, 3.5, 0.35, 36), mats.plaza)
      plinth.position.y = 0.175
      group.add(plinth)

      const towerGroup = new T.Group()
      group.add(towerGroup)

      // Stacked twisted glass/white floor plates
      const floors = 11
      for (let i = 0; i < floors; i++) {
        const y = 0.58 + i * 0.64
        const twist = i * 0.24
        const taper = 1 - i * 0.025
        const slab = new T.Mesh(new T.CylinderGeometry(1.65 * taper, 1.65 * taper, 0.13, 24), mats.white)
        slab.scale.set(1.18, 1, 0.84)
        slab.position.y = y
        slab.rotation.y = twist
        towerGroup.add(slab)

        if (i < floors - 1) {
          const glass = new T.Mesh(new T.CylinderGeometry(1.48 * taper, 1.5 * taper, 0.52, 20), mats.windowCool)
          glass.scale.set(1.14, 1, 0.82)
          glass.position.y = y + 0.32
          glass.rotation.y = twist + 0.12
          towerGroup.add(glass)
        }
      }

      // Two true 3D external helical structural ribbons
      for (const phase of [0, Math.PI]) {
        const pts = []
        for (let k = 0; k <= 36; k++) {
          const u = k / 36
          const ang = phase + u * Math.PI * 2.2
          const r = 1.92 * (1 - u * 0.18)
          pts.push(new T.Vector3(Math.cos(ang) * r, 0.45 + u * 7.05, Math.sin(ang) * r))
        }
        const curve = new T.CatmullRomCurve3(pts)
        const ribbon = new T.Mesh(new T.TubeGeometry(curve, 52, 0.13, 10, false), mats.white)
        towerGroup.add(ribbon)
      }

      // Glowing violet energy spire core & floating top ring
      const core = new T.Mesh(new T.CylinderGeometry(0.28, 0.36, 7.2, 16), accentGlowMat)
      core.position.y = 4.0
      towerGroup.add(core)

      const crown = new T.Mesh(
        new T.TorusGeometry(1.55, 0.06, 10, 48),
        new T.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.85 })
      )
      crown.rotation.x = Math.PI / 2
      crown.position.y = 7.75
      group.add(crown)

      animators.push(t => {
        crown.position.y = 7.75 + Math.sin(t * 2.1) * 0.18
        crown.rotation.z = t * 0.65
      })
    } else if (id === 'resource') {
      beaconRadius = 4.2
      // Cantilevered glass-cube digital library with rooftop gardens (智汇资源港)
      const plinth = new T.Mesh(new T.BoxGeometry(6.4, 0.34, 6.0), mats.plaza)
      plinth.position.y = 0.17
      group.add(plinth)

      const blocks = [
        { x: -1.4, z: 0.9, w: 2.5, h: 1.9, d: 2.4 },
        { x: 1.2, z: 1.1, w: 2.6, h: 2.7, d: 2.3 },
        { x: -1.1, z: -1.1, w: 2.8, h: 3.4, d: 2.5 },
        { x: 1.1, z: -1.0, w: 2.4, h: 4.8, d: 2.4 },
      ]
      for (const b of blocks) {
        const glassBody = new T.Mesh(new T.BoxGeometry(b.w - 0.16, b.h, b.d - 0.16), mats.windowCool)
        glassBody.position.set(b.x, 0.34 + b.h / 2, b.z)
        group.add(glassBody)

        // Crisp white architectural edge slabs (floor plates)
        const levels = Math.max(2, Math.round(b.h / 1.0))
        for (let lv = 0; lv <= levels; lv++) {
          const plate = new T.Mesh(new T.BoxGeometry(b.w, 0.11, b.d), mats.white)
          plate.position.set(b.x, 0.38 + (lv / levels) * b.h, b.z)
          group.add(plate)
        }

        // Lush rooftop garden terrace
        const lawn = new T.Mesh(new T.BoxGeometry(b.w - 0.35, 0.08, b.d - 0.35), mats.lawn)
        lawn.position.set(b.x, 0.44 + b.h, b.z)
        group.add(lawn)
      }

      // Floating glowing data prism above tallest glass cube
      const prism = new T.Mesh(new T.OctahedronGeometry(0.55, 0), accentGlowMat)
      prism.position.set(1.1, 5.9, -1.0)
      group.add(prism)
      animators.push(t => {
        prism.rotation.y = t * 0.9
        prism.position.y = 5.9 + Math.sin(t * 2.4) * 0.16
      })
      group.rotation.y = -0.45
    } else if (id === 'learning') {
      beaconRadius = 4.6
      // Sweeping crescent learning commons cradling a prominent knowledge-domain planet (星环学习坊)
      const pool = new T.Mesh(new T.CylinderGeometry(3.85, 3.95, 0.16, 44), mats.glassBlue)
      pool.position.y = 0.08
      group.add(pool)
      const rim = new T.Mesh(new T.TorusGeometry(3.9, 0.14, 10, 52), mats.plaza)
      rim.rotation.x = Math.PI / 2
      rim.position.y = 0.16
      group.add(rim)

      // Curved crescent building wings framing the planet from behind
      const segs = 9
      for (let i = 0; i < segs; i++) {
        const a = -1.28 + (i / (segs - 1)) * 2.56
        const r = 3.18
        const bay = new T.Group()
        bay.position.set(Math.cos(a) * r, 0.16, Math.sin(a) * r)
        bay.rotation.y = -a

        const core = new T.Mesh(new T.BoxGeometry(1.08, 2.15, 1.08), mats.windowCool)
        core.position.y = 1.08
        bay.add(core)

        for (const fy of [0.1, 1.08, 2.18]) {
          const deck = new T.Mesh(new T.BoxGeometry(1.24, 0.11, 1.24), mats.white)
          deck.position.y = fy
          bay.add(deck)
        }
        group.add(bay)
      }

      // Celestial projection pedestal at the open heart of the reflecting pool
      const planetCenterX = -0.35
      const pedestalBase = new T.Mesh(new T.CylinderGeometry(1.38, 1.56, 0.24, 36), mats.white)
      pedestalBase.position.set(planetCenterX, 0.26, 0)
      group.add(pedestalBase)
      const pedestalDeck = new T.Mesh(new T.CylinderGeometry(1.06, 1.18, 0.16, 36), mats.darkSlate)
      pedestalDeck.position.set(planetCenterX, 0.44, 0)
      group.add(pedestalDeck)
      const emitterRing = new T.Mesh(new T.TorusGeometry(0.92, 0.065, 10, 44), accentGlowMat)
      emitterRing.rotation.x = Math.PI / 2
      emitterRing.position.set(planetCenterX, 0.54, 0)
      group.add(emitterRing)

      // Sleek walkway linking the crescent commons to the central planet pedestal
      const walkway = new T.Mesh(new T.BoxGeometry(2.4, 0.14, 0.72), mats.white)
      walkway.position.set(1.45, 0.28, 0)
      group.add(walkway)

      // Subtle holographic projection beam rising from pedestal to planet
      const beam = new T.Mesh(
        new T.CylinderGeometry(1.25, 0.78, 2.4, 28, 1, true),
        new T.MeshBasicMaterial({
          color: 0x34d399,
          transparent: true,
          opacity: 0.14,
          side: T.DoubleSide,
          blending: T.AdditiveBlending,
          depthWrite: false,
        })
      )
      beam.position.set(planetCenterX, 1.75, 0)
      beam.userData.noShadow = true
      group.add(beam)

      // Hero 3D Knowledge-Domain Planet sculpture (知识领域星球)
      const planetGroup = new T.Group()
      planetGroup.position.set(planetCenterX, 3.65, 0)

      const planetTex = createKnowledgePlanetTexture(T)
      const planetMat = new T.MeshStandardMaterial({
        map: planetTex,
        emissive: new T.Color(0xffffff),
        emissiveMap: planetTex,
        emissiveIntensity: 0.92,
        roughness: 0.26,
        metalness: 0.14,
      })

      // Tilted axial assembly for the planet globe + star-chart lattice
      const planetAxis = new T.Group()
      planetAxis.rotation.z = 0.24
      planetAxis.rotation.x = 0.14

      const planetCore = new T.Mesh(new T.SphereGeometry(1.42, 36, 28), planetMat)
      planetAxis.add(planetCore)

      // Luminous atmosphere halo shell
      const atmosphere = new T.Mesh(
        new T.SphereGeometry(1.56, 32, 24),
        new T.MeshBasicMaterial({
          color: 0x38e8c6,
          transparent: true,
          opacity: 0.2,
          blending: T.AdditiveBlending,
          depthWrite: false,
        })
      )
      atmosphere.userData.noShadow = true
      planetAxis.add(atmosphere)

      // Geodesic constellation wireframe echoing the knowledge-domain star chart
      const starGeo = new T.IcosahedronGeometry(1.6, 1)
      const starLattice = new T.LineSegments(
        new T.EdgesGeometry(starGeo, 1),
        new T.LineBasicMaterial({ color: 0x99f6e4, transparent: true, opacity: 0.52 })
      )
      planetAxis.add(starLattice)
      planetGroup.add(planetAxis)

      // Primary tilted planetary ring disc + crisp glowing orbital tracks (星环)
      const ringSystem = new T.Group()
      ringSystem.rotation.set(0.38, 0.18, -0.26)

      const ringDisc = new T.Mesh(
        new T.RingGeometry(1.9, 2.78, 72),
        new T.MeshBasicMaterial({
          map: createPlanetaryRingTexture(T),
          transparent: true,
          opacity: 0.88,
          side: T.DoubleSide,
          blending: T.AdditiveBlending,
          depthWrite: false,
        })
      )
      ringDisc.rotation.x = Math.PI / 2
      ringDisc.userData.noShadow = true
      ringSystem.add(ringDisc)

      const innerTrack = new T.Mesh(
        new T.TorusGeometry(2.04, 0.045, 10, 64),
        new T.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.88 })
      )
      innerTrack.rotation.x = Math.PI / 2
      innerTrack.userData.noShadow = true
      ringSystem.add(innerTrack)

      const outerTrack = new T.Mesh(
        new T.TorusGeometry(2.64, 0.038, 10, 64),
        new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.82 })
      )
      outerTrack.rotation.x = Math.PI / 2
      outerTrack.userData.noShadow = true
      ringSystem.add(outerTrack)

      // Orbiting multi-color knowledge-domain satellites along the planetary ring
      const ringSatellites = []
      const satSpecs = [
        { radius: 2.28, size: 0.21, color: 0x34d399, speed: 0.62, phase: 0.2, ringed: true },
        { radius: 2.52, size: 0.17, color: 0x38bdf8, speed: 0.48, phase: 1.9, ringed: false },
        { radius: 2.12, size: 0.15, color: 0xfbbf24, speed: 0.78, phase: 3.4, ringed: false },
        { radius: 2.68, size: 0.18, color: 0xa78bfa, speed: 0.42, phase: 4.9, ringed: false },
      ]
      for (const spec of satSpecs) {
        const satGroup = new T.Group()
        const satMat = new T.MeshStandardMaterial({
          color: spec.color,
          emissive: new T.Color(spec.color),
          emissiveIntensity: 0.95,
          roughness: 0.2,
          metalness: 0.1,
        })
        const satMesh = new T.Mesh(new T.SphereGeometry(spec.size, 14, 12), satMat)
        satGroup.add(satMesh)
        if (spec.ringed) {
          const miniRing = new T.Mesh(
            new T.TorusGeometry(spec.size * 1.75, 0.024, 8, 28),
            new T.MeshBasicMaterial({ color: 0xa7f3d0, transparent: true, opacity: 0.85 })
          )
          miniRing.rotation.set(Math.PI / 2 - 0.35, 0.2, 0)
          miniRing.userData.noShadow = true
          satGroup.add(miniRing)
        }
        ringSystem.add(satGroup)
        ringSatellites.push({ group: satGroup, ...spec })
      }
      planetGroup.add(ringSystem)

      // Secondary inclined cross-orbit with twin knowledge-point nodes
      const crossOrbit = new T.Group()
      crossOrbit.rotation.set(-0.62, 0.4, 0.52)
      const crossTrack = new T.Mesh(
        new T.TorusGeometry(2.2, 0.036, 10, 60),
        new T.MeshBasicMaterial({ color: 0xa78bfa, transparent: true, opacity: 0.72 })
      )
      crossTrack.rotation.x = Math.PI / 2
      crossTrack.userData.noShadow = true
      crossOrbit.add(crossTrack)

      const crossNodes = [
        { color: 0xf472b6, size: 0.14, phase: 0.6 },
        { color: 0x67e8f9, size: 0.15, phase: 3.74 },
      ].map(item => {
        const mesh = new T.Mesh(
          new T.SphereGeometry(item.size, 12, 10),
          new T.MeshStandardMaterial({
            color: item.color,
            emissive: new T.Color(item.color),
            emissiveIntensity: 0.95,
            roughness: 0.2,
          })
        )
        crossOrbit.add(mesh)
        return { mesh, phase: item.phase }
      })
      planetGroup.add(crossOrbit)

      group.add(planetGroup)
      animators.push(t => {
        planetCore.rotation.y = t * 0.42
        starLattice.rotation.y = -t * 0.2
        planetGroup.position.y = 3.65 + Math.sin(t * 1.65) * 0.14
        ringSystem.rotation.y = 0.18 + Math.sin(t * 0.45) * 0.08
        for (const sat of ringSatellites) {
          const ang = t * sat.speed + sat.phase
          sat.group.position.set(Math.cos(ang) * sat.radius, 0, Math.sin(ang) * sat.radius)
        }
        for (const node of crossNodes) {
          const ang = -t * 0.66 + node.phase
          node.mesh.position.set(Math.cos(ang) * 2.2, 0, Math.sin(ang) * 2.2)
        }
      })
      group.rotation.y = Math.PI
    } else if (id === 'industry') {
      beaconRadius = 4.6
      // Clean-tech bio-manufacturing park: 3 biodomes + solar R&D wing (生物智造园)
      const plinth = new T.Mesh(new T.CylinderGeometry(4.4, 4.6, 0.3, 40), mats.plaza)
      plinth.position.y = 0.15
      group.add(plinth)

      // 3 glistening spherical biodomes
      const domes = [
        { x: -1.45, z: -0.95, r: 1.42 },
        { x: -1.55, z: 1.35, r: 1.18 },
        { x: 0.55, z: 0.15, r: 1.25 },
      ]
      for (const d of domes) {
        const ringBase = new T.Mesh(new T.CylinderGeometry(d.r * 1.02, d.r * 1.06, 0.28, 24), mats.white)
        ringBase.position.set(d.x, 0.42, d.z)
        group.add(ringBase)

        const sphere = new T.Mesh(new T.SphereGeometry(d.r, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.56), mats.glassClear)
        sphere.position.set(d.x, 0.42, d.z)
        group.add(sphere)

        const inner = new T.Mesh(new T.CylinderGeometry(d.r * 0.42, d.r * 0.42, d.r * 0.85, 16), accentGlowMat)
        inner.position.set(d.x, 0.42 + d.r * 0.42, d.z)
        group.add(inner)
      }

      // Clean-tech transfer pipeline between biodomes
      const pipeCurve = new T.CatmullRomCurve3([
        new T.Vector3(-1.45, 0.85, -0.95),
        new T.Vector3(0.55, 1.0, 0.15),
        new T.Vector3(-1.55, 0.85, 1.35),
      ])
      group.add(new T.Mesh(new T.TubeGeometry(pipeCurve, 28, 0.14, 10, false), mats.silver))

      // L-shaped white R&D wing + tilted solar glass roof
      const lab = new T.Mesh(new T.BoxGeometry(1.75, 2.2, 4.4), mats.white)
      lab.position.set(2.35, 1.4, 0.1)
      group.add(lab)
      const labWin = new T.Mesh(new T.BoxGeometry(0.14, 1.45, 3.8), mats.windowCool)
      labWin.position.set(1.45, 1.4, 0.1)
      group.add(labWin)

      const solar = new T.Mesh(new T.BoxGeometry(2.1, 0.12, 3.8), mats.solar)
      solar.position.set(2.35, 2.75, 0.1)
      solar.rotation.z = 0.22
      group.add(solar)
    } else if (id === 'literacy') {
      beaconRadius = 4.2
      // Serene lotus pond + modern timber-and-glass cultural pavilion (青莲素养轩)
      const pond = new T.Mesh(new T.CylinderGeometry(3.85, 4.0, 0.14, 36), mats.glassEmerald)
      pond.position.y = 0.07
      group.add(pond)

      const deck = new T.Mesh(new T.BoxGeometry(4.2, 0.24, 2.8), mats.timber)
      deck.position.set(0, 0.22, 0)
      group.add(deck)

      // Timber bridge approaching pavilion
      const footbridge = new T.Mesh(new T.BoxGeometry(1.1, 0.12, 2.1), mats.timber)
      footbridge.position.set(0, 0.2, 2.15)
      group.add(footbridge)

      // Warm glowing cultural hall interior
      const hall = new T.Mesh(new T.BoxGeometry(3.2, 1.75, 2.0), mats.windowWarm)
      hall.position.set(0, 1.2, 0)
      group.add(hall)

      // Warm timber corner pillars
      for (const px of [-1.75, 0, 1.75]) {
        for (const pz of [-1.15, 1.15]) {
          const post = new T.Mesh(new T.CylinderGeometry(0.08, 0.09, 1.9, 8), mats.timber)
          post.position.set(px, 1.25, pz)
          group.add(post)
        }
      }

      // Sweeping double-tiered pavilion roof
      const eave1 = new T.Mesh(new T.BoxGeometry(4.6, 0.16, 3.2), mats.timber)
      eave1.position.set(0, 2.22, 0)
      group.add(eave1)
      const ridge = new T.Mesh(new T.ConeGeometry(2.45, 1.15, 4), mats.darkSlate)
      ridge.rotation.y = Math.PI / 4
      ridge.scale.set(1.22, 1, 0.84)
      ridge.position.set(0, 2.86, 0)
      group.add(ridge)

      // Miniature floating lotus pads & blossoms
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.3
        const r = 2.6 + (i % 2) * 0.55
        const pad = new T.Mesh(new T.CylinderGeometry(0.32, 0.32, 0.04, 12), mats.lawn)
        pad.position.set(Math.cos(a) * r, 0.16, Math.sin(a) * r)
        group.add(pad)
        if (i % 2 === 0) {
          const lotus = new T.Mesh(new T.SphereGeometry(0.12, 10, 8), accentGlowMat)
          lotus.position.set(Math.cos(a) * r, 0.24, Math.sin(a) * r)
          group.add(lotus)
        }
      }
      group.rotation.y = 0.45
    } else if (id === 'sharing') {
      beaconRadius = 4.3
      // Circular open amphitheater & water-exchange ring bridge (水韵共享桥)
      const water = new T.Mesh(new T.CylinderGeometry(3.8, 3.9, 0.14, 40), mats.glassBlue)
      water.position.y = 0.07
      group.add(water)

      // Sculptural white circular ring bridge elevated over water
      const ringDeck = new T.Mesh(new T.TorusGeometry(2.85, 0.42, 14, 56), mats.white)
      ringDeck.rotation.x = Math.PI / 2
      ringDeck.scale.set(1, 1, 0.48)
      ringDeck.position.y = 0.72
      group.add(ringDeck)

      // Twin crossing glass-and-white collaboration arches
      for (const rot of [0.55, -0.55]) {
        const arch = new T.Mesh(new T.TorusGeometry(2.85, 0.16, 12, 48, Math.PI), mats.white)
        arch.position.y = 0.72
        arch.rotation.y = rot
        group.add(arch)
      }

      // Glowing open-sharing nexus sphere floating at the center of the arches
      const nexus = new T.Mesh(new T.IcosahedronGeometry(0.58, 1), accentGlowMat)
      nexus.position.y = 1.95
      group.add(nexus)

      // Support piers
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2
        const pier = new T.Mesh(new T.CylinderGeometry(0.16, 0.2, 0.75, 10), mats.plaza)
        pier.position.set(Math.cos(a) * 2.85, 0.36, Math.sin(a) * 2.85)
        group.add(pier)
      }

      animators.push(t => {
        nexus.rotation.y = t * 0.7
        nexus.position.y = 1.95 + Math.sin(t * 2.3) * 0.18
      })
    } else if (id === 'decision') {
      beaconRadius = 4.1
      // Crystalline faceted sky-blue observatory with live 3D data core (晶穹决策台)
      const plaza = new T.Mesh(new T.CylinderGeometry(3.6, 3.9, 0.34, 8), mats.plaza)
      plaza.position.y = 0.17
      group.add(plaza)
      const innerDeck = new T.Mesh(new T.CylinderGeometry(2.75, 2.95, 0.24, 8), mats.darkSlate)
      innerDeck.position.y = 0.42
      group.add(innerDeck)

      // Faceted crystalline dome
      const crystalGeo = new T.IcosahedronGeometry(2.55, 1)
      const crystal = new T.Mesh(crystalGeo, mats.glassBlue)
      crystal.position.y = 1.65
      crystal.scale.set(1, 0.92, 1)
      group.add(crystal)

      const frame = new T.LineSegments(
        new T.EdgesGeometry(crystalGeo, 1),
        new T.LineBasicMaterial({ color: 0xdcf4ff, transparent: true, opacity: 0.85 })
      )
      frame.position.copy(crystal.position)
      frame.scale.copy(crystal.scale)
      group.add(frame)

      // Animated 3D holographic KPI bar cluster inside the crystal dome
      const bars = []
      const barPositions = [
        [-0.55, -0.45, 1.3],
        [0.55, -0.45, 1.85],
        [-0.55, 0.45, 1.6],
        [0.55, 0.45, 2.25],
        [0, 0, 2.65],
      ]
      for (const [bx, bz, bh] of barPositions) {
        const bar = new T.Mesh(new T.BoxGeometry(0.32, bh, 0.32), accentGlowMat)
        bar.position.set(bx, 0.55 + bh / 2, bz)
        group.add(bar)
        bars.push({ mesh: bar, baseH: bh })
      }

      animators.push(t => {
        bars.forEach((b, idx) => {
          const s = 0.86 + Math.sin(t * 2.2 + idx * 1.1) * 0.18
          b.mesh.scale.y = s
          b.mesh.position.y = 0.55 + (b.baseH * s) / 2
        })
      })
    }

    const beacon = addBeaconRing(T, group, beaconRadius, accentHex)
    tagPickable(group, id)

    return {
      id,
      group,
      beacon,
      accentGlowMat,
      animate: (t, isFocused, isHovered) => {
        animators.forEach(fn => fn(t))
        const active = isFocused || isHovered
        beacon.ringMat.opacity = active ? 0.92 : 0.34
        const wave = (t * (active ? 0.95 : 0.42)) % 1
        beacon.pulse.scale.setScalar(1 + wave * (active ? 0.48 : 0.22))
        beacon.pulseMat.opacity = (1 - wave) * (active ? 0.68 : 0.2)
      },
    }
  }

  function buildIslandAndTrees(T, scene, mats, visibleCoords = LANDMARK_COORDS) {
    const world = new T.Group()
    scene.add(world)

    // Layered floating diorama island base
    const groundTex = createGroundTexture(T, visibleCoords)
    const topDisk = new T.Mesh(
      new T.CylinderGeometry(25.6, 25.0, 0.7, 72),
      new T.MeshStandardMaterial({ map: groundTex, roughness: 0.86, metalness: 0.02 })
    )
    topDisk.position.y = -0.35
    topDisk.receiveShadow = true
    world.add(topDisk)

    const stoneRim = new T.Mesh(
      new T.CylinderGeometry(25.1, 23.2, 1.9, 72),
      mats.warmStone
    )
    stoneRim.position.y = -1.65
    stoneRim.receiveShadow = true
    world.add(stoneRim)

    const underPlinth = new T.Mesh(
      new T.CylinderGeometry(22.6, 17.8, 1.8, 48),
      mats.darkSlate
    )
    underPlinth.position.y = -3.4
    world.add(underPlinth)

    // Floating island atmospheric energy rim below pedestal
    const floatRing = new T.Mesh(
      new T.TorusGeometry(20.6, 0.14, 12, 72),
      new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.32 })
    )
    floatRing.rotation.x = Math.PI / 2
    floatRing.position.y = -3.2
    world.add(floatRing)

    // Central circular turquoise moat
    const waterTex = createWaterTexture(T)
    const waterMat = new T.MeshPhysicalMaterial({
      map: waterTex,
      color: 0x26c6da,
      roughness: 0.12,
      metalness: 0.1,
      transparent: true,
      opacity: 0.88,
      clearcoat: 1.0,
    })
    const moat = new T.Mesh(new T.RingGeometry(5.85, 8.65, 72), waterMat)
    moat.rotation.x = -Math.PI / 2
    moat.position.y = 0.03
    moat.receiveShadow = true
    world.add(moat)

    // Arched white pedestrian bridges crossing the central moat
    for (const [id, coord] of Object.entries(visibleCoords)) {
      if (id === 'hub') continue
      const ang = Math.atan2(coord.z, coord.x)
      const bridge = new T.Mesh(new T.BoxGeometry(3.2, 0.18, 0.92), mats.white)
      bridge.position.set(Math.cos(ang) * 7.25, 0.16, Math.sin(ang) * 7.25)
      bridge.rotation.y = -ang
      bridge.castShadow = true
      bridge.receiveShadow = true
      world.add(bridge)
    }

    // Instanced sculpted miniature park trees (avoiding buildings, moat, and walkways)
    const treePositions = []
    let seed = 4217
    const rand = () => {
      seed = (seed * 16807) % 2147483647
      return (seed - 1) / 2147483646
    }
    const landmarkList = Object.values(visibleCoords)
    for (let attempt = 0; attempt < 900 && treePositions.length < 155; attempt++) {
      const a = rand() * Math.PI * 2
      const r = 9.2 + rand() * 14.5
      const tx = Math.cos(a) * r
      const tz = Math.sin(a) * r
      if (Math.abs(r - 10.6) < 1.15) continue // keep ring road clear
      let blocked = false
      for (const lm of landmarkList) {
        if (Math.hypot(tx - lm.x, tz - lm.z) < 5.05) {
          blocked = true
          break
        }
      }
      if (blocked) continue
      // Keep radial walkways clear
      for (const [id, lm] of Object.entries(visibleCoords)) {
        if (id === 'hub') continue
        const len = Math.hypot(lm.x, lm.z)
        const dot = (tx * lm.x + tz * lm.z) / len
        if (dot > 0 && dot < len) {
          const perp = Math.abs(tx * lm.z - tz * lm.x) / len
          if (perp < 1.35) {
            blocked = true
            break
          }
        }
      }
      if (blocked) continue
      treePositions.push({ x: tx, z: tz, scale: 0.68 + rand() * 0.65, shade: rand() })
    }

    const trunkGeo = new T.CylinderGeometry(0.08, 0.12, 0.72, 6)
    const trunkMat = new T.MeshStandardMaterial({ color: 0x7b5539, roughness: 0.9 })
    const canopyGeo = new T.IcosahedronGeometry(0.62, 1)
    const canopyMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78 })

    const trunks = new T.InstancedMesh(trunkGeo, trunkMat, treePositions.length)
    const canopies = new T.InstancedMesh(canopyGeo, canopyMat, treePositions.length)
    trunks.castShadow = true
    canopies.castShadow = true
    canopies.receiveShadow = true

    const dummy = new T.Object3D()
    const col = new T.Color()
    const foliagePalette = [0x2e8b47, 0x3da34d, 0x52b755, 0x67c45e, 0x26794a]

    treePositions.forEach((tp, idx) => {
      dummy.position.set(tp.x, 0.35 * tp.scale, tp.z)
      dummy.scale.setScalar(tp.scale)
      dummy.rotation.set(0, tp.shade * Math.PI * 2, 0)
      dummy.updateMatrix()
      trunks.setMatrixAt(idx, dummy.matrix)

      dummy.position.set(tp.x, 0.92 * tp.scale, tp.z)
      dummy.scale.set(tp.scale, tp.scale * (0.95 + (idx % 3) * 0.14), tp.scale)
      dummy.updateMatrix()
      canopies.setMatrixAt(idx, dummy.matrix)

      col.setHex(foliagePalette[idx % foliagePalette.length])
      canopies.setColorAt(idx, col)
    })
    trunks.instanceMatrix.needsUpdate = true
    canopies.instanceMatrix.needsUpdate = true
    if (canopies.instanceColor) canopies.instanceColor.needsUpdate = true
    world.add(trunks)
    world.add(canopies)

    // Warm pathway bollards around the ring road (glow softly in twilight)
    const lampGeo = new T.SphereGeometry(0.11, 8, 8)
    const lampMat = new T.MeshBasicMaterial({ color: 0xffe4a8 })
    const lamps = new T.InstancedMesh(lampGeo, lampMat, 24)
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2
      dummy.position.set(Math.cos(a) * 9.5, 0.42, Math.sin(a) * 9.5)
      dummy.scale.setScalar(1)
      dummy.rotation.set(0, 0, 0)
      dummy.updateMatrix()
      lamps.setMatrixAt(i, dummy.matrix)
    }
    lamps.instanceMatrix.needsUpdate = true
    world.add(lamps)

    // Two gentle white autonomous water shuttles cruising the circular canal
    const boats = []
    for (let b = 0; b < 2; b++) {
      const boat = new T.Mesh(new T.BoxGeometry(0.7, 0.18, 0.34), mats.white)
      boat.castShadow = true
      world.add(boat)
      boats.push({ mesh: boat, offset: b * Math.PI })
    }

    return {
      world,
      waterTex,
      floatRing,
      lampMat,
      animate: t => {
        waterTex.rotation = t * 0.03
        boats.forEach((b, i) => {
          const ang = b.offset + t * (i === 0 ? 0.14 : -0.11)
          const r = i === 0 ? 6.8 : 7.8
          b.mesh.position.set(Math.cos(ang) * r, 0.12, Math.sin(ang) * r)
          b.mesh.rotation.y = -ang + Math.PI / 2
        })
      },
    }
  }

  function buildVolumetricArcs(T, scene, edges, landmarkById, activeCoords = LANDMARK_COORDS) {
    const group = new T.Group()
    scene.add(group)
    const arcItems = []

    for (const edge of edges) {
      const a = activeCoords[edge.from]
      const b = activeCoords[edge.to]
      if (!a || !b) continue
      const dist = Math.hypot(a.x - b.x, a.z - b.z)
      const peak = edge.isHubEdge ? 3.8 + dist * 0.12 : 4.8 + dist * 0.16
      const start = new T.Vector3(a.x, 1.35, a.z)
      const mid = new T.Vector3((a.x + b.x) / 2, peak, (a.z + b.z) / 2)
      const end = new T.Vector3(b.x, 1.35, b.z)
      const curve = new T.CatmullRomCurve3([start, mid, end])

      const accent = landmarkById.get(edge.to)?.accent || landmarkById.get(edge.from)?.accent || '#38bdf8'
      const mat = new T.MeshBasicMaterial({
        color: new T.Color(accent),
        transparent: true,
        opacity: edge.isHubEdge ? 0.24 : 0.1,
        depthWrite: false,
      })
      const tube = new T.Mesh(new T.TubeGeometry(curve, 32, edge.isHubEdge ? 0.055 : 0.04, 6, false), mat)
      group.add(tube)

      const pulseMat = new T.MeshBasicMaterial({
        color: new T.Color(accent),
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
      const pulse = new T.Mesh(new T.SphereGeometry(0.18, 10, 10), pulseMat)
      group.add(pulse)

      arcItems.push({
        from: edge.from,
        to: edge.to,
        isHubEdge: edge.isHubEdge,
        curve,
        tube,
        mat,
        pulse,
        pulseMat,
        phase: Math.random(),
        highlighted: false,
      })
    }

    return {
      group,
      items: arcItems,
      updateState(focusId, visible) {
        group.visible = visible
        for (const item of arcItems) {
          item.highlighted = Boolean(focusId) && (item.from === focusId || item.to === focusId)
          if (item.highlighted) {
            item.mat.opacity = 0.85
            item.pulseMat.opacity = 0.96
          } else if (focusId) {
            item.mat.opacity = 0.04
            item.pulseMat.opacity = 0
          } else {
            item.mat.opacity = item.isHubEdge ? 0.24 : 0.08
            item.pulseMat.opacity = item.isHubEdge ? 0.45 : 0
          }
        }
      },
      animate(t) {
        if (!group.visible) return
        for (const item of arcItems) {
          if (item.pulseMat.opacity <= 0.01) continue
          const speed = item.highlighted ? 0.42 : 0.16
          const u = (t * speed + item.phase) % 1
          item.curve.getPointAt(u, item.pulse.position)
        }
      },
    }
  }

  function nextPaintFrame() {
    return new Promise(resolve => {
      if (typeof root.requestAnimationFrame === 'function') {
        root.requestAnimationFrame(() => resolve())
      } else {
        setTimeout(resolve, 16)
      }
    })
  }

  class SpatialCampus3DEngine {
    constructor(T, canvasHost, options) {
      this.T = T
      this.canvasHost = canvasHost
      this.landmarks = options.landmarks || []
      this.landmarkById = new Map(this.landmarks.map(l => [l.id, l]))
      this.edges = options.edges || []
      this.onHover = options.onHover || (() => {})
      this.onSelect = options.onSelect || (() => {})
      this.onDoubleSelect = options.onDoubleSelect || (() => {})
      this.onProjectLabels = options.onProjectLabels || (() => {})
      this.onZoomChange = options.onZoomChange || (() => {})
      this.onFirstFrame = options.onFirstFrame || null

      this.isDark = options.isDark !== false
      this.autoOrbit = false
      this.showLinks = true
      this.selectedId = null
      this.hoveredId = null
      this.paused = false
      this.destroyed = false
      this._firstFrameRendered = false
      this._flight = null

      // Spherical orbit camera state (current + smoothly damped target)
      this.cam = { theta: 0.38, phi: 0.84, radius: 60, tx: 0, ty: 1.8, tz: -2.2 }
      this.goal = { theta: 0.28, phi: 0.80, radius: 52, tx: 0, ty: 1.8, tz: -2.2 }

      this.initScene()
      this.bindControls()
      this.resize()
      this.applyTheme(this.isDark)
      this.lastTime = performance.now()
      if (!options.deferStart) {
        this.start()
      }
    }

    start() {
      if (this.destroyed || this.paused || this._raf) return
      this.lastTime = performance.now()
      this.loop()
    }

    setPaused(paused) {
      const next = Boolean(paused)
      if (this.paused === next) return
      this.paused = next
      if (next) {
        if (this._raf) {
          cancelAnimationFrame(this._raf)
          this._raf = null
        }
      } else {
        this.start()
      }
    }

    initScene() {
      const T = this.T
      this.scene = new T.Scene()
      this.camera = new T.PerspectiveCamera(40, 16 / 9, 0.5, 360)

      this.renderer = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' })
      this.renderer.setPixelRatio(Math.min(root.devicePixelRatio || 1, 2))
      this.renderer.shadowMap.enabled = true
      this.renderer.shadowMap.type = T.PCFSoftShadowMap
      this.renderer.toneMapping = T.ACESFilmicToneMapping
      this.renderer.toneMappingExposure = 1.08
      this.renderer.outputColorSpace = T.SRGBColorSpace
      this.renderer.domElement.className = 'flc-sp-canvas'
      this.canvasHost.appendChild(this.renderer.domElement)

      // Lights
      this.hemi = new T.HemisphereLight(0xdff3ff, 0x457d4a, 0.95)
      this.scene.add(this.hemi)

      this.sun = new T.DirectionalLight(0xfff5e4, 1.85)
      this.sun.position.set(24, 34, 18)
      this.sun.castShadow = true
      this.sun.shadow.mapSize.width = 2048
      this.sun.shadow.mapSize.height = 2048
      this.sun.shadow.camera.near = 6
      this.sun.shadow.camera.far = 96
      const d = 30
      this.sun.shadow.camera.left = -d
      this.sun.shadow.camera.right = d
      this.sun.shadow.camera.top = d
      this.sun.shadow.camera.bottom = -d
      this.sun.shadow.bias = -0.0004
      this.scene.add(this.sun)

      this.fillLight = new T.DirectionalLight(0x7cc8ff, 0.45)
      this.fillLight.position.set(-22, 16, -18)
      this.scene.add(this.fillLight)

      this.hubLight = new T.PointLight(0x38bdf8, 1.4, 24)
      this.hubLight.position.set(0, 4.5, 0)
      this.scene.add(this.hubLight)

      // Distant twilight celestial starfield (visible in dark theme; follows camera so stars never pass near lens)
      const starPts = []
      for (let i = 0; i < 320; i++) {
        const u = Math.random() * 2 - 1
        const theta = Math.random() * Math.PI * 2
        const sinTheta = Math.sqrt(Math.max(0, 1 - u * u))
        const r = 165 + Math.random() * 55
        starPts.push(
          r * sinTheta * Math.cos(theta),
          r * u,
          r * sinTheta * Math.sin(theta)
        )
      }
      const starGeo = new T.BufferGeometry()
      starGeo.setAttribute('position', new T.Float32BufferAttribute(starPts, 3))
      this.starTex = createStarTexture(T)
      this.starMat = new T.PointsMaterial({
        color: 0xcbe3ff,
        map: this.starTex,
        size: 1.55,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        fog: false,
        blending: T.AdditiveBlending,
      })
      this.stars = new T.Points(starGeo, this.starMat)
      this.stars.frustumCulled = false
      this.scene.add(this.stars)

      // Materials & world terrain
      this.mats = createMaterials(T)
      this.activeCoords = computeLandmarkCoords(this.landmarks)
      this.island = buildIslandAndTrees(T, this.scene, this.mats, this.activeCoords)

      // Sculptural landmark buildings
      this.models = new Map()
      for (const lm of this.landmarks) {
        const coord = this.activeCoords[lm.id]
        if (!coord) continue
        const model = buildLandmarkModel(T, lm.id, lm.accent, this.mats)
        model.group.position.set(coord.x, 0, coord.z)
        if (coord.angleDelta) {
          model.group.rotation.y -= coord.angleDelta
        }
        this.scene.add(model.group)
        this.models.set(lm.id, { ...model, coord })
      }

      // 3D Volumetric Data-Flow Arcs
      this.arcs = buildVolumetricArcs(T, this.scene, this.edges, this.landmarkById, this.activeCoords)
      this.raycaster = new T.Raycaster()
      this.pointerNdc = new T.Vector2()
    }

    applyTheme(isDark) {
      const T = this.T
      this.isDark = Boolean(isDark)
      if (this.isDark) {
        this.scene.background = new T.Color(0x09152b)
        this.scene.fog = new T.FogExp2(0x09152b, 0.0082)
        this.hemi.color.setHex(0x6ea8fe)
        this.hemi.groundColor.setHex(0x16293d)
        this.hemi.intensity = 0.72
        this.sun.color.setHex(0xbad6ff)
        this.sun.intensity = 1.15
        this.fillLight.color.setHex(0x38bdf8)
        this.fillLight.intensity = 0.65
        this.hubLight.intensity = 2.6
        this.mats.windowCool.emissiveIntensity = 0.85
        this.mats.windowWarm.emissiveIntensity = 0.95
        this.island.lampMat.color.setHex(0xffda85)
        this.stars.visible = true
        this.renderer.toneMappingExposure = 1.05
      } else {
        this.scene.background = new T.Color(0xd7eef8)
        this.scene.fog = new T.FogExp2(0xd7eef8, 0.0066)
        this.hemi.color.setHex(0xf0f9ff)
        this.hemi.groundColor.setHex(0x63a65f)
        this.hemi.intensity = 1.08
        this.sun.color.setHex(0xfff6e5)
        this.sun.intensity = 2.05
        this.fillLight.color.setHex(0x9bd7ff)
        this.fillLight.intensity = 0.45
        this.hubLight.intensity = 0.85
        this.mats.windowCool.emissiveIntensity = 0.16
        this.mats.windowWarm.emissiveIntensity = 0.18
        this.island.lampMat.color.setHex(0xffffff)
        this.stars.visible = false
        this.renderer.toneMappingExposure = 1.1
      }
    }

    bindControls() {
      const dom = this.renderer.domElement
      this._drag = null

      dom.addEventListener('contextmenu', e => e.preventDefault())

      dom.addEventListener('pointerdown', e => {
        if (e.button !== 0 && e.button !== 2) return
        this.autoOrbit = false
        this._flight = null
        this._drag = {
          mode: e.button === 2 || e.shiftKey ? 'pan' : 'orbit',
          startX: e.clientX,
          startY: e.clientY,
          lastX: e.clientX,
          lastY: e.clientY,
          moved: false,
        }
        dom.setPointerCapture?.(e.pointerId)
        dom.classList.add('is-dragging')
      })

      dom.addEventListener('pointermove', e => {
        if (this._drag) {
          const dx = e.clientX - this._drag.lastX
          const dy = e.clientY - this._drag.lastY
          if (Math.hypot(e.clientX - this._drag.startX, e.clientY - this._drag.startY) > 4) {
            this._drag.moved = true
          }
          this._drag.lastX = e.clientX
          this._drag.lastY = e.clientY

          if (this._drag.mode === 'orbit') {
            this.goal.theta -= dx * 0.0068
            this.goal.phi = Math.max(0.36, Math.min(1.26, this.goal.phi - dy * 0.0056))
          } else {
            const panScale = this.goal.radius * 0.0014
            const cos = Math.cos(this.goal.theta)
            const sin = Math.sin(this.goal.theta)
            this.goal.tx = Math.max(-18, Math.min(18, this.goal.tx - (dx * cos + dy * sin) * panScale))
            this.goal.tz = Math.max(-18, Math.min(18, this.goal.tz - (-dx * sin + dy * cos) * panScale))
          }
          return
        }

        // Hover raycast on 3D buildings
        const hitId = this.pickLandmark(e.clientX, e.clientY)
        dom.style.cursor = hitId ? 'pointer' : 'grab'
        if (hitId !== this.hoveredId) {
          this.hoveredId = hitId
          this.syncVisualState()
          this.onHover(hitId)
        }
      })

      const endDrag = e => {
        if (!this._drag) return
        const wasMoved = this._drag.moved
        this._drag = null
        dom.classList.remove('is-dragging')
        if (!wasMoved) {
          const hitId = this.pickLandmark(e.clientX, e.clientY)
          this.onSelect(hitId)
        }
      }
      dom.addEventListener('pointerup', endDrag)
      dom.addEventListener('pointercancel', endDrag)

      dom.addEventListener('dblclick', e => {
        const hitId = this.pickLandmark(e.clientX, e.clientY)
        if (hitId) this.onDoubleSelect(hitId)
      })

      dom.addEventListener('wheel', e => {
        e.preventDefault()
        this._flight = null
        const factor = e.deltaY > 0 ? 1.09 : 0.91
        this.setRadius(this.goal.radius * factor)
      }, { passive: false })

      this._ro = new ResizeObserver(() => this.resize())
      this._ro.observe(this.canvasHost)
    }

    pickLandmark(clientX, clientY) {
      const rect = this.renderer.domElement.getBoundingClientRect()
      if (!rect.width || !rect.height) return null
      this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1
      this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1
      this.raycaster.setFromCamera(this.pointerNdc, this.camera)
      const roots = []
      for (const m of this.models.values()) roots.push(m.group)
      const hits = this.raycaster.intersectObjects(roots, true)
      for (const hit of hits) {
        if (hit.object?.userData?.landmarkId) return hit.object.userData.landmarkId
      }
      return null
    }

    resize() {
      if (this.destroyed) return
      const rect = this.canvasHost.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      this.width = rect.width
      this.height = rect.height
      this.camera.aspect = rect.width / rect.height
      this.camera.updateProjectionMatrix()
      this.renderer.setSize(rect.width, rect.height, false)
    }

    setRadius(r) {
      this.goal.radius = Math.max(17, Math.min(68, r))
      this.onZoomChange(this.getZoomPercent())
    }

    getZoomPercent() {
      return Math.round((52 / this.goal.radius) * 100)
    }

    stepZoom(direction) {
      this.setRadius(this.goal.radius * (direction > 0 ? 0.82 : 1.22))
    }

    setPreset(preset) {
      this.autoOrbit = false
      this._flight = null
      if (preset === 'low') {
        this.goal.theta = 0.28
        this.goal.phi = 1.14
        this.goal.radius = 42
        this.goal.tx = 0
        this.goal.ty = 2.2
        this.goal.tz = -1.6
      } else {
        this.goal.theta = 0.28
        this.goal.phi = 0.80
        this.goal.radius = 52
        this.goal.tx = 0
        this.goal.ty = 1.8
        this.goal.tz = -2.2
      }
      this.onZoomChange(this.getZoomPercent())
    }

    setAutoOrbit(enabled) {
      this.autoOrbit = Boolean(enabled)
    }

    setState({ selectedId, hoveredId, showLinks }) {
      if (selectedId !== undefined) this.selectedId = selectedId
      if (hoveredId !== undefined) this.hoveredId = hoveredId
      if (showLinks !== undefined) this.showLinks = showLinks
      this.syncVisualState()
    }

    syncVisualState() {
      const focusId = this.hoveredId || this.selectedId
      this.arcs.updateState(focusId, this.showLinks)
    }

    focusLandmark(id) {
      const entry = this.models.get(id)
      if (!entry) return
      this.autoOrbit = false
      this._flight = null
      const { x, z, focusRadius, focusAngle } = entry.coord
      // Offset focus slightly rightward in camera view so the right inspector card doesn't cover the building
      const theta = this._nearestAngle(this.cam.theta, focusAngle)
      const offsetX = Math.cos(theta) * 2.2
      const offsetZ = -Math.sin(theta) * 2.2
      this.goal.theta = theta
      this.goal.phi = 1.02
      this.goal.radius = focusRadius
      this.goal.tx = x + offsetX
      this.goal.ty = 1.4
      this.goal.tz = z + offsetZ
      this.onZoomChange(this.getZoomPercent())
    }

    _nearestAngle(from, to) {
      const twoPi = Math.PI * 2
      let diff = ((to - from + Math.PI) % twoPi + twoPi) % twoPi - Math.PI
      return from + diff
    }

    getProjectedBuildingOrigin(id) {
      const entry = this.models.get(id)
      if (!entry || !this.width || !this.height) return null
      const v = new this.T.Vector3(entry.coord.x, Math.min(entry.coord.labelY * 0.52, 2.6), entry.coord.z)
      v.project(this.camera)
      if (v.z < -1 || v.z > 1) return null
      const rawX = (v.x * 0.5 + 0.5) * this.width
      const rawY = (-v.y * 0.5 + 0.5) * this.height
      return {
        x: Math.max(this.width * 0.14, Math.min(this.width * 0.86, rawX)),
        y: Math.max(this.height * 0.16, Math.min(this.height * 0.84, rawY)),
      }
    }

    transitionTo2DView(durationMs = 440) {
      this.setPaused(false)
      this.autoOrbit = false
      // Align 3D camera to match the exact framing, heading (north-up), and aerial angle of the 2D campus map
      const to = {
        theta: this._nearestAngle(this.cam.theta, 0),
        phi: 0.82,
        radius: 49.5,
        tx: 0,
        ty: 1.2,
        tz: -0.8,
      }
      this._flight = {
        startAt: performance.now(),
        duration: Math.max(220, durationMs),
        from: { ...this.cam },
        to,
        arcRadiusLift: 0,
        arcPhiLift: 0,
        ease: 'apple',
      }
      Object.assign(this.goal, to)
    }

    transitionFrom2DView(preset = 'aerial', focusLandmarkId = null, durationMs = 560, delayMs = 160) {
      this.setPaused(false)
      this.autoOrbit = false
      // Start aligned with the 2D campus map so cross-dissolve has zero perspective jump
      const start = {
        theta: 0,
        phi: 0.82,
        radius: 49.5,
        tx: 0,
        ty: 1.2,
        tz: -0.8,
      }
      Object.assign(this.cam, start)

      let to
      const entry = focusLandmarkId ? this.models.get(focusLandmarkId) : null
      if (entry) {
        const { x, z, focusRadius, focusAngle } = entry.coord
        const theta = this._nearestAngle(start.theta, focusAngle)
        const offsetX = Math.cos(theta) * 2.2
        const offsetZ = -Math.sin(theta) * 2.2
        to = {
          theta,
          phi: 1.02,
          radius: focusRadius,
          tx: x + offsetX,
          ty: 1.4,
          tz: z + offsetZ,
        }
      } else {
        const baseGoal = preset === 'low'
          ? { theta: 0.28, phi: 1.14, radius: 42, tx: 0, ty: 2.2, tz: -1.6 }
          : { theta: 0.28, phi: 0.80, radius: 52, tx: 0, ty: 1.8, tz: -2.2 }
        to = {
          ...baseGoal,
          theta: this._nearestAngle(start.theta, baseGoal.theta),
        }
      }

      this._flight = {
        startAt: performance.now() + Math.max(0, delayMs),
        duration: Math.max(240, durationMs),
        from: { ...start },
        to,
        arcRadiusLift: 0,
        arcPhiLift: 0,
        ease: 'emerge',
      }
      Object.assign(this.goal, to)

      // Render aligned starting frame immediately so cross-dissolve begins seamlessly
      const sinPhi = Math.sin(this.cam.phi)
      this.camera.position.set(
        this.cam.tx + this.cam.radius * sinPhi * Math.sin(this.cam.theta),
        this.cam.ty + this.cam.radius * Math.cos(this.cam.phi),
        this.cam.tz + this.cam.radius * sinPhi * Math.cos(this.cam.theta)
      )
      this.camera.lookAt(this.cam.tx, this.cam.ty, this.cam.tz)
      this.renderer.render(this.scene, this.camera)
      this.onZoomChange(this.getZoomPercent())
    }

    diveIntoLandmark(id, durationMs = 540) {
      const entry = this.models.get(id)
      if (!entry) return
      this.setPaused(false)
      this.autoOrbit = false
      const targetTheta = this._nearestAngle(this.cam.theta, entry.coord.focusAngle)
      const to = {
        theta: targetTheta,
        phi: 1.15,
        radius: 7.6,
        tx: entry.coord.x,
        ty: 2.0,
        tz: entry.coord.z,
      }
      this._flight = {
        startAt: performance.now(),
        duration: Math.max(180, durationMs),
        from: { ...this.cam },
        to,
        arcRadiusLift: 0,
        arcPhiLift: 0,
        ease: 'dive',
      }
      Object.assign(this.goal, to)
    }

    emergeFromLandmark(id, preset = 'aerial', durationMs = 580) {
      this.setPaused(false)
      this.autoOrbit = false
      const entry = id ? this.models.get(id) : null
      if (entry && Math.hypot(this.cam.tx - entry.coord.x, this.cam.tz - entry.coord.z) > 6) {
        this.cam.tx = entry.coord.x
        this.cam.ty = 2.0
        this.cam.tz = entry.coord.z
        this.cam.radius = 8.4
        this.cam.phi = 1.14
        this.cam.theta = entry.coord.focusAngle
      }
      const baseGoal = preset === 'low'
        ? { theta: 0.28, phi: 1.14, radius: 42, tx: 0, ty: 2.2, tz: -1.6 }
        : { theta: 0.28, phi: 0.80, radius: 52, tx: 0, ty: 1.8, tz: -2.2 }
      const to = {
        ...baseGoal,
        theta: this._nearestAngle(this.cam.theta, baseGoal.theta),
      }
      this._flight = {
        startAt: performance.now(),
        duration: Math.max(220, durationMs),
        from: { ...this.cam },
        to,
        arcRadiusLift: 0,
        arcPhiLift: 0,
        ease: 'emerge',
      }
      Object.assign(this.goal, to)
      this.onZoomChange(this.getZoomPercent())
    }

    playRevealSweep() {
      if (this.destroyed || this._flight || this.selectedId) return
      this.cam.theta = 0.42
      this.cam.phi = 0.87
      this.cam.radius = 62
      Object.assign(this.goal, { theta: 0.28, phi: 0.80, radius: 52, tx: 0, ty: 1.8, tz: -2.2 })
    }

    flyBetweenLandmarks(fromId, toId, durationMs = 680) {
      const toEntry = this.models.get(toId)
      if (!toEntry) return
      const fromEntry = fromId ? this.models.get(fromId) : null
      this.setPaused(false)
      this.autoOrbit = false
      if (fromEntry) {
        this.cam.tx = fromEntry.coord.x
        this.cam.ty = 2.0
        this.cam.tz = fromEntry.coord.z
        this.cam.radius = 10.5
        this.cam.phi = 1.10
        this.cam.theta = fromEntry.coord.focusAngle
      }
      const to = {
        theta: this._nearestAngle(this.cam.theta, toEntry.coord.focusAngle),
        phi: 1.15,
        radius: 7.6,
        tx: toEntry.coord.x,
        ty: 2.0,
        tz: toEntry.coord.z,
      }
      const dist = fromEntry
        ? Math.hypot(toEntry.coord.x - fromEntry.coord.x, toEntry.coord.z - fromEntry.coord.z)
        : 20
      this._flight = {
        startAt: performance.now(),
        duration: Math.max(300, durationMs),
        from: { ...this.cam },
        to,
        arcRadiusLift: Math.min(24, 13 + dist * 0.34),
        arcPhiLift: -0.26,
        ease: 'arc',
      }
      Object.assign(this.goal, to)
    }

    projectAllLabels() {
      if (!this.width || !this.height) return
      const v = new this.T.Vector3()
      const positions = {}
      for (const [id, entry] of this.models.entries()) {
        v.set(entry.coord.x, entry.coord.labelY, entry.coord.z)
        v.project(this.camera)
        const visible = v.z >= -1 && v.z <= 1
        positions[id] = {
          x: (v.x * 0.5 + 0.5) * this.width,
          y: (-v.y * 0.5 + 0.5) * this.height,
          visible,
          depth: v.z,
        }
      }
      this.onProjectLabels(positions)
    }

    loop() {
      if (this.destroyed || this.paused) {
        this._raf = null
        return
      }
      this._raf = requestAnimationFrame(() => this.loop())
      const now = performance.now()
      const dt = Math.min(0.05, (now - this.lastTime) / 1000)
      this.lastTime = now
      const t = now * 0.001

      if (this._flight) {
        const rawU = Math.min(1, Math.max(0, (now - this._flight.startAt) / this._flight.duration))
        let e = rawU
        if (this._flight.ease === 'dive') {
          // Gentle acceleration then crisp optical arrival into the building
          e = rawU < 0.5 ? 4 * rawU * rawU * rawU : 1 - Math.pow(-2 * rawU + 2, 3) / 2
        } else if (this._flight.ease === 'emerge') {
          // Immediate pullback / pitch-up tilt, settling smoothly with Apple-style damping
          e = 1 - Math.pow(1 - rawU, 3)
        } else if (this._flight.ease === 'apple') {
          // Smooth pitch-flatten curve for 3D -> 2D transition
          e = 1 - Math.pow(1 - rawU, 3.2)
        } else {
          // Smooth S-curve across campus island
          e = rawU < 0.5 ? 4 * rawU * rawU * rawU : 1 - Math.pow(-2 * rawU + 2, 3) / 2
        }
        const arc = Math.sin(Math.PI * e)
        const { from, to, arcRadiusLift, arcPhiLift, minPhi = 0.38 } = this._flight
        this.cam.theta = from.theta + (to.theta - from.theta) * e
        this.cam.phi = Math.max(minPhi, Math.min(1.24, from.phi + (to.phi - from.phi) * e + arcPhiLift * arc))
        this.cam.radius = from.radius + (to.radius - from.radius) * e + arcRadiusLift * arc
        this.cam.tx = from.tx + (to.tx - from.tx) * e
        this.cam.ty = from.ty + (to.ty - from.ty) * e + (arcRadiusLift > 0 ? arc * 1.4 : 0)
        this.cam.tz = from.tz + (to.tz - from.tz) * e
        if (rawU >= 1) {
          this._flight = null
        }
      } else {
        if (this.autoOrbit && !this._drag) {
          this.goal.theta += dt * 0.16
        }

        const damp = 1 - Math.exp(-7.5 * dt)
        this.cam.theta += (this.goal.theta - this.cam.theta) * damp
        this.cam.phi += (this.goal.phi - this.cam.phi) * damp
        this.cam.radius += (this.goal.radius - this.cam.radius) * damp
        this.cam.tx += (this.goal.tx - this.cam.tx) * damp
        this.cam.ty += (this.goal.ty - this.cam.ty) * damp
        this.cam.tz += (this.goal.tz - this.cam.tz) * damp
      }
      const damp = 1 - Math.exp(-7.5 * dt)

      const sinPhi = Math.sin(this.cam.phi)
      this.camera.position.set(
        this.cam.tx + this.cam.radius * sinPhi * Math.sin(this.cam.theta),
        this.cam.ty + this.cam.radius * Math.cos(this.cam.phi),
        this.cam.tz + this.cam.radius * sinPhi * Math.cos(this.cam.theta)
      )
      this.camera.lookAt(this.cam.tx, this.cam.ty, this.cam.tz)
      if (this.stars) {
        this.stars.position.copy(this.camera.position)
      }

      this.island.animate(t)
      this.arcs.animate(t)

      for (const [id, entry] of this.models.entries()) {
        const isFocused = id === this.selectedId
        const isHovered = id === this.hoveredId
        entry.animate(t, isFocused, isHovered)
        const targetY = isFocused ? 0.22 : isHovered ? 0.12 : 0
        entry.group.position.y += (targetY - entry.group.position.y) * damp
      }

      this.renderer.render(this.scene, this.camera)
      this.projectAllLabels()
      if (!this._firstFrameRendered) {
        this._firstFrameRendered = true
        this.onFirstFrame?.()
      }
    }

    destroy() {
      this.destroyed = true
      if (this._raf) cancelAnimationFrame(this._raf)
      if (this._ro) this._ro.disconnect()
      this.starTex?.dispose()
      this.starMat?.dispose()
      this.stars?.geometry?.dispose()
      this.renderer?.dispose()
      this.renderer?.domElement?.remove()
    }
  }

  root.FutureLearningCenterSpatial3D = {
    LANDMARK_COORDS,
    computeLandmarkCoords,
    ensureSpatialThree,
    async mount(canvasHost, options = {}) {
      const report = (progress, status) => {
        try { options.onProgress?.(progress, status) } catch { /* ignore */ }
      }
      const cancelled = () => Boolean(options.isCancelled?.())

      report(18, '正在测绘空间坐标与加载三维引擎…')
      await nextPaintFrame()
      if (cancelled()) return null

      const T = await ensureSpatialThree()
      if (cancelled()) return null

      report(48, '正在搭建校园地形与地标建筑群…')
      await nextPaintFrame()
      if (cancelled()) return null

      let resolveFirstFrame = null
      const firstFramePromise = new Promise(resolve => {
        resolveFirstFrame = resolve
      })

      const engine = new SpatialCampus3DEngine(T, canvasHost, {
        ...options,
        deferStart: true,
        onFirstFrame: () => {
          options.onFirstFrame?.()
          resolveFirstFrame?.()
        },
      })

      if (cancelled()) {
        engine.destroy()
        return null
      }

      report(82, '正在布设校园光影与空间链路…')
      await nextPaintFrame()
      if (cancelled()) {
        engine.destroy()
        return null
      }

      engine.start()
      await firstFramePromise
      if (cancelled()) {
        engine.destroy()
        return null
      }

      report(100, '三维智慧校园空间已落成')
      await nextPaintFrame()
      if (cancelled()) {
        engine.destroy()
        return null
      }

      return engine
    },
  }
})(globalThis)
