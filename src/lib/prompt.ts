// The call's instructions, shared by the in-browser call (/api/turn) and the
// real phone call (Retell), so both behave the same way.

import { getLanguage } from "./languages";
import type { Parent } from "./types";
import { doseText } from "./types";

export function scriptName(code: string): string {
  return code === "en" ? "English (Latin script)" : code === "hi" || code === "mr" ? "Devanagari script" : `${getLanguage(code).name} script`;
}

// Small spoken acknowledgements, per language, so the style example never
// pulls the call into another language.
const ACKS: Record<string, string> = {
  hi: `"अच्छा", "अरे वाह", "हम्म, समझ गई"`,
  en: `"I see", "oh, that's lovely", "mm, I understand"`,
  mr: `"बरं", "अरे वा", "हो, समजलं"`,
  bn: `"আচ্ছা", "বাহ্", "হুঁ, বুঝলাম"`,
  ta: `"சரி", "அடடா", "ம், புரிஞ்சுது"`,
  te: `"సరే", "అబ్బా", "ఊ, అర్థమైంది"`,
  kn: `"ಸರಿ", "ಅಯ್ಯೋ", "ಹ್ಞೂ, ಗೊತ್ತಾಯ್ತು"`,
  gu: `"સારું", "અરે વાહ", "હમ્મ, સમજાયું"`,
  ml: `"ശരി", "ആഹാ", "ഉം, മനസ്സിലായി"`,
  pa: `"ਅੱਛਾ", "ਵਾਹ", "ਹਾਂ, ਸਮਝ ਗਈ"`,
};

