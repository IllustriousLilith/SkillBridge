import { useEffect, useRef } from 'react'
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  IcosahedronGeometry,
  LineBasicMaterial,
  LineSegments,
  OctahedronGeometry,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  WebGLRenderer,
  WireframeGeometry,
} from 'three'
import { gsap } from '../lib/gsap'
import { PANELS_QUERY } from '../lib/panels'

type Key = { x: number; y: number; scale: number; rx: number; ry: number; color: string }

// One keyframe per section, in page order (Hero, Overview, Categories). Edit freely.
const KEYS: Key[] = [
  { x: 2.4, y: 0.2, scale: 1.0, rx: 0.3, ry: 0.0, color: '#d8b56a' },
  { x: -2.6, y: -0.3, scale: 0.7, rx: 0.9, ry: 1.6, color: '#7aa7ff' },
  { x: 2.8, y: 0.4, scale: 0.55, rx: 1.4, ry: 3.2, color: '#d8b56a' },
]

// Keep in sync with DURATION / EASE in useSectionTransitions
const PANEL_DURATION = 1.1
const PANEL_EASE = 'power3.inOut'

const mix = (a: number, b: number, t: number) => a + (b - a) * t

export default function Scene3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let renderer: WebGLRenderer
    try {
      renderer = new WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      })
    } catch {
      return // no WebGL: the page still works without it
    }

    const small = window.matchMedia('(max-width: 900px)').matches
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 2))

    const scene = new Scene()
    const camera = new PerspectiveCamera(45, 1, 0.1, 100)
    camera.position.z = 8

    const rig = new Group()
    scene.add(rig)

    // Crystal (outer) + core (inner)
    const outerSrc = new IcosahedronGeometry(1.6, 1)
    const outerGeo = new WireframeGeometry(outerSrc)
    const outerMat = new LineBasicMaterial({ color: KEYS[0].color, transparent: true, opacity: small ? 0.3 : 0.55 })
    const outer = new LineSegments(outerGeo, outerMat)

    const innerSrc = new OctahedronGeometry(0.9, 0)
    const innerGeo = new WireframeGeometry(innerSrc)
    const innerMat = new LineBasicMaterial({ color: '#7aa7ff', transparent: true, opacity: small ? 0.2 : 0.4 })
    const inner = new LineSegments(innerGeo, innerMat)

    rig.add(outer, inner)

    // Dust
    const COUNT = small ? 250 : 700
    const positions = new Float32Array(COUNT * 3)
    for (let i = 0; i < COUNT; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 18
      positions[i * 3 + 1] = (Math.random() - 0.5) * 11
      positions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1
    }
    const dustGeo = new BufferGeometry()
    dustGeo.setAttribute('position', new BufferAttribute(positions, 3))
    const dustMat = new PointsMaterial({
      color: '#d8b56a',
      size: 0.025,
      transparent: true,
      opacity: small ? 0.35 : 0.55,
      depthWrite: false,
      blending: AdditiveBlending,
    })
    const dust = new Points(dustGeo, dustMat)
    scene.add(dust)

    // Section position as a float: 0 = Hero, 1 = Overview, 2 = Categories
    const view = { p: Number(document.documentElement.dataset.panel ?? 0) }
    let nativeP = 0
    const mouse = { x: 0, y: 0, sx: 0, sy: 0 }
    const colA = new Color()
    const colB = new Color()
    const tint = new Color()
    const panelMq = window.matchMedia(PANELS_QUERY)

    const resize = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }

    // Panel mode: tween with the same duration and ease as the section transition
    const onPanel = (e: Event) => {
      const { index } = (e as CustomEvent<{ index: number }>).detail
      gsap.to(view, { p: index, duration: PANEL_DURATION, ease: PANEL_EASE, overwrite: true })
    }

    // Native scroll mode: follow scroll progress
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      nativeP = max > 0 ? (window.scrollY / max) * (KEYS.length - 1) : 0
    }

    const onPointer = (e: PointerEvent) => {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1
      mouse.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }

    const render = (time: number) => {
      if (!panelMq.matches) view.p += (nativeP - view.p) * 0.08

      const c = Math.min(Math.max(view.p, 0), KEYS.length - 1)
      const i = Math.min(Math.floor(c), KEYS.length - 2)
      const t = c - i
      const a = KEYS[i]
      const b = KEYS[i + 1]

      mouse.sx += (mouse.x - mouse.sx) * 0.05
      mouse.sy += (mouse.y - mouse.sy) * 0.05

      const spread = Math.min(1, camera.aspect / 1.6) // pull the crystal inward on narrow screens
      rig.position.set(mix(a.x, b.x, t) * spread, mix(a.y, b.y, t) + Math.sin(time * 0.6) * 0.08, 0)
      rig.scale.setScalar(mix(a.scale, b.scale, t) * (small ? 0.8 : 1))
      rig.rotation.x = mix(a.rx, b.rx, t) + mouse.sy * 0.15
      rig.rotation.y = mix(a.ry, b.ry, t) + time * 0.15 + mouse.sx * 0.25

      inner.rotation.x = time * 0.25
      inner.rotation.y = -time * 0.4

      dust.rotation.y = time * 0.01 + view.p * 0.35
      dust.position.y = view.p * 0.4

      colA.set(a.color)
      colB.set(b.color)
      tint.lerpColors(colA, colB, t)
      outerMat.color.copy(tint)

      renderer.render(scene, camera)
    }

    resize()
    onScroll()
    window.addEventListener('panelchange', onPanel)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onPointer, { passive: true })
    gsap.ticker.add(render)

    return () => {
      gsap.ticker.remove(render)
      gsap.killTweensOf(view)
      window.removeEventListener('panelchange', onPanel)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointer)

      ;[outerSrc, outerGeo, innerSrc, innerGeo, dustGeo].forEach((g) => g.dispose())
      ;[outerMat, innerMat, dustMat].forEach((m) => m.dispose())
      renderer.dispose()
    }
  }, [])

  return <canvas ref={canvasRef} className="scene3d" aria-hidden="true" />
}