import { useEffect, useRef, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { copy } from '../copy'
import { DemoPanelContent } from '../features/demo/DemoPanel'
import { Logo } from './Logo'

/**
 * Su telefono l'app è una pagina normale: scorre il documento, come un sito,
 * e la barra del browser si nasconde mentre scorri.
 * Su desktop sta in una cornice da telefono che scorre al suo interno.
 * Il `transform` sulla cornice fa sì che gli elementi `fixed` (notifiche, chiamata,
 * pannello) restino dentro la cornice su desktop e sullo schermo intero su telefono.
 */
export function PhoneFrame({ children }: { children: ReactNode }) {
  const scroller = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()

  // A ogni cambio di schermata si riparte dall'alto
  useEffect(() => {
    window.scrollTo(0, 0)
    scroller.current?.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="sm:min-h-[100dvh] sm:flex sm:items-center sm:justify-center sm:gap-10 sm:py-8">
      <div
        id="phone"
        className="relative w-full bg-bg sm:h-[844px] sm:max-h-[calc(100dvh-4rem)] sm:w-[390px] sm:overflow-hidden sm:rounded-[3rem] sm:border-[10px] sm:border-[#2f2523] sm:shadow-[0_40px_80px_-30px_rgb(58_46_44/0.55)] sm:[transform:translateZ(0)]"
      >
        <div ref={scroller} className="flex flex-col min-h-[100dvh] sm:min-h-0 sm:h-full sm:overflow-y-auto sm:overscroll-contain">
          {children}
        </div>
      </div>
      <aside className="hidden lg:block w-80 max-h-[calc(100dvh-4rem)] overflow-y-auto rounded-[2rem] bg-bg p-6 shadow-[0_20px_50px_-30px_rgb(58_46_44/0.4)]">
        <div className="flex items-center gap-3 mb-1">
          <Logo size={32} />
          <h2 className="text-lg font-extrabold">{copy.demo.title}</h2>
        </div>
        <p className="text-sm text-ink-soft mb-5">{copy.demo.subtitle}</p>
        <DemoPanelContent />
      </aside>
    </div>
  )
}
