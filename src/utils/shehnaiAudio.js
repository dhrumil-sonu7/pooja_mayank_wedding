// Auto-discover audio files in assets/audio/
const audioFiles = import.meta.glob('../../assets/audio/*.{mp3,wav,ogg,m4a}', {
  eager: true,
  import: 'default',
});

function resolveAudioTracks() {
  const entries = Object.entries(audioFiles).map(([filePath, url]) => ({
    name: filePath.split('/').pop()?.toLowerCase() || '',
    url,
  }));

  const eventTrack =
    entries.find((e) => e.name.includes('event-music') || e.name.includes('event_music'))?.url ||
    null;

  const mainTrack =
    entries.find((e) => e.name.includes('wedding-music') || e.name.includes('wedding_music'))?.url ||
    entries.find((e) => e.url !== eventTrack)?.url ||
    null;

  return { mainTrack, eventTrack };
}

const { mainTrack: customMainAudioUrl, eventTrack: customEventAudioUrl } = resolveAudioTracks();

const TARGET_VOLUME = 0.45;
const CROSSFADE_SEC = 0.45;

// Gentle Raag Bhupali (pentatonic Sa Re Ga Pa Dha) fallback synth if no MP3 is uploaded yet
const BHUPALI_NOTES = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63, 293.66];

