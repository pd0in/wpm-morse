// Dutch and English (Richard, 30 Dec 2026: "de talenkeuze is gewoon de systeemtaal van de telefoon"). The app is
// written in Dutch; EN gives the English for every visible text, with the Dutch text as the key. Automatic = the language of
// the phone: Dutch on a Dutch phone, English on all others. The choice in the settings goes first.
// Check that nothing is missing: node proef/taal.test.mjs
export const EN = {
  'by PD0IN · decoder van DX Station': 'by PD0IN · decoder from DX Station',
  'Trakteer me op een kop koffie, een bier of een whisky': 'Treat me to a coffee, a beer or a whisky',
  'Buy Me a Coffee: steun WPM Morse': 'Buy Me a Coffee: support WPM Morse',
  uit: 'off',
  fout: 'error',
  luistert: 'listening',
  Signaal: 'Signal',
  'dB S/R': 'dB S/N',
  Niveau: 'Level',
  'Toon aan': 'Tone on',
  'Hz vast': 'Hz fixed',
  'Waterval: tik op een signaal om daarop vast te zetten': 'Waterfall: tap a signal to lock on to it',
  'Tik op': 'Tap',
  Luisteren: 'Listen',
  'en houd de telefoon bij de luidspreker.': 'and hold the phone near the speaker.',
  'Hier verschijnt de tekst': 'The text appears here',
  '↓ nieuwste tekst': '↓ latest text',
  CLS: 'Clear',
  'Tekst wissen': 'Clear text',
  Copy: 'Copy',
  'Tekst kopiëren': 'Copy text',
  Share: 'Share',
  'Tekst delen': 'Share text',
  Instellingen: 'Settings',
  Taal: 'Language',
  Automatisch: 'Automatic',
  'Automatisch is de taal van je telefoon: Nederlands, en anders Engels.': 'Automatic follows the language of your phone: Dutch, otherwise English.',
  Lettergrootte: 'Text size',
  Toonhoogte: 'Pitch',
  Vast: 'Fixed',
  'Vast: zet hier de CW-toon van je transceiver (bijv. 700 Hz). De decoder luistert dan alleen naar die toon en het afstemlampje laat zien of het station erop zit. Dat werkt beter als er andere stations of geluiden zijn.':
    'Fixed: enter the CW pitch of your transceiver (e.g. 700 Hz). The decoder then listens to that tone only, and the tuning bar shows whether the station is on it. This works better when there are other stations or sounds.',
  'Eigen roepnaam': 'Your callsign',
  'Helpt de decoder soms om je eigen roepnaam te herkennen.': 'Sometimes helps the decoder to recognise your own callsign.',
  'Scherm aan laten tijdens luisteren': 'Keep the screen on while listening',
  'Waterval tonen': 'Show the waterfall',
  'Prosigns als + = (in plaats van <AR> <BT>)': 'Prosigns as + = (instead of <AR> <BT>)',
  'Laatste 30 s geluid delen': 'Share the last 30 s of sound',
  Tips: 'Tips',
  'De lampjes onder de tekst laten zien hoe goed het station boven de ruis uitkomt: rood is zwak, geel matig, groen goed.': 'The lights under the text show how well the station stands out above the noise: red is weak, yellow is fair, green is good.',
  'In de tekst: afkortingen zijn geel, calls onderstreept en je eigen call staat in een kader. Een golflijn betekent dat de call pas één keer gehoord is.': 'In the text: abbreviations are yellow, calls are underlined and your own call is in a frame. A wavy line means the call was heard only once so far.',
  // signal quality (js/cw-signal.js)
  'signaal goed': 'good signal',
  'veel ruis': 'a lot of noise',
  'QSB (fading)': 'QSB (fading)',
  'onregelmatig seinen': 'uneven sending',
  'hoog tempo': 'high speed',
  // themes (js/thema.js)
  Thema: 'Theme',
  'Grijs en oranje': 'Grey and orange',
  'Zwart en blauw': 'Black and blue',
  Amber: 'Amber',
  Groen: 'Green',
  IJsblauw: 'Ice blue',
  Nachtrood: 'Night red',
  Diepblauw: 'Deep blue',
  Zeegroen: 'Sea green',
  Neon: 'Neon',
  'De kleuren van DX Station. Nachtrood is voor een donkere kamer.': 'The colours of DX Station. Night red is for a dark room.',
  'Houd de microfoon dicht bij de luidspreker en zet de radio niet te hard: zuiver is beter dan luid.': 'Hold the microphone close to the speaker and keep the volume moderate: clean is better than loud.',
  'Een smal CW-filter (400–500 Hz) op de radio helpt, ruisonderdrukking (DNR) liever uit.': 'A narrow CW filter (400–500 Hz) on the radio helps; noise reduction (DNR) is best left off.',
  'Meer stations tegelijk? Tik in de waterval op het station dat je wilt lezen.': 'Several stations at once? Tap the one you want to read in the waterfall.',
  'laat de decoder weer zelf zoeken.': 'lets the decoder search by itself again.',
  'Op de iPhone stopt de microfoon als je de app wegveegt of het scherm op slot gaat.': 'On the iPhone the microphone stops when you swipe the app away or the screen locks.',
  'Geen toegang tot de microfoon? iPhone: Instellingen › Safari › Microfoon, of het aA-menu in de adresbalk.': 'No access to the microphone? iPhone: Settings › Safari › Microphone, or the aA menu in the address bar.',
  'Steun WPM Morse': 'Support WPM Morse',
  'WPM Morse is gratis. Vind je hem nuttig? Trakteer me dan op een kop koffie, een bier of een whisky. Dank je wel, en 73!': 'WPM Morse is free. Do you find it useful? Then treat me to a coffee, a beer or a whisky. Thank you, and 73!',
  Klaar: 'Done',
  // registration
  'Welkom bij WPM Morse': 'Welcome to WPM Morse',
  'Vul je roepnaam en e-mailadres in, dan kun je beginnen. Je krijgt één mail om je adres te bevestigen; daar hoef je niet op te wachten.':
    'Enter your callsign and e-mail address and you can start. You will get one mail to confirm your address; no need to wait for it.',
  Roepnaam: 'Callsign',
  'Geen roepnaam? Vul SWL in.': 'No callsign? Enter SWL.',
  'E-mailadres': 'E-mail address',
  'jij@voorbeeld.nl': 'you@example.com',
  'Meld ongeveer eens per maand dat ik WPM Morse gebruik (mag je leeg laten)': 'Report about once a month that I use WPM Morse (optional)',
  "Richard (PD0IN) bewaart deze gegevens om te weten wie zijn programma's gebruikt.": 'Richard (PD0IN) keeps this data to know who uses his programs.',
  'Lees de privacyverklaring': 'Read the privacy statement',
  Verder: 'Continue',
  Annuleren: 'Cancel',
  Aanmelding: 'Registration',
  Wijzigen: 'Change',
  'Dit is geen geldige roepnaam. Heb je er geen, vul dan SWL in.': 'This is not a valid callsign. If you have none, enter SWL.',
  'Dit is geen geldig e-mailadres.': 'This is not a valid e-mail address.',
  'Bedoel je {adres}? Klopt het zo, tik dan nog eens.': 'Did you mean {adres}? If yours is right, tap again.',
  'Je gegevens zijn verwijderd.': 'Your data has been deleted.',
  '{call}, gebruiker {nr}': '{call}, user {nr}',
  // js/app.js
  'Nog geen geluid gehoord': 'No sound heard yet',
  'Geen microfoon in deze browser': 'No microphone in this browser',
  'Let op: microfoon met ruisonderdrukking': 'Note: microphone with noise reduction',
  'Geen toegang tot de microfoon (zie ⚙︎ › Tips)': 'No access to the microphone (see ⚙︎ › Tips)',
  'Geen microfoon gevonden.': 'No microphone found.',
  'Starten lukte niet ({stap}): {fout}': 'Could not start ({stap}): {fout}',
  microfoon: 'microphone',
  geluidsverwerking: 'audio',
  'Sluit andere apps die de microfoon gebruiken en tik opnieuw op Luisteren.': 'Close other apps that use the microphone and tap Listen again.',
  'Microfoon gestopt: tik op Luisteren': 'Microphone stopped: tap Listen',
  Gestopt: 'Stopped',
  'Terug naar {hz} Hz': 'Back to {hz} Hz',
  'Vast op {hz} Hz': 'Locked on {hz} Hz',
  'Toon: automatisch': 'Pitch: automatic',
  'op {hz} Hz': 'on {hz} Hz',
  'Geen geluid van de microfoon: tik Stop en Luisteren': 'No sound from the microphone: tap Stop, then Listen',
  'Microfoon stil: andere app of AirPods?': 'Microphone silent: another app or AirPods?',
  'Morse gehoord': 'Morse heard',
  'Geen morse, alleen ruis': 'No morse, only noise',
  Gekopieerd: 'Copied',
  'Lukt niet': 'Failed',
  Leeg: 'Empty',
  'Demo: tik op Luisteren': 'Demo: tap Listen',
  'Nieuwe versie {v}: tik om bij te werken': 'New version {v}: tap to update',
  'Decoder uit DX Station V3.': 'Decoder from DX Station V3.',
  'Lezen: {avg} ms per keer (hoogstens {max}).': 'Reading: {avg} ms each time ({max} at most).',
  'Reservedecoder: {fout}.': 'Backup decoder: {fout}.',
  'telefoon te traag': 'phone too slow',
  'Audio: {staat}, {hz} Hz, {s} s gelezen, piek {db} dBFS, microfoon {mic}.': 'Audio: {staat}, {hz} Hz, {s} s read, peak {db} dBFS, microphone {mic}.',
  zuiver: 'clean',
  'met bewerking': 'processed',
};

// choice: 'auto' | 'nl' | 'en'; langs: navigator.languages (the first one is the language of the phone)
export function pickLang(choice, langs) {
  if (choice === 'nl' || choice === 'en') return choice;
  return /^nl\b/i.test((langs && langs[0]) || '') ? 'nl' : 'en';
}

let lang = 'nl';
export const setLang = (l) => (lang = l);
export function t(text, values = {}) {
  const s = lang === 'en' ? EN[text] || text : text;
  return s.replace(/\{(\w+)\}/g, (m, k) => (k in values ? values[k] : m));
}

// the fixed texts of index.html
export function translatePage(root) {
  if (lang !== 'en') return;
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const n = walk.currentNode;
    const key = n.data.replace(/\s+/g, ' ').trim();
    if (EN[key]) n.data = `${/^\s/.test(n.data) ? ' ' : ''}${EN[key]}${/\s$/.test(n.data) ? ' ' : ''}`;
  }
  for (const a of ['title', 'aria-label', 'data-placeholder', 'placeholder']) {
    for (const el of root.querySelectorAll(`[${a}]`)) if (EN[el.getAttribute(a)]) el.setAttribute(a, EN[el.getAttribute(a)]);
  }
}
