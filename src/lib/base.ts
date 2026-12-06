/**
 * Dove è pubblicata l'app: '/' per l'ultima versione, '/v1/', '/v2/'… per le copie salvate
 * (vedi scripts/snapshot.sh). Ogni copia ha i suoi dati demo.
 */
export const BASE = import.meta.env.BASE_URL
export const withBase = (path: string) => BASE.replace(/\/$/, '') + path
/** Le copie salvate, pubblicate accanto all'ultima versione. */
export const savedVersions = [
  { path: '/v1/', name: 'v1', desc: 'prima della semplificazione' },
  { path: '/v2/', name: 'v2', desc: 'semplificata' },
]

/** Etichetta della copia salvata, es. «Versione 1»; vuota nell'ultima versione. */
export const versionLabel: string | undefined = import.meta.env.VITE_VERSION_LABEL || undefined
