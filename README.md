# Gridiron Ego Football

Ein erster spielbarer MVP eines Ego-American-Football-Spiels mit Three.js.

## Starten

Ein lokaler Webserver ist erforderlich:

```bash
python3 -m http.server 8080
```

Danach `http://localhost:8080` öffnen.

## Steuerung

- **WASD**: Bewegen
- **Maus / Touch-Drag**: Umsehen
- **Leertaste**: Snap / Hike
- **1–4**: Receiver anwerfen
- **Gamepad**: Linker Stick bewegt den Spieler, rechter Stick dreht die Kamera
- **iPad**: Virtueller Joystick links, Touch-Look rechts und Hike/Sprint-Buttons

Der aktuelle MVP enthält ein detailiertes Spielfeld, Stadiontribünen, Flutlichter, Goalposts, Helm-/Ausrüstungsmodelle, ein interaktives Playbook, Receiver-HUD, Passflugbahn und ein Live-Down-/Clock-HUD.
