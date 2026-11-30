"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Heart, PhoneCall, UserPlus } from "lucide-react";
import { Avatar, SunriseHills } from "@/components/bits";
import { cleanMedicines, MedicineEditor } from "@/components/MedicineEditor";
import { PhotoPicker } from "@/components/PhotoPicker";
import { LANGUAGES } from "@/lib/languages";
import { toE164 } from "@/lib/phone";
import { blankParent } from "@/lib/seed";
import { markOnboarded, resetDemo, saveCalls, saveHousehold, setActiveId } from "@/lib/store";
import type { Parent } from "@/lib/types";

const field = "w-full rounded-2xl border border-line bg-white px-4 py-4 text-[17px] text-ink outline-none focus:border-iris";

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[15px] font-semibold text-ink">{label}{hint && <span className="mt-0.5 block text-[13px] font-normal text-muted">{hint}</span>}</span>
      {children}
    </label>
  );
}

export default function WelcomePage() {
  const router = useRouter();
  const [step, setStep] = useState(0);           // 0 intro · 1 you · 2 parent · 3 language · 4 medicines · 5 done
  const [childName, setChildName] = useState("");
  const [childPhone, setChildPhone] = useState("");
  const [parents, setParents] = useState<Parent[]>([]);
  const [p, setP] = useState<Parent>(blankParent());
  const set = <K extends keyof Parent>(k: K, v: Parent[K]) => setP({ ...p, [k]: v });

  const phoneOk = !p.phone.trim() || toE164(p.phone) !== null;
  const canNext: Record<number, boolean> = {
    1: childName.trim().length > 0 && (!childPhone.trim() || toE164(childPhone) !== null),
    2: p.name.trim().length > 0 && phoneOk,
    3: true,
    4: true,
  };

  const useSample = () => { resetDemo(); markOnboarded(); router.push("/"); };

  const commitParent = () => {
    const clean: Parent = {
      ...p,
      name: p.name.trim(),
      callName: p.callName.trim() || p.name.trim(),
      phone: p.phone.trim() ? toE164(p.phone)! : "",
      medicines: cleanMedicines(p.medicines),
    };
    setParents((list) => [...list.filter((x) => x.id !== clean.id), clean]);
    setStep(5);
  };

  const addAnother = () => { setP(blankParent()); setStep(2); };

  const finish = (dest: string) => {
    saveHousehold({ childName: childName.trim(), childPhone: childPhone.trim() ? toE164(childPhone)! : "", parents });
    saveCalls([]);
    setActiveId(parents[0].id);
    markOnboarded();
    router.push(dest);
  };

  const progress = Math.min(step, 4);

  return (
    <div className="relative flex min-h-[100dvh] flex-col overflow-hidden">
      {/* Sunrise behind the whole page, fading into the cream at the bottom. */}
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
        <SunriseHills className="absolute inset-x-0 top-0 h-[70vh] w-full sm:h-[78vh]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(251,246,241,0)_0%,rgba(251,246,241,0.15)_35%,rgba(251,246,241,0.85)_62%,#fbf6f1_78%)]" />
        <div className="absolute -left-32 top-[55vh] h-80 w-80 rounded-full bg-peach-2/60 blur-3xl" />
        <div className="absolute -right-24 top-[70vh] h-72 w-72 rounded-full bg-lav-2/60 blur-3xl" />
      </div>

      <div className="relative z-10 flex items-center gap-2.5 px-6 pt-6 text-ink">
        <Heart className="h-6 w-6" strokeWidth={2.2} /><span className="text-[20px] font-semibold tracking-tight">Haal Chaal</span>
      </div>

      <div className="relative z-10 mx-auto mt-8 w-full max-w-xl flex-1 px-4 pb-10 sm:mt-16 sm:px-5">
        <div className="rise relative overflow-hidden rounded-[28px] border border-white/70 bg-[#fffdfb]/85 p-5 shadow-[0_1px_2px_rgba(20,26,58,0.05),0_30px_60px_-30px_rgba(150,80,30,0.35)] backdrop-blur-xl sm:p-8">
          <div className="absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,#f6b26b,#e07b24,#5b4fd6)]" aria-hidden />
          {step > 0 && step < 5 && (
            <div className="mb-6 flex gap-1.5" aria-label={`Step ${progress} of 4`}>
              {[1, 2, 3, 4].map((i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= progress ? "bg-iris" : "bg-cream-2"}`} />)}
            </div>
          )}

          {step === 0 && (
            <>
              <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-amber">For parents who live alone</p>
              <h1 className="mt-2 text-[28px] font-semibold leading-[1.12] tracking-[-0.02em] text-ink sm:text-[34px]">A daily call for your parents, in their own language.</h1>
              <p className="mt-3 text-[16px] leading-relaxed text-ink-2">
                Every evening Haal-Chaal rings them, asks about medicines, food and mood, and remembers yesterday. You get a short summary, and an alert if something is wrong.
              </p>

              {/* What a call looks like */}
              <div className="mt-6 rounded-3xl bg-[linear-gradient(160deg,#f1edfc,#fdeee2)] p-4 sm:p-5" aria-label="Example call">
                <div className="flex items-center gap-2 text-[12px] font-semibold text-muted">
                  <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-leaf/60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-leaf" /></span>
                  7:00 pm · calling Mummy-ji
                </div>
                <div className="mt-3 space-y-2 text-[15px] leading-snug">
                  <p className="w-fit max-w-[85%] rounded-2xl rounded-tl-md bg-white px-3.5 py-2 text-ink shadow-sm">नमस्ते मम्मी-जी! आज BP की गोली ली?</p>
                  <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-tr-md bg-navy px-3.5 py-2 text-white">हाँ बेटा, ले ली। घुटना थोड़ा दुख रहा है।</p>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5 text-[12.5px] font-medium">
                  <span className="rounded-full bg-leaf-soft px-2.5 py-1 text-leaf">✓ BP tablet</span>
                  <span className="rounded-full bg-leaf-soft px-2.5 py-1 text-leaf">✓ Ate well</span>
                  <span className="rounded-full bg-peach-2 px-2.5 py-1 text-amber">Knee pain</span>
                </div>
              </div>

              <p className="mt-4 text-[14px] text-muted">They don&apos;t install anything. They just pick up and talk.</p>
              <div className="mt-6 flex flex-col gap-3">
                <button onClick={() => setStep(1)} className="flex items-center justify-center gap-2 rounded-2xl bg-navy px-6 py-4 text-[16px] font-semibold text-white shadow-[0_10px_24px_-12px_rgba(31,39,71,0.7)] transition hover:bg-navy-2">
                  Set up my parents <ArrowRight className="h-5 w-5" />
                </button>
                <button onClick={useSample} className="rounded-2xl border border-line bg-white/70 px-6 py-4 text-[16px] font-semibold text-ink transition hover:bg-white">
                  Explore with a sample family
                </button>
              </div>
            </>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-[26px] font-bold text-ink">First, what&apos;s your name?</h2>
              <p className="-mt-2 text-[15px] text-muted">You&apos;ll see the summaries and alerts. The daily call goes to your parents; you only get a call in an emergency.</p>
              <Field label="Your name"><input autoFocus className={field} placeholder="e.g. Riya" value={childName} onChange={(e) => setChildName(e.target.value)} /></Field>
              <Field label="Your phone number" hint="Optional. If a parent mentions chest pain, a fall or similar, we ring you right away.">
                <input type="tel" inputMode="tel" autoComplete="off" className={field} placeholder="e.g. 98765 43210" value={childPhone} onChange={(e) => setChildPhone(e.target.value)} />
                {childPhone.trim() && !toE164(childPhone) && <span className="mt-1 block text-[13px] text-alarm">Enter a 10-digit Indian mobile number, or include the country code.</span>}
              </Field>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-[26px] font-bold text-ink">{parents.length ? "Who else should we call?" : "Who should we call?"}</h2>
              <PhotoPicker parent={p} onChange={(photo) => set("photo", photo)} />
              <Field label="Parent's name"><input autoFocus className={field} placeholder={parents.length ? "e.g. Ramesh Chandra" : "e.g. Kamla Devi"} value={p.name} onChange={(e) => set("name", e.target.value)} /></Field>
              <Field label="What do you call them?" hint="The call greets them this way">
                <input className={field} placeholder="e.g. Mummy-ji or Papa" value={p.callName} onChange={(e) => set("callName", e.target.value)} />
              </Field>
              <Field label="Their phone number" hint="Haal-Chaal rings this phone every day. You can add it later.">
                <input type="tel" inputMode="tel" autoComplete="off" className={`${field} ${phoneOk ? "" : "border-alarm"}`} placeholder="e.g. 98765 43210" value={p.phone} onChange={(e) => set("phone", e.target.value)} />
                {!phoneOk && <span className="mt-1 block text-[13px] text-alarm">Enter a 10-digit Indian mobile number, or include the country code.</span>}
              </Field>
              <Field label="Their city"><input className={field} placeholder="e.g. Lucknow" value={p.city} onChange={(e) => set("city", e.target.value)} /></Field>
            </div>
          )}

          {step === 3 && (
            <>
              <h2 className="text-[26px] font-bold text-ink">Which language does {p.callName || p.name || "they"} speak?</h2>
              <p className="mt-1 text-[15px] text-muted">The call speaks and listens in this language. Mixing in English words is fine.</p>
              <div className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-3">
                {LANGUAGES.map((l) => (
                  <button key={l.code} type="button" aria-pressed={p.language === l.code} onClick={() => set("language", l.code)} className={`relative rounded-2xl border-2 px-4 py-3.5 text-left transition ${p.language === l.code ? "border-iris bg-lav" : "border-line bg-white hover:border-lav-2"}`}>
                    <span className="block text-[21px] font-semibold text-ink">{l.native}</span>
                    <span className="text-[14px] text-muted">{l.name}</span>
                    {p.language === l.code && <span className="absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full bg-iris text-white"><Check className="h-4 w-4" strokeWidth={3} /></span>}
                  </button>
                ))}
              </div>
              <div className="mt-5 space-y-4">
                <Field label="Daily call time"><input type="time" className={field} value={p.callTime} onChange={(e) => set("callTime", e.target.value)} /></Field>
                <Field label="Custom greeting" hint={`Optional. The first thing they hear each day, e.g. "Namaste ${p.callName || "Mummy-ji"}, ${childName || "Riya"} ki taraf se pranaam!"`}>
                  <input className={field} placeholder={`e.g. Namaste ${p.callName || "Mummy-ji"}!`} value={p.greeting} onChange={(e) => set("greeting", e.target.value)} />
                </Field>
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <h2 className="text-[26px] font-bold text-ink">Which medicines should we ask about?</h2>
              <p className="mb-4 mt-1 text-[15px] text-muted">Add each medicine and pick when it&apos;s taken. Use the words {p.callName || "your parent"} uses. You can skip this.</p>
              <MedicineEditor value={p.medicines} onChange={(m) => set("medicines", m)} />
            </>
          )}

          {step === 5 && (
            <>
              <h2 className="text-[26px] font-bold text-ink">All set, {childName}.</h2>
              <p className="mt-1 text-[15px] text-muted">Each parent gets their own call, in their own language.</p>
              <ul className="mt-5 space-y-2.5">
                {parents.map((x) => (
                  <li key={x.id} className="flex items-center gap-3 rounded-2xl border border-line bg-cream/60 p-3">
                    <Avatar parent={x} className="h-12 w-12" textClass="text-base" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[17px] font-semibold text-ink">{x.callName}</p>
                      <p className="truncate text-[14px] text-muted">
                        {LANGUAGES.find((l) => l.code === x.language)?.name} · {x.callTime} · {x.medicines.length} medicine{x.medicines.length === 1 ? "" : "s"}{x.phone ? "" : " · no phone yet"}
                      </p>
                    </div>
                    <Check className="h-5 w-5 shrink-0 text-leaf" />
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-col gap-3">
                <button onClick={() => finish("/call")} className="flex items-center justify-center gap-2 rounded-2xl bg-leaf px-6 py-4 text-[17px] font-semibold text-white">
                  <PhoneCall className="h-5 w-5" /> Hear a demo of {parents[0]?.callName}&apos;s call
                </button>
                {parents.length < 4 && (
                  <button onClick={addAnother} className="flex items-center justify-center gap-2 rounded-2xl border border-line bg-white px-6 py-4 text-[16px] font-semibold text-ink">
                    <UserPlus className="h-5 w-5" /> Add {parents.length === 1 ? "your other parent" : "another person"}
                  </button>
                )}
                <button onClick={() => finish("/")} className="py-2 text-[15px] font-medium text-muted">Go to my dashboard</button>
              </div>
            </>
          )}

          {step > 0 && step < 5 && (
            <div className="mt-8 flex gap-3">
              <button type="button" onClick={() => setStep(step === 2 && parents.length ? 5 : step - 1)} className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-line bg-white text-ink" aria-label="Back"><ArrowLeft className="h-5 w-5" /></button>
              <button
                type="button"
                disabled={!canNext[step]}
                onClick={() => (step === 4 ? commitParent() : setStep(step + 1))}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-navy px-6 py-4 text-[17px] font-semibold text-white disabled:opacity-40"
              >
                {step === 4 ? "Save parent" : "Next"} <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
