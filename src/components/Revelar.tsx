'use client'

import {useEffect} from 'react'
import {usePathname} from 'next/navigation'

// Bloques de texto y tarjetas que aparecen (fade + suben) al entrar en pantalla.
const TEXTOS = [
  '.section-head',
  '.inst-historia',
  '.inst-bandera-texto',
  '.inst-simbolo',
  '.autoridad-card',
  '.pub-principal',
  '.pub-item',
  '.publicacion-card',
  '.calendario',
  '.efem-lista .item',
  '.efem-mes-grupo',
  '.redes-head',
  '.fb-cta-card',
  '.red-icono',
  '.archivo-card',
  '.libro',
  '.album',
  '.ep-destacado-texto',
  '.ep-item',
  '.coleccion',
  '.biblio-sub',
  '.amigas-inner',
  '.mapa-filtro',
  '.publicacion-detalle .cuerpo > *',
  '.footer-grid > *',
].join(',')

// Imágenes: aparecen con un leve zoom hacia atrás.
const IMAGENES = [
  '.pub-principal .img img',
  '.publicacion-card .img img',
  '.imagen-principal img',
  '.inst-bandera-img img',
  '.autoridad-foto',
].join(',')

export default function Revelar() {
  const pathname = usePathname()

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!('IntersectionObserver' in window)) return

    const observer = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) {
            const el = e.target as HTMLElement
            el.classList.add('is-visible')
            observer.unobserve(el)
            // Saca el retraso al terminar, para que no demore los hover.
            setTimeout(() => el.style.removeProperty('transition-delay'), 1400)
          }
        }
      },
      {rootMargin: '0px 0px -8% 0px', threshold: 0.12},
    )

    const preparar = (selector: string, clase: string) => {
      document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
        if (el.classList.contains(clase)) return
        // Lo que ya se ve al cargar queda quieto, así no parpadea.
        if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return
        // Escalonado entre hermanos (tarjetas de una grilla, ítems de una lista).
        const hermanos = el.parentElement ? Array.from(el.parentElement.children) : []
        const i = hermanos.indexOf(el)
        if (i > 0) el.style.transitionDelay = `${(i % 4) * 90}ms`
        el.classList.add(clase)
        observer.observe(el)
      })
    }

    preparar(TEXTOS, 'reveal')
    preparar(IMAGENES, 'reveal-img')

    return () => observer.disconnect()
  }, [pathname])

  return null
}
