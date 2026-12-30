/** Sonido de la ruleta, generado en el navegador: no se descarga ningún archivo. */
let context: AudioContext | undefined;
let output: GainNode | undefined;

function beep(at: number, pitch: number, seconds: number, volume: number, type: OscillatorType) {
  const tone = new OscillatorNode(context!, { type, frequency: pitch });
  const envelope = new GainNode(context!, { gain: volume });
  envelope.gain.setValueAtTime(volume, at);
  envelope.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
  tone.connect(envelope).connect(output!);
  tone.start(at);
  tone.stop(at + seconds);
}

/** Programa un golpe por cada línea y dos notas al final. Los tiempos van en ms desde ahora. */
export function playSpin(ticks: readonly number[], end: number) {
  stopSound();
  try {
    context ??= new AudioContext();
    void context.resume();
    output = new GainNode(context, { gain: 0.25 });
    output.connect(context.destination);
  } catch {
    // Sin audio, la ruleta gira en silencio
    return;
  }
  const start = context.currentTime;
  for (const time of ticks) beep(start + time / 1000, 1500, 0.03, 0.5, "square");
  beep(start + end / 1000, 660, 0.18, 1, "triangle");
  beep(start + end / 1000 + 0.14, 990, 0.45, 1, "triangle");
}

export function stopSound() {
  output?.disconnect();
  output = undefined;
}
