# Cerchio — Brand identity

> Riepilogo per usare l'identità in altre chat o strumenti. Stato: concept, dicembre 2026.
> Pagina di riferimento: «Cerchio · logo concept» (artifact).

## Concept
**Cerchiare ciò che conta.** Quando una cosa è importante la cerchi; se lo è davvero, ci ripassi sopra.

Tono: una famiglia che si dà il buongiorno. Leggero su una cosa pesante. La leggerezza si spegne nell'SOS.

## Il segno
Un punto pieno al centro con tre anelli disegnati a mano attorno.

Significati:
- **Il gesto (principale):** il punto ripassato a mano, come il giorno cerchiato sul calendario o il numero sul foglio del frigo. Questa persona conta.
- **La cerchia (di prodotto):** il punto è chi vive da solo; gli anelli sono le persone attorno, dal più vicino al più lontano (famiglia, vicini, chi assiste). Gli avvisi partono dall'anello interno e vanno verso fuori, uno alla volta.
- **Il tratto:** irregolare, come le relazioni vere. Dice relazione, non sistema.
- **Secondaria, solo se richiesta:** gli anni, come gli anelli di un tronco.

![Segno di Cerchio](cerchio-segno-cobalto.svg)

File del segno (vettorializzati dallo schizzo, da allegare insieme a questo documento):
- `cerchio-segno-cobalto.svg` — su fondo chiaro
- `cerchio-segno-nero.svg` — stampa in bianco e nero
- `cerchio-segno-bianco.svg` — su fondo cobalto o scuro
- `cerchio-segno-cobalto.png` — 1024 px, fondo trasparente, per strumenti che non leggono l'SVG

Versioni: orizzontale (segno + parola), verticale, solo segno. Sotto i 24 px serve una versione ridotta (meno anelli + punto) per favicon e icona piccola.

Da fare: ripulire a mano la vettorializzazione automatica; valutare un tratto unico a spirale che si chiude attorno al punto (si legge di più come gesto).

### Cosa non fare
- Mai in rosso: il rosso è dell'SOS. Nell'SOS il segno si spegne e resta solo il punto.
- Mai anelli perfetti ed equidistanti: diventa un bersaglio (= sorveglianza, l'opposto del prodotto).
- Mai mirini, croci o elementi di controllo accanto.
- Mai distorto, ruotato o animato in modo da aggiungere movimento al tratto.

## Tipografia (Google Fonts)
| Uso | Font | Impostazioni |
|---|---|---|
| Wordmark, titoli, brand | **Urbanist** | wordmark minuscolo, peso 600, tracking −0.04em (da rifinire a mano: coppie «rc», «hi») |
| Testi dell'interfaccia, soprattutto app anziano | **Atkinson Hyperlegible Next** | 400–600; testo base app anziano ≥ 18 px |

Regola: i due font non si mescolano nella stessa riga. Il marchio resta sempre in Urbanist, anche dentro l'app.

## Colori
Costruiti in OKLCH. Contrasti WCAG calcolati sul fondo bianco freddo.

| Ruolo | Nome | Hex | OKLCH | Contrasto su `#F8FAFD` |
|---|---|---|---|---|
| Accent / brand | **Cobalto** | `#2A49A6` | oklch(0.44 0.154 266) | **7,72:1 — AAA** |
| Fondo | Bianco freddo | `#F8FAFD` | oklch(0.98 0.005 258) | — |
| Superficie | Grigio freddo | `#EEF2F7` | oklch(0.96 0.008 254) | — |
| Testo | Inchiostro | `#141A24` | oklch(0.22 0.022 261) | 16,7:1 — AAA |
| Testo secondario | Grigio | `#5A6476` | oklch(0.50 0.031 262) | 5,71:1 — AA (non per testi chiave dell'app anziano) |
| Linee | — | `#DCE2EA` | oklch(0.91 0.013 256) | decorativo |
| SOS (solo SOS) | Rosso | `#D7261E` | oklch(0.57 0.212 29) | 4,8:1 — AA; bianco sopra 5,0:1 — AA, usare testo grande |

Il cobalto è AAA anche al contrario: bianco freddo su cobalto 7,72:1. Su `#EEF2F7` scende a 7,18:1 (ancora AAA).
Distanza dal rosso SOS in OKLab: ΔE 0,35 (0,31 con deuteranopia): non si confonde.

Alternative valutate (tutte AAA sul bianco freddo): blu notte `#152C58`, indaco `#3E3383`, petrolio `#0C4A5B`, bottiglia `#0F4B36` (troppo vicino al verde di conferma), grafite `#20242B`, prugna `#4A2647` (troppo vicina al rosso SOS).

### Token CSS
```css
:root {
  --brand: #2A49A6;      /* cobalto, AAA */
  --bg: #F8FAFD;
  --surface: #EEF2F7;
  --ink: #141A24;
  --ink-muted: #5A6476;
  --line: #DCE2EA;
  --sos: #D7261E;        /* solo schermate SOS */
  --font-brand: "Urbanist", system-ui, sans-serif;
  --font-ui: "Atkinson Hyperlegible Next", system-ui, sans-serif;
}
```

## Fuori dall'app
- **Foglio del frigo «Se serve»:** A5 stampato dall'app, chi chiamare e in che ordine, chiavi, medico; dietro i farmaci della settimana. Tenuto da una **calamita tonda** con il segno in bianco su cobalto.
- **Buongiorno inoltrabile:** dopo il check-in, «Mandalo anche al gruppo?» apre WhatsApp con una card pronta (segno + «Buongiorno · Maria sta bene · 8:42»). Un tocco dell'anziano, non un invio automatico.
- **Suono del check-in:** da definire (breve, caldo; non necessariamente la biro).
