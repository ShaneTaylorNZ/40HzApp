class PulseProcessor extends AudioWorkletProcessor {
  constructor() {
    super();

    this.frequency = 1000;
    this.gain = 0.3;
    this.phase = 0;
    this.cyclePhase = 0;
    this.wasToneActive = false;

    this.toneDurationSec = 0.001;
    this.repetitionHz = 40;

    this.port.onmessage = (event) => {
      const { type, value } = event.data;
      if (type === 'frequency') {
        this.frequency = Math.min(20000, Math.max(200, value));
      }
      if (type === 'gain') {
        this.gain = Math.min(1, Math.max(0, value));
      }
    };
  }

  process(_inputs, outputs) {
    const output = outputs[0];
    if (!output || output.length === 0) {
      return true;
    }

    const channelCount = output.length;
    const frameCount = output[0].length;

    const cyclePhaseIncrement = this.repetitionHz / sampleRate;
    const toneWindowFraction = this.toneDurationSec * this.repetitionHz;

    for (let i = 0; i < frameCount; i += 1) {
      const isToneActive = this.cyclePhase < toneWindowFraction;

      if (isToneActive && !this.wasToneActive) {
        this.phase = 0;
      }

      let sample = 0;
      if (isToneActive) {
        sample = Math.sin(this.phase) * this.gain;
        this.phase += (2 * Math.PI * this.frequency) / sampleRate;
      }

      for (let channel = 0; channel < channelCount; channel += 1) {
        output[channel][i] = sample;
      }

      this.wasToneActive = isToneActive;
      this.cyclePhase += cyclePhaseIncrement;
      if (this.cyclePhase >= 1) {
        this.cyclePhase -= 1;
      }
    }

    return true;
  }
}

registerProcessor('pulse-processor', PulseProcessor);
