import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { CallOverlay } from './components/CallOverlay'
import { NotificationBanner } from './components/NotificationBanner'
import { PhoneFrame } from './components/PhoneFrame'
import { Placeholder } from './components/Placeholder'
import { copy } from './copy'
import { AnzianoHome } from './features/anziano/AnzianoHome'
import { ConfermaBene } from './features/anziano/Conferma'
import { NonStoBene, NonStoBeneFatto } from './features/anziano/NonStoBene'
import { CosaCondivido } from './features/anziano/CosaCondivido'
import { Farmaci, Impostazioni, OrarioCheckin, RispostaAutomatica } from './features/anziano/Impostazioni'
import { Sos } from './features/anziano/Sos'
import { Cerchia } from './features/caregiver/Cerchia'
import { AvvisoDetail } from './features/caregiver/AvvisoDetail'
import { Avvisi } from './features/caregiver/Avvisi'
import { CaregiverLayout } from './features/caregiver/CaregiverLayout'
import { SosDetail } from './features/caregiver/SosDetail'
import { Stato } from './features/caregiver/Stato'
import { DemoPanelMobile } from './features/demo/DemoPanel'
import { RolePicker } from './features/ruolo/RolePicker'
import { Messaggi } from './features/sms/Messaggi'
import { Risposta } from './features/sms/Risposta'
import type { Role } from './data/types'
import { useStore } from './store/useStore'

/** Allinea la base del testo al ruolo e alla dimensione scelta (vedi index.css). */
function useHtmlAttributes() {
  const role = useStore((s) => s.role)
  const textSize = useStore((s) => s.settings.textSize)
  useEffect(() => {
    const html = document.documentElement
    html.dataset.role = role ?? ''
    html.dataset.text = textSize
  }, [role, textSize])
}

/** Se apri un link diretto (es. /caregiver o /r/123), il ruolo si allinea alla rotta. */
function RoleSync() {
  const { pathname } = useLocation()
  const role = useStore((s) => s.role)
  const setRole = useStore((s) => s.setRole)
  useEffect(() => {
    const fromPath: Role | null = pathname.startsWith('/anziano')
      ? 'anziano'
      : pathname.startsWith('/caregiver')
        ? 'caregiver'
        : pathname.startsWith('/esterno')
          ? 'esterno'
          : pathname.startsWith('/r/') || pathname.startsWith('/sms')
            ? 'sms'
            : null
    if (fromPath && fromPath !== role) setRole(fromPath)
  }, [pathname, role, setRole])
  return null
}

/** Fa avanzare la catena degli avvisi a tempo accelerato, qualunque sia la schermata aperta. */
function ChainRunner() {
  const tick = useStore((s) => s.tickChains)
  useEffect(() => {
    const id = setInterval(tick, 500)
    return () => clearInterval(id)
  }, [tick])
  return null
}

export default function App() {
  useHtmlAttributes()
  const t = copy.anziano.tiles

  return (
    <BrowserRouter>
      <RoleSync />
      <ChainRunner />
      <PhoneFrame>
        <Routes>
          <Route path="/" element={<RolePicker />} />

          <Route path="/anziano" element={<AnzianoHome />} />
          <Route path="/anziano/conferma" element={<ConfermaBene />} />
          <Route path="/anziano/non-bene" element={<NonStoBene />} />
          <Route path="/anziano/non-bene/fatto" element={<NonStoBeneFatto />} />
          <Route path="/anziano/sos" element={<Sos />} />
          <Route path="/anziano/cerchia" element={<Placeholder title={t.cerchia} back="/anziano" />} />
          <Route path="/anziano/condivido" element={<CosaCondivido />} />
          <Route path="/anziano/impostazioni" element={<Impostazioni />} />
          <Route path="/anziano/impostazioni/orario" element={<OrarioCheckin />} />
          <Route path="/anziano/impostazioni/farmaci" element={<Farmaci />} />
          <Route path="/anziano/impostazioni/risposta" element={<RispostaAutomatica />} />

          <Route path="/caregiver" element={<CaregiverLayout />}>
            <Route index element={<Stato />} />
            <Route path="avvisi" element={<Avvisi />} />
            <Route path="avvisi/:id" element={<AvvisoDetail />} />
            <Route path="cerchia" element={<Cerchia />} />
            <Route path="turni" element={<Placeholder title={copy.caregiver.tabs.turni} />} />
            <Route path="diario" element={<Placeholder title={copy.caregiver.tabs.diario} />} />
          </Route>
          <Route path="/caregiver/sos/:id" element={<SosDetail />} />
          <Route path="/caregiver/impostazioni" element={<Placeholder title={copy.caregiver.settings} back="/caregiver" />} />

          <Route path="/esterno/*" element={<Placeholder title={copy.ruolo.roles.esterno.name} back="/" />} />
          <Route path="/sms" element={<Messaggi />} />
          <Route path="/r/:id" element={<Risposta />} />
          <Route path="/primo-accesso/*" element={<Placeholder title={copy.ruolo.onboarding.title} back="/" />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <NotificationBanner />
        <CallOverlay />
        <DemoPanelMobile />
      </PhoneFrame>
    </BrowserRouter>
  )
}