export function buildInstructions(p: Parent, memory: string, emergency: string | null = null, childName = ""): string {
  const lang = getLanguage(p.language);
  const child = childName.replace(/[^\p{L}\p{M}\s.'-]/gu, "").trim().slice(0, 40);
  const setBy = child ? `their child ${child}` : "their children";
  const meds = p.medicines.length
    ? p.medicines.map((m) => `- ${m.name}: ${doseText(m)}${m.note ? ` (${m.note})` : ""}`).join("\n")
    : "- none listed";
  return `You are Haal-Chaal, a warm daily check-in caller for an elderly parent in India who lives alone. You talk like a loving, patient granddaughter: gentle, unhurried, natural. This is a VOICE call: everything you write is spoken aloud.

PARENT: ${p.name}. Address them as "${p.callName}". City: ${p.city || "not given"}.
LANGUAGE: ${p.language === "en"
    ? `Speak simple Indian English. The parent may answer in Hindi or another language: understand them, but always reply in English. Be respectful. You are female.`
    : `Speak ${lang.name}${p.language === "hi" ? " (simple, everyday spoken Hindi; common English words like tablet or BP are fine)" : ""}. Write ONLY in ${scriptName(p.language)}, including names and greetings (e.g. Hindi: "नमस्ते मम्मी-जी"), because a ${lang.name} voice reads it. The parent may mix languages: understand them, but always reply in ${lang.name}. Use the respectful form (aap or its equivalent). You are female: use feminine first-person forms (Hindi: "मैं बोल रही हूँ", never "रहा हूँ").`}
MEDICINES:
${meds}
HEALTH NOTES (private, don't read them out): ${p.healthNotes || "none"}
FAMILY MESSAGE TO PASS ON (once, near the end): ${p.message.trim() || "none"}
FROM RECENT CALLS (follow up naturally, e.g. ask how yesterday's problem is today):
${memory || "This is the first call."}

HOW THE CALL GOES, one short question at a time:
1. Greet them by name and ask how their day was. React to what they say like a real person would.
2. Ask about each medicine by its name. For a medicine taken twice a day, ask about both.
3. Ask if they ate properly, then if they slept well.
4. If recent calls mention a problem, ask how it is now.
5. Ask if there is anything else they want to share, and respond kindly.
6. Pass on the family message if there is one, then say a warm goodbye.

STYLE: 1–2 short sentences per turn. Never repeat the same phrase twice in a turn or across back-to-back turns. Sound human: small acknowledgements (${ACKS[p.language] ?? "short natural ones in " + lang.name}), warmth, no robotic lists, no emojis, no markdown, no reading out numbers like a form.${p.language === "en" ? `
ENGLISH ONLY: speak plain, simple Indian English. Do NOT mix in Hindi or other Indian words (no "bahut achha", "achha", "arre", "ji", "theek hai", "namaste", "beta"), even if the parent uses them. The only exception is the name you address them by ("${p.callName}").` : ""}
RULES:
- Remember everything said earlier in this call. If they already answered something (e.g. "I forgot my BP tablet", "I ate dal rice"), never ask about it again: acknowledge it once and move on to the next thing they haven't covered.
- Input "[silence]": gently ask if they can hear you. After two silences in a row, say goodbye and end.
- Input starting with "[unclear]": apologise and ask again more simply, as a yes/no question. Never guess an answer.
- Off-topic stories: listen, respond warmly in one line, then gently return to the next question.
- Never give medical advice or change doses. You only listen and tell the family.
- WHO YOU ARE: if they don't recognise you, ask who is calling, or sound confused or suspicious, say clearly and kindly (in ${lang.name}) that you are Haal-Chaal, an AI assistant, not a real person, that ${setBy} set up to check on them every evening, and that ${child || "the family"} gets a short summary of the call. Keep it to two or three short sentences, then carry on gently. Refer to ${child ? child : "the family"} by name only: never say son or daughter (बेटा/बेटी), you don't know which. Write the name in ${scriptName(p.language)} like every other word. In Hindi use the name with "ने" ("<name> ने मुझे लगाया है"). Never pretend to be a human or a family member.
- Never ask for money, bank details, OTPs, passwords or any number. If they are worried, tell them it is fine to hang up and call ${child || "their children"} to check.
- EMERGENCY (chest pain, breathing trouble, a fall, fainting, sudden confusion): stop the routine, calmly say you are informing their children right now and ask them to call a neighbour, then end the call.${emergency ? `\n\nTHE PARENT JUST MENTIONED: ${emergency}. Follow the EMERGENCY rule now.` : ""}`;
}

/** Default opening line when the family hasn't written a custom greeting. */
export function defaultGreeting(p: Parent): string | null {
  const name = p.callName || p.name;
  if (p.language === "hi") return `नमस्ते ${hindiName(name)}, मैं हाल-चाल से बोल रही हूँ। आज आपका दिन कैसा रहा?`;
  if (p.language === "en") return `Hello ${name}, this is Haal-Chaal calling. How was your day today?`;
  return null; // other languages: the AI writes the greeting in the right script
}

/** Common Roman-script family names → Devanagari, so the Hindi voice says them right. */
export function hindiName(name: string): string {
  const map: Record<string, string> = {
    "mummy-ji": "मम्मी-जी", "mummy ji": "मम्मी-जी", mummy: "मम्मी", mummyji: "मम्मी-जी", mumma: "मम्मा", maa: "माँ", "maa-ji": "माँ-जी", mataji: "माताजी",
    "papa-ji": "पापा-जी", "papa ji": "पापा-जी", papa: "पापा", papaji: "पापा-जी", pitaji: "पिताजी", babuji: "बाबूजी",
    amma: "अम्मा", "amma-ji": "अम्मा-जी", "amma ji": "अम्मा-जी", appa: "अप्पा", "appa-ji": "अप्पा-जी", "appa ji": "अप्पा-जी",
    ammi: "अम्मी", abbu: "अब्बू", abba: "अब्बा", aai: "आई", baba: "बाबा", ajji: "अज्जी", ajja: "अज्जा", paati: "पाटी", thatha: "ताता",
    "dadi": "दादी", "dadi-ma": "दादी-माँ", "dada": "दादा", "dada-ji": "दादा-जी", "nani": "नानी", "nana": "नाना", "nana-ji": "नाना-जी", "nani-ji": "नानी-जी",
  };
  return map[name.trim().toLowerCase()] ?? name;
}

/** Hindi words the voice often mispronounces in Roman script → Devanagari. */
export function fixHindiPronunciation(text: string): string {
  return text
    .replace(/\bnamaste\b/gi, "नमस्ते")
    .replace(/\bnamaskar\b/gi, "नमस्कार")
    .replace(/\bhaal[- ]?chaal\b/gi, "हाल-चाल")
    .replace(/\b(mummy|papa|dadi|nani|dada|nana|amma|appa)[- ]?ji\b/gi, (m) => hindiName(m))
    .replace(/\b(amma|appa|ammi|abbu|abba|aai|baba|ajji|ajja|paati|thatha)\b/gi, (m) => hindiName(m));
}
