const frequencySlider = document.getElementById('frequency');
const frequencyValue = document.getElementById('frequencyValue');
const gainSlider = document.getElementById('gain');
const gainValue = document.getElementById('gainValue');

const startButton = document.getElementById('start');
const stopButton = document.getElementById('stop');

const engineStatus = document.getElementById('engineStatus');
const sampleRateLabel = document.getElementById('sampleRate');
const latencyLabel = document.getElementById('latency');

let audioContext;
let pulseNode;

const updateFrequencyLabel = () => {
  frequencyValue.textContent = frequencySlider.value;
};

const updateGainLabel = () => {
  gainValue.textContent = gainSlider.value;
};

const setRunningState = (running) => {
  startButton.disabled = running;
  stopButton.disabled = !running;
  engineStatus.textContent = running ? 'Running (AudioWorklet active)' : 'Not running';
};

const sendParam = (type, value) => {
  if (pulseNode) {
    pulseNode.port.postMessage({ type, value });
  }
};

frequencySlider.addEventListener('input', () => {
  updateFrequencyLabel();
  sendParam('frequency', Number(frequencySlider.value));
});

gainSlider.addEventListener('input', () => {
  updateGainLabel();
  sendParam('gain', Number(gainSlider.value) / 100);
});

startButton.addEventListener('click', async () => {
  if (!audioContext) {
    audioContext = new AudioContext({ latencyHint: 'interactive' });
    await audioContext.audioWorklet.addModule('pulse-processor.js');

    pulseNode = new AudioWorkletNode(audioContext, 'pulse-processor', {
      numberOfInputs: 0,
      numberOfOutputs: 1,
      outputChannelCount: [2],
    });

    pulseNode.connect(audioContext.destination);

    sampleRateLabel.textContent = `${audioContext.sampleRate} Hz`;
    latencyLabel.textContent =
      audioContext.baseLatency != null
        ? `${(audioContext.baseLatency * 1000).toFixed(2)} ms`
        : 'Unavailable';
  }

  await audioContext.resume();

  sendParam('frequency', Number(frequencySlider.value));
  sendParam('gain', Number(gainSlider.value) / 100);

  setRunningState(true);
});

stopButton.addEventListener('click', async () => {
  if (!audioContext) {
    return;
  }

  await audioContext.suspend();
  setRunningState(false);
});

updateFrequencyLabel();
updateGainLabel();
