# Almsturm

Tower Defense in den bayerischen Bergen, als Web-App für das iPad. 50 Level, jedes eine Stufe vom Neandertaler bis heute, jedes mit Endgegner. Läuft nach dem ersten Öffnen ohne Internet.

## Auf das iPad bringen
1. Ordner auf einen Webspace mit HTTPS legen, zum Beispiel GitHub Pages. Ein Build ist nicht nötig.
2. Adresse in Safari öffnen und warten, bis im Menü „Offline bereit“ steht.
3. Teilen, dann „Zum Home-Bildschirm“. Danach startet das Spiel auch im Flugmodus.

Bei jeder Änderung `VERSION` in `sw.js` erhöhen, sonst behalten Geräte die alte Fassung.

## Entwickeln
- `npm start`: lokal auf http://localhost:8080
- `npm test`: ein Computerspieler spielt die ganze Kampagne und prüft Schwierigkeit und Regeln
- `node test/browser.mjs`: Bedienung, Spielstand und Offline-Start im Browser (braucht Playwright)
- `node test/save.mjs`: Spielstand bleibt auch ohne Browserspeicher erhalten (braucht Playwright)

| Datei | Inhalt |
|---|---|
| `js/engine.js` | Regeln, Türme, Gegner, Werkstatt, Gipfelfunde |
| `js/levels.js` | Karten, Wellen, Schwierigkeit, Belohnungen |
| `js/people.js` | die 50 Menschheitsstufen |
| `js/world.js` | 3D-Landschaft, Licht, Kamera, Effekte |
| `js/models.js`, `js/kit.js` | Figuren, Türme, Hütte, Bäume und ihr Baukasten |
| `js/save.js` | Spielstand: lokal und im Artifact-Speicher |
| `vendor/three.module.min.js` | Three.js r170 (MIT-Lizenz) |
| `js/main.js`, `js/sound.js` | Bedienung, Darstellung, Klänge |

Schrift: Fredoka (SIL Open Font License, siehe `fonts/`).
