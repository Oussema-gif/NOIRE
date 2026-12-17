// Slow amplitude modulation and a different open chord for each atmosphere.
export function sound(control: HTMLButtonElement) {
  const chords = [
    [110, 164.81, 220.2, 329.63],
    [130.81, 196, 261.8, 392],
    [98, 146.83, 196.3, 293.66],
  ]
  let index = 0,
    ctx: AudioContext | undefined,
    master: GainNode | undefined
  let voices: OscillatorNode[] = []
  function stop() {
    if (!ctx || !master) return
    const previous = ctx
    master.gain.setTargetAtTime(0, previous.currentTime, 0.07)
    setTimeout(() => void previous.close(), 420)
    ctx = undefined
    voices = []
  }
  control.onclick = () => {
    if (ctx) stop()
    else {
      ctx = new AudioContext()
      master = ctx.createGain()
      master.gain.value = 0
      master.connect(ctx.destination)
      const bus = master
      voices = chords[index].map((frequency, i) => {
        const voice = ctx!.createOscillator()
        voice.frequency.value = frequency
        const level = ctx!.createGain()
        level.gain.value = 0.071 / (i + 1)
        const lfo = ctx!.createOscillator()
        const depth = ctx!.createGain()
        depth.gain.value = 0.044 / (i + 1)
        lfo.frequency.value = 0.055 + i * 0.025
        lfo.connect(depth).connect(level.gain)
        voice.connect(level).connect(bus)
        voice.start()
        lfo.start()
        return voice
      })
      master.gain.setTargetAtTime(1, ctx.currentTime, 0.45)
      void ctx.resume()
    }
    control.setAttribute('aria-pressed', String(!!ctx))
    control.querySelector('span')!.textContent = ctx ? 'Sound on' : 'Sound off'
    control.setAttribute('aria-label', ctx ? 'Sound on' : 'Sound off')
  }
  return {
    stop,
    select(n: number) {
      index = n
      voices.forEach((v, i) => v.frequency.setTargetAtTime(chords[n][i], ctx!.currentTime, 0.18))
    },
    pause(hidden: boolean) {
      if (ctx) void (hidden ? ctx.suspend() : ctx.resume())
    },
  }
}
