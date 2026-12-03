/** Conferma vocale in italiano con la Web Speech API. Nessuna chiamata di rete. */
export function speak(text: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  const synth = window.speechSynthesis
  synth.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'it-IT'
  u.rate = 0.92
  const it = synth.getVoices().find((v) => v.lang?.toLowerCase().startsWith('it'))
  if (it) u.voice = it
  synth.speak(u)
}
