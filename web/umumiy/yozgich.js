// Mikrofon tovushini audio soatiga bogʻlab, boʻlak-boʻlak beradi (AudioWorklet)
registerProcessor('yozgich', class extends AudioWorkletProcessor {
  constructor() { super(); this.b = new Float32Array(2048); this.n = 0; this.t = 0; }
  process(kirish) {
    const k = kirish[0]?.[0]; if (!k) return true;
    if (!this.n) this.t = currentTime;
    this.b.set(k, this.n); this.n += k.length;
    if (this.n >= this.b.length) { this.port.postMessage([this.t, this.b.slice()]); this.n = 0; }
    return true;
  }
});
