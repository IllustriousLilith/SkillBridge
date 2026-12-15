import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import { Observer } from 'gsap/Observer'

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, Observer)

export { gsap, ScrollTrigger, Observer }