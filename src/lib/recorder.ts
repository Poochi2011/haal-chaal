"use client";

// Call recordings.
// - Real phone calls: Retell records them; we play them through /api/phone/recording.
// - In-browser calls: the browser can't capture its own speaking voice, so we
//   record the parent's answers from the mic and replay the call with the
//   caller's lines spoken again in between. Clips live in IndexedDB (too big
//   for localStorage) and never leave the device.

const DB = "haalchaal-audio";
const STORE = "clips";

function db(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

/** Saves one call's answer clips, keyed by transcript index. */
export async function saveClips(callId: string, clips: Record<number, Blob>): Promise<boolean> {
  if (!Object.keys(clips).length) return false;
  try {
    const d = await db();
    await new Promise<void>((resolve, reject) => {
      const tx = d.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(clips, callId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return true;
  } catch {
    return false;
  }
}

export async function loadClips(callId: string): Promise<Record<number, Blob> | null> {
  try {
    const d = await db();
    return await new Promise((resolve) => {
      const r = d.transaction(STORE).objectStore(STORE).get(callId);
      r.onsuccess = () => resolve((r.result as Record<number, Blob>) ?? null);
      r.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

/** Records the mic during one call; start()/stop() once per answer. Never throws. */
export function callRecorder() {
  let stream: MediaStream | null = null;
  let rec: MediaRecorder | null = null;
  let chunks: Blob[] = [];
  return {
    async start() {
      try {
        if (typeof MediaRecorder === "undefined") return;
        if (rec && rec.state !== "inactive") { try { rec.stop(); } catch {} }
        stream ??= await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
        chunks = [];
        rec = new MediaRecorder(stream);
        rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
        rec.start();
      } catch { rec = null; }
    },
    stop(): Promise<Blob | null> {
      const r = rec;
      rec = null;
      if (!r || r.state === "inactive") return Promise.resolve(null);
      return new Promise((resolve) => {
        r.onstop = () => resolve(chunks.length ? new Blob(chunks, { type: r.mimeType }) : null);
        try { r.stop(); } catch { resolve(null); }
      });
    },
    close() {
      try { rec?.stop(); } catch {}
      stream?.getTracks().forEach((t) => t.stop());
      stream = null;
    },
  };
}

let current: HTMLAudioElement | null = null;

/** Plays an audio URL or blob; resolves when it ends or is stopped. */
export function playAudio(src: string | Blob | HTMLAudioElement): Promise<void> {
  stopAudio();
  const url = typeof src === "string" ? src : src instanceof Blob ? URL.createObjectURL(src) : "";
  const a = src instanceof HTMLAudioElement ? src : new Audio(url);
  if (src instanceof HTMLAudioElement) a.currentTime = 0;
  current = a;
  return new Promise((resolve) => {
    const done = () => { if (src instanceof Blob) URL.revokeObjectURL(url); if (current === a) current = null; resolve(); };
    a.onended = a.onerror = a.onpause = done;
    a.play().catch(done);
  });
}

export function stopAudio() {
  if (current) { const a = current; current = null; a.pause(); }
}