export function createWeddingAudioController() {
  let audioCtx = null;
  let masterGain = null;
  let mainGain = null;
  let eventGain = null;

  let mainBuffer = null;
  let eventBuffer = null;
  let mainBufferPromise = null;
  let eventBufferPromise = null;

  let mainSource = null;
  let eventSource = null;
  let mainStartedAt = 0;
  let mainOffset = 0;
  let stopTimer = 0;

  let activeTrack = 'main'; // 'main' | 'event'
  let isPlaying = false;
  let playSeq = 0;
  let destroyed = false;

  let droneGain = null;
  let noteTimer = null;
  let step = 0;

  const ensureContext = () => {
    if (destroyed || typeof window === 'undefined') return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;

    if (!audioCtx) {
      audioCtx = new Ctx();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = TARGET_VOLUME;
      masterGain.connect(audioCtx.destination);

      mainGain = audioCtx.createGain();
      mainGain.gain.value = 1;
      mainGain.connect(masterGain);

      eventGain = audioCtx.createGain();
      eventGain.gain.value = 0;
      eventGain.connect(masterGain);
    }
    return audioCtx;
  };

  const fetchAndDecode = (url, ctx) => {
    if (!url || !ctx) return Promise.resolve(null);
    return fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then((arr) => ctx.decodeAudioData(arr))
      .catch(() => null);
  };

  const ensureBuffersLoading = () => {
    const ctx = ensureContext();
    if (!ctx) return;
    if (customMainAudioUrl && !mainBufferPromise) {
      mainBufferPromise = fetchAndDecode(customMainAudioUrl, ctx).then((buf) => {
        if (!destroyed) mainBuffer = buf;
        return buf;
      });
    }
    if (customEventAudioUrl && !eventBufferPromise) {
      eventBufferPromise = fetchAndDecode(customEventAudioUrl, ctx).then((buf) => {
        if (!destroyed) eventBuffer = buf;
        return buf;
      });
    }
  };

  // Start downloading and decoding both MP3s immediately on mount
  ensureBuffersLoading();

  const stopTrackNode = (track, saveOffset = false) => {
    const ctx = audioCtx;
    if (track === 'main') {
      if (mainSource) {
        if (saveOffset && ctx && mainBuffer && mainBuffer.duration > 0) {
          mainOffset = (mainOffset + Math.max(0, ctx.currentTime - mainStartedAt)) % mainBuffer.duration;
        }
        try {
          mainSource.stop();
        } catch {
          // already stopped
        }
        try {
          mainSource.disconnect();
        } catch {
          // ignore
        }
        mainSource = null;
      }
    } else if (eventSource) {
      try {
        eventSource.stop();
      } catch {
        // already stopped
      }
      try {
        eventSource.disconnect();
      } catch {
        // ignore
      }
      eventSource = null;
    }
  };

  const startTrackNode = (track, offsetSec = 0) => {
    const ctx = audioCtx;
    const buffer = track === 'event' ? eventBuffer : mainBuffer;
    const gainNode = track === 'event' ? eventGain : mainGain;
    if (!ctx || !buffer || !gainNode || destroyed) return false;

    stopTrackNode(track, false);

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    src.connect(gainNode);

    const safeOffset = buffer.duration > 0 ? Math.max(0, offsetSec) % buffer.duration : 0;
    src.start(0, safeOffset);

    if (track === 'main') {
      mainSource = src;
      mainStartedAt = ctx.currentTime;
      mainOffset = safeOffset;
    } else {
      eventSource = src;
    }
    return true;
  };

  const startSynth = async () => {
    const ctx = ensureContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      try {
        await Promise.race([ctx.resume(), new Promise((r) => setTimeout(r, 90))]);
      } catch {
        return false;
      }
    }
    if (ctx.state !== 'running') {
      return false;
    }

    if (!droneGain) {
      droneGain = ctx.createGain();
      droneGain.gain.setValueAtTime(0.001, ctx.currentTime);
      droneGain.gain.exponentialRampToValueAtTime(0.055, ctx.currentTime + 1.2);
      droneGain.connect(ctx.destination);

      [130.81, 196.0, 261.63].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        osc.type = i === 0 ? 'triangle' : 'sine';
        osc.frequency.value = freq;
        filter.type = 'lowpass';
        filter.frequency.value = 520;
        const g = ctx.createGain();
        g.gain.value = i === 0 ? 0.5 : 0.25;
        osc.connect(filter);
        filter.connect(g);
        g.connect(droneGain);
        osc.start();
      });
    } else {
      droneGain.gain.cancelScheduledValues(ctx.currentTime);
      droneGain.gain.setTargetAtTime(0.055, ctx.currentTime, 0.3);
    }

    if (!noteTimer) {
      noteTimer = setInterval(() => {
        if (!audioCtx || audioCtx.state !== 'running') return;
        const freq = BHUPALI_NOTES[step % BHUPALI_NOTES.length];
        step += 1;

        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const env = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        env.gain.setValueAtTime(0.0001, now);
        env.gain.exponentialRampToValueAtTime(0.035, now + 0.35);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
        osc.connect(env);
        env.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 2.3);
      }, 2100);
    }
    return true;
  };

  const stopSynth = () => {
    if (noteTimer) {
      clearInterval(noteTimer);
      noteTimer = null;
    }
    if (audioCtx && droneGain) {
      droneGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.2);
    }
  };

  const crossfadeTo = async (nextTrack) => {
    const seq = ++playSeq;
    clearTimeout(stopTimer);
    stopTimer = 0;

    const ctx = ensureContext();
    if (!ctx || ctx.state !== 'running' || !isPlaying || destroyed) return;

    ensureBuffersLoading();

    const targetPromise = nextTrack === 'event' ? eventBufferPromise : mainBufferPromise;
    let buffer = nextTrack === 'event' ? eventBuffer : mainBuffer;
    if (!buffer && targetPromise) {
      buffer = await targetPromise;
    }

    if (seq !== playSeq || !isPlaying || activeTrack !== nextTrack || destroyed) {
      return;
    }

    if (!buffer) {
      if (nextTrack === 'event' && mainBuffer) {
        // Fallback to main track if event track could not decode
        return;
      }
      await startSynth();
      return;
    }

    const incomingGain = nextTrack === 'event' ? eventGain : mainGain;
    const outgoingGain = nextTrack === 'event' ? mainGain : eventGain;
    const outgoingTrack = nextTrack === 'event' ? 'main' : 'event';

    // Always restart event-music.mp3 from 0:00 when entering the itinerary
    const startOffset = nextTrack === 'event' ? 0 : mainOffset;
    startTrackNode(nextTrack, startOffset);

    const now = ctx.currentTime;
    incomingGain.gain.cancelScheduledValues(now);
    incomingGain.gain.setValueAtTime(incomingGain.gain.value, now);
    incomingGain.gain.linearRampToValueAtTime(1, now + CROSSFADE_SEC);

    outgoingGain.gain.cancelScheduledValues(now);
    outgoingGain.gain.setValueAtTime(outgoingGain.gain.value, now);
    outgoingGain.gain.linearRampToValueAtTime(0, now + CROSSFADE_SEC);

    stopTimer = setTimeout(() => {
      stopTimer = 0;
      if (seq === playSeq && activeTrack === nextTrack) {
        stopTrackNode(outgoingTrack, outgoingTrack === 'main');
      }
    }, Math.round(CROSSFADE_SEC * 1000) + 50);
  };

  return {
    prime() {
      const ctx = ensureContext();
      if (!ctx) return;
      ensureBuffersLoading();
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
    },
    setTrack(nextTrack) {
      const normalized = nextTrack === 'event' && customEventAudioUrl ? 'event' : 'main';
      if (normalized === activeTrack) return;
      activeTrack = normalized;

      if (!isPlaying) return;
      crossfadeTo(normalized);
    },
    async play() {
      if (destroyed) return false;
      const ctx = ensureContext();
      if (!ctx) return false;

      ensureBuffersLoading();

      if (ctx.state === 'suspended') {
        try {
          await Promise.race([ctx.resume(), new Promise((r) => setTimeout(r, 90))]);
        } catch {
          return false;
        }
      }

      if (ctx.state !== 'running') {
        return false;
      }

      const seq = ++playSeq;
      clearTimeout(stopTimer);
      stopTimer = 0;
      isPlaying = true;

      if (!customMainAudioUrl && !customEventAudioUrl) {
        return await startSynth();
      }

      const currentTrack = activeTrack;
      const targetPromise = currentTrack === 'event' ? eventBufferPromise : mainBufferPromise;
      let buffer = currentTrack === 'event' ? eventBuffer : mainBuffer;
      if (!buffer && targetPromise) {
        buffer = await targetPromise;
      }

      if (seq !== playSeq || !isPlaying || destroyed) {
        return isPlaying;
      }

      // Active track may have switched while awaiting buffer decode
      const resolvedTrack = activeTrack;
      const resolvedBuffer = resolvedTrack === 'event' ? eventBuffer : mainBuffer;
      if (!resolvedBuffer) {
        return await startSynth();
      }

      stopTrackNode('main', true);
      stopTrackNode('event', false);

      const now = ctx.currentTime;
      mainGain.gain.cancelScheduledValues(now);
      eventGain.gain.cancelScheduledValues(now);
      mainGain.gain.setValueAtTime(resolvedTrack === 'main' ? 1 : 0, now);
      eventGain.gain.setValueAtTime(resolvedTrack === 'event' ? 1 : 0, now);

      startTrackNode(resolvedTrack, resolvedTrack === 'event' ? 0 : mainOffset);
      return true;
    },
    pause() {
      isPlaying = false;
      playSeq++;
      clearTimeout(stopTimer);
      stopTimer = 0;
      stopTrackNode('main', true);
      stopTrackNode('event', false);
      stopSynth();
    },
    destroy() {
      destroyed = true;
      isPlaying = false;
      playSeq++;
      clearTimeout(stopTimer);
      stopTimer = 0;
      stopTrackNode('main', false);
      stopTrackNode('event', false);
      stopSynth();
      if (audioCtx) {
        audioCtx.close().catch(() => {});
        audioCtx = null;
      }
      masterGain = null;
      mainGain = null;
      eventGain = null;
    },
  };
}
