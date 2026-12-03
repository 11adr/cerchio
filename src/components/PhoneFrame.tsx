import type { ReactNode } from 'react'
import { copy } from '../copy'
import { DemoPanelContent } from '../features/demo/DemoPanel'
import { Logo } from './Logo'

/**
 * Su telefono l'app occupa tutto lo schermo.
 * Su desktop sta in una cornice da telefono, con il pannello demo sempre visibile a fianco.
 */
export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="h-full sm:min-h-full sm:flex sm:items-center sm:justify-center sm:gap-10 sm:py-8">
      <div
        id="phone"
        className="relative h-[100dvh] w-full overflow-hidden bg-bg sm:h-[844px] sm:max-h-[calc(100dvh-4rem)] sm:w-[390px] sm:rounded-[3rem] sm:border-[10px] sm:border-[#2f2523] sm:shadow-[0_40px_80px_-30px_rgb(58_46_44/0.55)]"
      >
        {children}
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
