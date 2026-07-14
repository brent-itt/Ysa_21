import { useCallback, useEffect, useRef, useState } from 'react';

const notes = [
  [392, 0.28], [392, 0.28], [440, 0.55], [392, 0.55], [523.25, 0.55], [493.88, 1.05],
  [392, 0.28], [392, 0.28], [440, 0.55], [392, 0.55], [587.33, 0.55], [523.25, 1.05],
  [392, 0.28], [392, 0.28], [783.99, 0.55], [659.25, 0.55], [523.25, 0.55], [493.88, 0.55], [440, 0.65],
  [698.46, 0.28], [698.46, 0.28], [659.25, 0.55], [523.25, 0.55], [587.33, 0.55], [523.25, 1.2],
];

function addTone(context, destination, frequency, start, duration) {
  const oscillator = context.createOscillator();
  const overtone = context.createOscillator();
  const gain = context.createGain();
  const overtoneGain = context.createGain();

  oscillator.type = 'triangle';
  overtone.type = 'sine';
  oscillator.frequency.setValueAtTime(frequency, start);
  overtone.frequency.setValueAtTime(frequency * 2, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.18, start + 0.035);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  overtoneGain.gain.setValueAtTime(0.0001, start);
  overtoneGain.gain.exponentialRampToValueAtTime(0.045, start + 0.03);
  overtoneGain.gain.exponentialRampToValueAtTime(0.0001, start + duration * 0.8);

  oscillator.connect(gain).connect(destination);
  overtone.connect(overtoneGain).connect(destination);
  oscillator.start(start);
  overtone.start(start);
  oscillator.stop(start + duration + 0.05);
  overtone.stop(start + duration + 0.05);
}

export function useBirthdayMusic() {
  const contextRef = useRef(null);
  const masterRef = useRef(null);
  const loopTimerRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.64);

  const playLoop = useCallback(() => {
    const context = contextRef.current;
    const master = masterRef.current;
    if (!context || !master) return;

    let cursor = context.currentTime + 0.07;
    let loopLength = 0;
    notes.forEach(([frequency, duration]) => {
      addTone(context, master, frequency, cursor, duration * 0.92);
      cursor += duration;
      loopLength += duration;
    });

    loopTimerRef.current = window.setTimeout(playLoop, Math.max(300, (loopLength - 0.08) * 1000));
  }, []);

  const startMusic = useCallback(async () => {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    if (!contextRef.current) {
      const context = new AudioContextClass();
      const master = context.createGain();
      master.gain.value = volume;
      master.connect(context.destination);
      contextRef.current = context;
      masterRef.current = master;
    }

    await contextRef.current.resume();
    window.clearTimeout(loopTimerRef.current);
    playLoop();
    setIsPlaying(true);
  }, [playLoop, volume]);

  const pauseMusic = useCallback(async () => {
    window.clearTimeout(loopTimerRef.current);
    if (contextRef.current?.state === 'running') await contextRef.current.suspend();
    setIsPlaying(false);
  }, []);

  const toggleMusic = useCallback(() => {
    if (isPlaying) pauseMusic();
    else startMusic();
  }, [isPlaying, pauseMusic, startMusic]);

  const changeVolume = useCallback((nextVolume) => {
    setVolume(nextVolume);
    if (masterRef.current && contextRef.current) {
      masterRef.current.gain.setTargetAtTime(nextVolume, contextRef.current.currentTime, 0.03);
    }
  }, []);

  useEffect(() => () => {
    window.clearTimeout(loopTimerRef.current);
    contextRef.current?.close();
  }, []);

  return { isPlaying, volume, startMusic, pauseMusic, toggleMusic, changeVolume };
}
