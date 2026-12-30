const notes = {
  jump: [345, 440], air: [523, 698], spring: [390, 587, 830], coin: [784, 1047],
  stomp: [310, 480], dash: [220, 380], good: [523, 659, 784], retry: [285, 160],
  bad: [395, 330], portal: [330, 523, 784], clear: [523, 659, 784, 1047], flag: [440, 660]
};

export class Sound {
  enabled = false;

  async toggle() {
    if (this.enabled) return (this.enabled = false);
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    try {
      this.context ||= new Audio();
      await this.context.resume();
      this.enabled = true;
      this.play("good");
    } catch {
      this.enabled = false;
    }
    return this.enabled;
  }

  play(name, rate = 1) {
    if (!this.enabled || this.context.state !== "running") return;
    for (const [i, pitch] of notes[name].entries()) {
      const time = this.context.currentTime + i * .058;
      const osc = this.context.createOscillator();
      const gain = this.context.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(pitch * rate, time);
      gain.gain.setValueAtTime(.0001, time);
      gain.gain.exponentialRampToValueAtTime(.068, time + .011);
      gain.gain.exponentialRampToValueAtTime(.0001, time + .115);
      osc.connect(gain).connect(this.context.destination);
      osc.start(time);
      osc.stop(time + .12);
    }
  }
}
