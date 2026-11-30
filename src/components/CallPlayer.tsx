"use client";

// Plays a past call: the real recording for phone calls; for browser calls the
// parent's recorded answers with the caller's lines spoken in between; and when
// nothing was recorded (typed answers, the sample family) the whole
// conversation re-spoken in two voices.

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { getLanguage } from "@/lib/languages";
import { loadClips, playAudio, stopAudio } from "@/lib/recorder";
import { speak, stopSpeaking, warmVoices } from "@/lib/speech";
import type { CallRecord, Parent } from "@/lib/types";

let stopOthers: (() => void) | null = null;

// The sample family's father has pre-recorded lines (public/voices, an elderly
// male Hindi voice made with Kokoro): browsers have no male Hindi voice.
const RECORDED_SAMPLE = /^seed-papa-\d+$/;
const MALE = /^(papa|pitaji|babuji|appa|abbu|abba|baba|dada|nana|bapu|bauji)\b/i;
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function CallPlayer({ call, parent, className = "" }: { call: CallRecord; parent: Parent; className?: string }) {
  const [playing, setPlaying] = useState(false);
  const token = useRef(0);
  const stop = () => { token.current++; stopSpeaking(); stopAudio(); setPlaying(false); };
  useEffect(() => () => { token.current++; }, []);
  // Get ready before the click: voices loaded, the recording already buffering.
  const preloaded = useRef<HTMLAudioElement | null>(null);
  useEffect(() => {
    warmVoices();
    if (!call.retellCallId) return;
    const a = new Audio(`/api/phone/recording?id=${encodeURIComponent(call.retellCallId)}`);
    a.preload = "auto";
    preloaded.current = a;
    return () => { a.src = ""; preloaded.current = null; };
  }, [call.retellCallId]);
  useEffect(() => { if (playing) stop(); }, [call.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const recorded = Boolean(call.retellCallId || call.hasClips);
  const turns = call.transcript.filter((t) => t.text && t.text !== "[silence]");
  if (!turns.length && !call.retellCallId) return null;

  const play = async () => {
    if (playing) { stop(); stopOthers = null; return; }
    stopOthers?.();
    stopOthers = stop;
    const me = ++token.current;
    setPlaying(true);
    const locale = getLanguage(parent.language).speech;
    if (call.retellCallId) {
      await playAudio(preloaded.current ?? `/api/phone/recording?id=${encodeURIComponent(call.retellCallId)}`);
    } else {
      const clips: Record<number, Blob | HTMLAudioElement> = call.hasClips ? (await loadClips(call.id)) ?? {} : {};
      if (RECORDED_SAMPLE.test(call.id)) {
        call.transcript.forEach((t, i) => {
          if (t.role !== "parent") return;
          const a = new Audio(`/voices/${call.id}-${i}.mp3`);
          a.preload = "auto";
          clips[i] = a;
        });
      }
      for (const [i, t] of call.transcript.entries()) {
        if (me !== token.current) return;
        if (!t.text || t.text === "[silence]") continue;
        const text = t.text.replace(/^\[unclear\]\s*/, "");
        if (t.role === "ai") await speak(text, locale);
        else if (clips[i]) await playAudio(clips[i]);
        else await speak(text, locale, 0.9, MALE.test(parent.callName) ? "parent-male" : "parent");
      }
    }
    if (me === token.current) { setPlaying(false); stopOthers = null; }
  };

  return (
    <button onClick={play} className={`flex w-full items-center gap-4 rounded-full bg-white/70 py-2 pl-2 pr-5 text-left transition hover:bg-white ${className}`} aria-label={playing ? "Stop" : "Listen to the call"}>
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-lav-2 text-ink">
        {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 translate-x-px" fill="currentColor" />}
      </span>
      <span className="flex h-6 min-w-0 flex-1 items-center gap-[3px] overflow-hidden" aria-hidden>
        {Array.from({ length: 42 }).map((_, i) => (
          <span key={i} className={`w-[3px] shrink-0 rounded-full bg-iris/50 ${playing ? "wave-bar" : ""}`} style={{ height: `${30 + ((i * 37) % 70)}%`, animationDelay: `${(i % 7) * 0.08}s` }} />
        ))}
      </span>
      <span className="shrink-0 text-right text-[14px] font-medium leading-tight text-muted">
        {playing ? "Stop" : "Listen to the call"}
        {!playing && <span className="block text-[11.5px] font-normal">{recorded ? `Recording${call.durationSec ? ` · ${mmss(call.durationSec)}` : ""}` : "Replay"}</span>}
      </span>
    </button>
  );
}
