# 40 Hz Pulse Tone App

A small browser app that generates a repeating pulse train:

- **Tone on:** 1 ms
- **Tone off:** 24 ms
- **Repetition:** 40 times/second (40 Hz)
- **Default tone frequency:** 1000 Hz
- **Adjustable frequency range:** 200 Hz to 20,000 Hz

## Run locally

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Accuracy notes

The pulse timing is generated inside an **AudioWorklet** at audio-sample granularity, which is the most accurate timing path available in browser JavaScript for steady playback.

Bluetooth output can still add unpredictable delay/jitter from codec and transport buffering. The generated stream timing remains consistent, but arrival timing at the speaker is constrained by Bluetooth hardware/codec behavior.
