/** Tiny 8-bit blips via WebAudio. Lazily creates the AudioContext on first
 * use so it starts only after a real user gesture (click/tap). */

let ctx: AudioContext | null = null

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    ctx = new Ctor()
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

export function blip(
  frequencies: number[],
  opts: { type?: OscillatorType; length?: number; volume?: number } = {},
) {
  const audio = getCtx()
  if (!audio) return
  const { type = 'square', length = 0.08, volume = 0.04 } = opts
  frequencies.forEach((freq, i) => {
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    osc.type = type
    osc.frequency.value = freq
    osc.connect(gain)
    gain.connect(audio.destination)
    const start = audio.currentTime + i * length
    gain.gain.setValueAtTime(volume, start)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length * 0.9)
    osc.start(start)
    osc.stop(start + length)
  })
}
