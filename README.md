# Redline Frontier

**Very hard beta, version 1. Test only, not final.** Expect bugs, unfinished parts and a steep difficulty.

A browser racing game: stunt circuits, drifting and car fights. Built with Three.js and Vite.

Play it: https://redline-game.github.io/

## Run it yourself
Needs Node.js 22 or newer.

```bash
npm install
```
```bash
npm run dev
```
Then open http://localhost:5180. Friend rooms and online Tag need this version, because GitHub Pages cannot run the room server.

## Controls
W A S D drive, hold Space to drift, Shift nitro, C view, R reset on the spot, Esc pause.

## Credits
Models, sounds, textures and the font are by their own authors under Creative Commons and open licences. See [ASSETS.md](ASSETS.md).

## Driving school
Eight short lessons for new players: gas, steer, brake, drift, fill the nitro, use it, jump, flip. It is on the start page until it is done or skipped, and always under Play. The lessons are in `src/game/tutor.js`.

## Party modes
Bomb Rush, Shapeshift, Sumo and Fire Trails, all against the computer. The list is in `src/game/party.js`.

## Beat the clock

You start with 25 seconds. Gates give time back, but never enough. Drifts, jumps, flips and barrels earn the rest.
