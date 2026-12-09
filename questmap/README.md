# Side Quest

A real, GPS-accurate map (OpenStreetMap data) reskinned as a flat open-world-game radar,
for giving each other little real-life missions: "pick up the dry cleaning", "buy flowers".

- Day skin (lilac ground, periwinkle blocks, white streets) and neon night skin; Auto switches at 7pm/6am.
- Missions have a giver letter, heart reward, note, icon and a map location (here, pick on map, or search).
- Edge blip with distance when the mission is off-screen; GPS route line with ETA (walk / bike / drive).
- Arriving within 75 m buzzes and offers "Mission done"; finishing plays a "Mission passed" screen and banks hearts.
- Send a mission: ⋯ → Send to someone. The receiver shares that message to Side Quest, or pastes it in Missions → Import.

Download: the `sidequest` release on GitHub (built by CI on every push).

The web app lives in `src/main/assets/web` and also runs in any browser:
`cd src/main/assets/web && python3 -m http.server`, then open http://localhost:8000.

Services: OpenFreeMap tiles, Photon geocoding, FOSSGIS OSRM routing. All free, no API keys.
