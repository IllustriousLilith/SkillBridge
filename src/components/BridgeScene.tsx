import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { gsap, ScrollTrigger } from '../lib/gsap'

const LENGTH = 140 // bridge length in world units
const PLANKS = 150

const _a = new THREE.Vector3()
const _b = new THREE.Vector3()
const UP = new THREE.Vector3(0, 1, 0)

/** Centre line of the bridge: a gentle S-curve with an arched deck. */
function bridgePoint(t: number, out: THREE.Vector3) {
  return out.set(Math.sin(t * Math.PI * 2) * 4, Math.sin(t * Math.PI) * 7 - 2, -t * LENGTH)
}

function bridgeTangent(t: number, out: THREE.Vector3) {
  bridgePoint(t + 0.002, _a)
  bridgePoint(t - 0.002, _b)
  return out.subVectors(_a, _b).normalize()
}

function createRenderer(antialias: boolean) {
  try {
    return new THREE.WebGLRenderer({ antialias, powerPreference: 'high-performance' })
  } catch {
    return null // WebGL unavailable: the page still works without the scene
  }
}

export default function BridgeScene() {
  const mount = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = mount.current
    if (!host) return

    const isMobile = window.matchMedia('(max-width: 900px)').matches
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const renderer = createRenderer(!isMobile)
    if (!renderer) return

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 1.75))
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.setClearColor(0x0a0a0f)
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x0a0a0f, 0.022)

    const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 300)

    // ---- Lights ----
    scene.add(new THREE.HemisphereLight(0x7aa7ff, 0x0a0a0f, 0.9))
    const sun = new THREE.DirectionalLight(0xd8b56a, 1.6)
    sun.position.set(6, 10, 4)
    scene.add(sun)

    // ---- Bridge ----
    const p = new THREE.Vector3()
    const tangent = new THREE.Vector3()
    const side = new THREE.Vector3()
    const dummy = new THREE.Object3D()

    const sampleAt = (i: number) => {
      const t = i / (PLANKS - 1)
      bridgePoint(t, p)
      bridgeTangent(t, tangent)
      side.crossVectors(tangent, UP).normalize()
    }

    const planks = new THREE.InstancedMesh(
      new THREE.BoxGeometry(2.8, 0.1, 0.6),
      new THREE.MeshStandardMaterial({ color: 0x1d1d2b, roughness: 0.55, metalness: 0.35 }),
      PLANKS,
    )
    planks.frustumCulled = false

    const railLeft: THREE.Vector3[] = []
    const railRight: THREE.Vector3[] = []

    for (let i = 0; i < PLANKS; i++) {
      sampleAt(i)
      dummy.position.copy(p)
      dummy.lookAt(p.x + tangent.x, p.y + tangent.y, p.z + tangent.z)
      dummy.updateMatrix()
      planks.setMatrixAt(i, dummy.matrix)
      railLeft.push(p.clone().addScaledVector(side, -1.35).addScaledVector(UP, 0.9))
      railRight.push(p.clone().addScaledVector(side, 1.35).addScaledVector(UP, 0.9))
    }
    scene.add(planks)

    const railMat = new THREE.LineBasicMaterial({ color: 0xd8b56a })
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(railLeft), railMat))
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(railRight), railMat))

    // Rail posts, every 6th plank
    const postIdx: number[] = []
    for (let i = 0; i < PLANKS; i += 6) postIdx.push(i)
    const posts = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.06, 0.9, 0.06),
      new THREE.MeshStandardMaterial({
        color: 0xd8b56a,
        emissive: 0xd8b56a,
        emissiveIntensity: 0.35,
        roughness: 0.4,
      }),
      postIdx.length * 2,
    )
    posts.frustumCulled = false
    postIdx.forEach((i, n) => {
      sampleAt(i)
      dummy.quaternion.identity()
      dummy.position.copy(p).addScaledVector(side, -1.35).addScaledVector(UP, 0.45)
      dummy.updateMatrix()
      posts.setMatrixAt(n * 2, dummy.matrix)
      dummy.position.copy(p).addScaledVector(side, 1.35).addScaledVector(UP, 0.45)
      dummy.updateMatrix()
      posts.setMatrixAt(n * 2 + 1, dummy.matrix)
    })
    scene.add(posts)

    // Pillars sinking into the fog, every 15th plank
    const pillarIdx: number[] = []
    for (let i = 0; i < PLANKS; i += 15) pillarIdx.push(i)
    const pillars = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.5, 45, 0.5),
      new THREE.MeshStandardMaterial({ color: 0x14141f, roughness: 0.8 }),
      pillarIdx.length,
    )
    pillars.frustumCulled = false
    pillarIdx.forEach((i, n) => {
      sampleAt(i)
      dummy.quaternion.identity()
      dummy.position.set(p.x, p.y - 22.6, p.z)
      dummy.updateMatrix()
      pillars.setMatrixAt(n, dummy.matrix)
    })
    scene.add(pillars)

    // Gates: gold near the start, blue at the far end
    const ringGeo = new THREE.TorusGeometry(3.4, 0.05, 8, 96)
    const addGate = (t: number, color: number) => {
      const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color }))
      bridgePoint(t, ring.position)
      ring.position.y += 1.4
      bridgeTangent(t, tangent)
      ring.lookAt(ring.position.x + tangent.x, ring.position.y + tangent.y, ring.position.z + tangent.z)
      scene.add(ring)
    }
    addGate(0.08, 0xd8b56a)
    addGate(0.95, 0x7aa7ff)

    // ---- Particles ----
    const COUNT = isMobile ? 500 : 1100
    const positions = new Float32Array(COUNT * 3)
    const colors = new Float32Array(COUNT * 3)
    const gold = new THREE.Color(0xd8b56a)
    const blue = new THREE.Color(0x7aa7ff)
    const mix = new THREE.Color()
    for (let i = 0; i < COUNT; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 50
      positions[i * 3 + 1] = (Math.random() - 0.3) * 30
      positions[i * 3 + 2] = -Math.random() * (LENGTH + 20) + 10
      mix.copy(gold).lerp(blue, Math.random())
      colors[i * 3] = mix.r
      colors[i * 3 + 1] = mix.g
      colors[i * 3 + 2] = mix.b
    }
    const particleGeo = new THREE.BufferGeometry()
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    const particles = new THREE.Points(
      particleGeo,
      new THREE.PointsMaterial({
        size: 0.14,
        vertexColors: true,
        transparent: true,
        opacity: 0.75,
        depthWrite: false,
      }),
    )
    particles.frustumCulled = false
    scene.add(particles)

    // ---- Scroll + pointer state ----
    const readScroll = () => {
      const max = ScrollTrigger.maxScroll(window)
      return max > 0 ? window.scrollY / max : 0
    }
    let target = readScroll()
    let progress = target
    const pointer = { x: 0, y: 0 }
    const smooth = { x: 0, y: 0 }

    const trigger = reduceMotion
      ? null
      : ScrollTrigger.create({
          start: 0,
          end: 'max',
          onUpdate: (self) => {
            target = self.progress
          },
        })

    const onPointer = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth - 0.5) * 2
      pointer.y = (e.clientY / window.innerHeight - 0.5) * 2
    }
    if (!isMobile && !reduceMotion) {
      window.addEventListener('pointermove', onPointer, { passive: true })
    }

    // ---- Camera ----
    const camPos = new THREE.Vector3()
    const camTan = new THREE.Vector3()
    const look = new THREE.Vector3()

    const placeCamera = (prog: number, time: number) => {
      const t = 0.02 + prog * 0.88
      bridgePoint(t, camPos)
      bridgeTangent(t, camTan)
      camera.position.copy(camPos).addScaledVector(camTan, -4.5).addScaledVector(UP, 2.6)
      camera.position.x += smooth.x * 0.9
      camera.position.y -= smooth.y * 0.5
      bridgePoint(t + 0.05, look).addScaledVector(UP, 0.8)
      camera.lookAt(look)
      particles.position.y = Math.sin(time * 0.3) * 0.4
    }

    const renderOnce = () => {
      placeCamera(0, 0)
      renderer.render(scene, camera)
    }

    const tick = (time: number, deltaTime: number) => {
      const dt = Math.min(deltaTime / 1000, 0.05)
      progress += (target - progress) * (1 - Math.exp(-dt * 3.5))
      smooth.x += (pointer.x - smooth.x) * (1 - Math.exp(-dt * 3))
      smooth.y += (pointer.y - smooth.y) * (1 - Math.exp(-dt * 3))
      placeCamera(progress, time)
      renderer.render(scene, camera)
    }

    const onResize = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.fov = w / h < 1 ? 72 : 58
      camera.updateProjectionMatrix()
      if (reduceMotion) renderOnce()
    }
    window.addEventListener('resize', onResize)
    onResize()

    if (reduceMotion) {
      renderOnce() // static frame, no loop
    } else {
      gsap.ticker.add(tick)
    }

    return () => {
      gsap.ticker.remove(tick)
      trigger?.kill()
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onPointer)

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Line) {
          obj.geometry.dispose()
          const mat = obj.material
          ;(Array.isArray(mat) ? mat : [mat]).forEach((m) => m.dispose())
        }
      })
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    }
  }, [])

  return <div className="scene" ref={mount} aria-hidden="true" />
}