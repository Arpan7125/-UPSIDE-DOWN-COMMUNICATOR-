# Upside Down Communicator

[![Tests and demo](https://github.com/Arpan7125/-UPSIDE-DOWN-COMMUNICATOR-/actions/workflows/pages.yml/badge.svg)](https://github.com/Arpan7125/-UPSIDE-DOWN-COMMUNICATOR-/actions/workflows/pages.yml)

A Stranger Things fan project that turns a short message into six kinds of signal, and shows it arriving on a second page.

**[Try the demo](https://arpan7125.github.io/-UPSIDE-DOWN-COMMUNICATOR-/)**. Open the receiver in a second tab, then send a message. It contains flashing lights, which stop if your device is set to reduce motion.

![The sender page with its letter lights, Morse lamp, binary grid, waveform and glyph panels](docs/sender.png)

## The six modes

| Mode | What it does |
|---|---|
| Morse | Blinks a lamp and plays tones for letters and digits |
| Lights | Lights one Christmas bulb per letter, like the wall in the show |
| Binary | Shows each character as 8 bits. Characters that need more are sent as `?` |
| Audio | Plays a tone for each character and draws the wave |
| Glyphs | Shows a symbol for each letter and digit |
| Pulse | Flashes a colour for each character |

There is also a sanity meter. When it runs out the terminal is "possessed" and scrambles what you type, until you find the way out.

## What it does not do

- **It is not encrypted.** The military and secret-lab text is set dressing.
- **It works between tabs of one browser, not between devices.** The pages share messages through `localStorage`.
- **The receiver does not decode the lights or sounds.** It gets the plain text and plays the same signal alongside it.

## Run it

It is plain HTML, CSS and JavaScript, with no build step.

```bash
npm install
npm start      # http://localhost:8080
npm test
```

The tests load the real pages and cover all six modes, repeated messages, messages containing HTML, and broken data. GitHub runs them on every push, and the demo is only updated when they pass.

## Files

| File | Job |
|---|---|
| `js/encoder.js` | Turns text into each kind of signal |
| `js/transmitter.js` | Plays the signal and shares the message |
| `js/receiver.js` | Runs the receiving page |
| `js/sanity.js`, `js/recovery.js` | The sanity meter and the ways out |
| `js/audio.js` | Tones, using the Web Audio API |

## Credits

Built by [Arpan7125](https://github.com/Arpan7125) in February 2026, with contributions from [Corerishi](https://github.com/Corerishi). Tests, bug fixes and the demo were added in December 2026. [Presentation slides](https://www.canva.com/design/DAHAnvmqWys/MOMNqJn8Phm4NgDrLRlPtA/view).

Not affiliated with Netflix or the makers of Stranger Things. MIT licensed, see [LICENSE](LICENSE).
