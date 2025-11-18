"use client";

import { useEffect, useRef, useState } from "react";

function createAudioEngine() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) {
    return null;
  }

  const context = new AudioContext();
  const masterGain = context.createGain();
  masterGain.gain.setValueAtTime(0.7, context.currentTime);
  masterGain.connect(context.destination);

  function triggerKick(startTime) {
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(80, startTime);
    osc.frequency.exponentialRampToValueAtTime(40, startTime + 0.2);
    gain.gain.setValueAtTime(1, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.4);
    osc.connect(gain).connect(masterGain);
    osc.start(startTime);
    osc.stop(startTime + 0.4);
  }

  function triggerHat(startTime) {
    const bufferSize = context.sampleRate * 0.2;
    const buffer = context.createBuffer(1, bufferSize, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = context.createBufferSource();
    noise.buffer = buffer;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.6, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.1);
    const filter = context.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.setValueAtTime(8000, startTime);
    noise.connect(filter).connect(gain).connect(masterGain);
    noise.start(startTime);
    noise.stop(startTime + 0.2);
  }

  function triggerDrone(startTime) {
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(220, startTime);
    osc.frequency.linearRampToValueAtTime(200, startTime + 7);
    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(0.2, startTime + 1);
    gain.gain.linearRampToValueAtTime(0.05, startTime + 13);
    gain.gain.linearRampToValueAtTime(0.001, startTime + 15);
    osc.connect(gain).connect(masterGain);
    osc.start(startTime);
    osc.stop(startTime + 15);
  }

  function start() {
    const now = context.currentTime;
    const startTime = now + 0.1;
    const beatDuration = 15;
    const quarter = 0.5;
    triggerDrone(startTime);
    for (let step = 0; step * quarter < beatDuration; step += 1) {
      const t = startTime + step * quarter;
      triggerKick(t);
      triggerHat(t + quarter * 0.45);
    }
    return startTime + beatDuration;
  }

  return {
    context,
    start,
    stop() {
      context.close();
    },
  };
}

export default function MotionLogo() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const audioRef = useRef(null);
  const timeoutRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (audioRef.current) {
        audioRef.current.stop();
      }
    };
  }, []);

  useEffect(() => {
    if (!isPlaying) {
      return;
    }
    if (audioRef.current) {
      audioRef.current.stop();
    }
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    const engine = createAudioEngine();
    audioRef.current = engine;
    if (!engine) {
      setIsPlaying(false);
      setIsFinished(true);
      return;
    }
    const stopAt = engine.start();
    const duration = Math.ceil((stopAt - engine.context.currentTime) * 1000);
    timeoutRef.current = setTimeout(() => {
      setIsPlaying(false);
      setIsFinished(true);
      engine.stop();
    }, duration);
  }, [isPlaying]);

  return (
    <div className="relative flex flex-col items-center gap-12">
      <div
        className={`motion-logo ${isPlaying ? "motion-logo--start" : ""} ${
          isFinished ? "motion-logo--done" : ""
        }`}
      >
        <div className="scaffold scaffold--left" />
        <div className="scaffold scaffold--right" />
        <div className="scaffold scaffold--mid" />
        <div className="beam beam--bottom" />
        <div className="beam beam--top" />
        <div className="glyph glyph--farsi">تهران</div>
        <div className="glyph glyph--title">TEHRAN SOFT</div>
        <div className="glyph glyph--tagline">INDUSTRIAL MOTION</div>
      </div>
      <button
        type="button"
        className="trigger-button"
        disabled={isPlaying}
        onClick={() => {
          setIsFinished(false);
          setIsPlaying(true);
        }}
      >
        {isPlaying ? "Playing…" : isFinished ? "Replay Motion" : "Launch Motion"}
      </button>
    </div>
  );
}
