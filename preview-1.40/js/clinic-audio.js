/* Short field recordings played by clinic actions. */
const clinicAudio = (() => {
  const levels = { bark: 0.36, sniff: 0.56, whine: 0.42, breath: 0.50 };
  const buffers = new Map();
  let context, active, sequence = 0;
  function stop() {
    sequence++;
    if (active) {
      active.stop();
      active = null;
    }
  }
  function sample(key) {
    if (!buffers.has(key)) {
      buffers.set(key, fetch('assets/audio/clinic/' + key + '.mp3')
        .then(response => {
          if (!response.ok) throw Error(response.statusText);
          return response.arrayBuffer();
        })
        .then(bytes => context.decodeAudioData(bytes))
        .catch(error => { buffers.delete(key); throw error; }));
    }
    return buffers.get(key);
  }
  async function play(key) {
    stop();
    const ticket = sequence;
    let fx = 0.58;
    try {
      const value = JSON.parse(localStorage.getItem('paws-preview-1.40-audio-v110'))?.fx;
      if (Number.isFinite(value)) fx = Math.max(0, Math.min(1, value));
    } catch {}
    if (!fx || document.hidden) return;
    try {
      context ??= new (window.AudioContext || window.webkitAudioContext)();
      const [, buffer] = await Promise.all([context.resume(), sample(key)]);
      if (ticket !== sequence || document.hidden) return;
      const source = context.createBufferSource();
      const gain = context.createGain();
      source.buffer = buffer;
      gain.gain.value = fx * levels[key];
      source.connect(gain).connect(context.destination);
      active = source;
      source.onended = () => {
        source.disconnect(); gain.disconnect();
        if (active === source) active = null;
      };
      source.start();
    } catch (error) { console.warn('Clinic audio:', key, error); }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.addEventListener('pagehide', stop);
  return { play, stop };
})();
