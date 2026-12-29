export function playAlertTone(type = "ORDER") {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // Swiggy-style cheerful rising chime notes (Hz)
    const notes =
      type === "PING"
        ? [587.33, 783.99, 1046.5] // D5 -> G5 -> C6 (Rider ping)
        : type === "SUCCESS"
        ? [523.25, 659.25, 783.99, 1046.5] // C5 -> E5 -> G5 -> C6 (Customer status update)
        : [659.25, 880.0, 659.25, 880.0]; // E5 -> A5 double-ring (Partner new order alert)

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);

      gain.gain.setValueAtTime(0.001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.25, now + idx * 0.14 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.25);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.26);
    });
  } catch {
    // Ignore if browser blocks audio before first tap
  }
}
