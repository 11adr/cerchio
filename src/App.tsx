import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { CallOverlay } from './components/CallOverlay'
import { NotificationBanner } from './components/NotificationBanner'
import { PhoneFrame } from './components/PhoneFrame'
import { AnzianoHome } from './features/anziano/AnzianoHome'
import { ConfermaBene } from './features/anziano/Conferma'
import { NonStoBene, NonStoBeneFatto } from './features/anziano/NonStoBene'
import { CosaCondivido } from './features/anziano/CosaCondivido'
import { Farmaci, Impostazioni, OrarioCheckin } from './features/anziano/Impostazioni'
import { Sos } from './features/anziano/Sos'
import { Cerchia } from './features/caregiver/Cerchia'
import { Diario } from './features/caregiver/Diario'
import { ImpostazioniCaregiver, ImpostazioniMaria } from './features/caregiver/ImpostazioniCaregiver'
import { Turni } from './features/caregiver/Turni'
import { LaMiaCerchia, SchedaContatto } from './features/anziano/LaMiaCerchia'
import { Assistito } from './features/esterno/Assistito'
import { Profilo } from './features/esterno/Profilo'
import { EsternoLayout } from './features/esterno/EsternoLayout'
import { FineTurno, Turno } from './features/esterno/Turno'
import { PrimoAccesso } from './features/onboarding/PrimoAccesso'
import { Sitemap } from './features/sitemap/Sitemap'
import { FlowPage } from './features/flow/FlowPage'
import { ME_EXTERNAL } from './data/mock'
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
import { BASE } from './lib/base'

/** Allinea la base del testo al ruolo e alla dimensione scelta (vedi index.css). */
function HtmlAttributes() {
  const role = useStore((s) => s.role)
  const textSize = useStore((s) => s.settings.textSize)
  const { pathname } = useLocation()
  const sitemap = pathname === '/sitemap' || pathname === '/flow'
  useEffect(() => {
    const html = document.documentElement
    // la mappa resta a 16 px, qualunque sia il ruolo
    html.dataset.role = sitemap ? '' : role ?? ''
    html.dataset.text = textSize
  }, [role, textSize, sitemap])
  return null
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
  return (
    <BrowserRouter basename={BASE.replace(/\/$/, '')}>
      <HtmlAttributes />
      <RoleSync />
      <ChainRunner />
      <Routes>
        {/* Mappa e flow stanno fuori dalla cornice del telefono */}
        <Route path="/sitemap" element={<Sitemap />} />
        <Route path="/flow" element={<FlowPage />} />
        <Route path="*" element={<PhoneApp />} />
      </Routes>
    </BrowserRouter>
  )
}

function PhoneApp() {
  return (
      <PhoneFrame>
        <Routes>
          <Route path="/" element={<RolePicker />} />

          <Route path="/anziano" element={<AnzianoHome />} />
          <Route path="/anziano/conferma" element={<ConfermaBene />} />
          <Route path="/anziano/non-bene" element={<NonStoBene />} />
          <Route path="/anziano/non-bene/fatto" element={<NonStoBeneFatto />} />
          <Route path="/anziano/sos" element={<Sos />} />
          <Route path="/anziano/cerchia" element={<LaMiaCerchia />} />
          <Route path="/anziano/cerchia/:id" element={<SchedaContatto />} />
          <Route path="/anziano/condivido" element={<CosaCondivido />} />
          <Route path="/anziano/impostazioni" element={<Impostazioni />} />
          <Route path="/anziano/impostazioni/orario" element={<OrarioCheckin />} />
          <Route path="/anziano/impostazioni/farmaci" element={<Farmaci />} />
          <Route path="/anziano/impostazioni/risposta" element={<Navigate to="/anziano/condivido" replace />} />

          <Route path="/caregiver" element={<CaregiverLayout />}>
            <Route index element={<Stato />} />
            <Route path="avvisi" element={<Avvisi />} />
            <Route path="avvisi/:id" element={<AvvisoDetail />} />
            <Route path="cerchia" element={<Cerchia />} />
            <Route path="cerchia/turni" element={<Turni />} />
            <Route path="storico" element={<Diario />} />
            <Route path="turni" element={<Navigate to="/caregiver/cerchia/turni" replace />} />
            <Route path="diario" element={<Navigate to="/caregiver/storico" replace />} />
          </Route>
          <Route path="/caregiver/sos/:id" element={<SosDetail />} />
          <Route path="/caregiver/impostazioni" element={<ImpostazioniCaregiver />} />
          <Route path="/caregiver/impostazioni/maria" element={<ImpostazioniMaria />} />

          <Route path="/esterno" element={<EsternoLayout />}>
            <Route index element={<Turno />} />
            <Route path="assistito" element={<Assistito />} />
            <Route path="consegne" element={<Navigate to="/esterno" replace />} />
            <Route path="famiglia" element={<Navigate to="/esterno/assistito" replace />} />
            <Route path="avvisi/:id" element={<AvvisoDetail me={ME_EXTERNAL} base="/esterno" />} />
          </Route>
          <Route path="/esterno/sos/:id" element={<SosDetail me={ME_EXTERNAL} base="/esterno" />} />
          <Route path="/esterno/fine" element={<FineTurno />} />
          <Route path="/esterno/profilo" element={<Profilo />} />
          <Route path="/sms" element={<Messaggi />} />
          <Route path="/r/:id" element={<Risposta />} />
          <Route path="/primo-accesso" element={<PrimoAccesso />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <NotificationBanner />
        <CallOverlay />
        <DemoPanelMobile />
      </PhoneFrame>
  )
}
