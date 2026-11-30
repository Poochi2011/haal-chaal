import type { CallRecord, CallSummary, Household, Parent, Turn } from "./types";

export function blankParent(): Parent {
  return {
    id: `p${Date.now().toString(36)}`, name: "", callName: "", city: "", phone: "", language: "hi",
    callTime: "19:00", greeting: "", medicines: [], healthNotes: "", message: "",
  };
}

export const SAMPLE_HOUSEHOLD: Household = {
  childName: "Riya",
  parents: [
    {
      id: "mummy",
      name: "Kamla Devi",
      callName: "Mummy-ji",
      city: "Lucknow",
      phone: "",
      language: "hi",
      callTime: "19:00",
      greeting: "",
      medicines: [
        { id: "bp", name: "BP ki goli", times: ["morning"] },
        { id: "sugar", name: "Sugar ki goli", times: ["morning", "night"], note: "after food" },
      ],
      healthNotes: "Knee pain (left). Type 2 diabetes. Lives alone since 2023.",
      message: "Riya Sunday ko ghar aa rahi hai.",
      photo: "/parent.jpg",
    },
    {
      id: "papa",
      name: "Ramesh Chandra",
      callName: "Papa",
      city: "Kanpur",
      phone: "",
      language: "hi",
      callTime: "18:30",
      greeting: "",
      medicines: [
        { id: "thyroid", name: "Thyroid ki goli", times: ["morning"], note: "empty stomach" },
        { id: "heart", name: "Dil ki dawai", times: ["night"] },
      ],
      healthNotes: "Had a mild heart attack in 2021. Walks every morning.",
      message: "",
      photo: "/father.jpg",
    },
  ],
};

export function isoDay(offset: number, from = new Date()): string {
  const d = new Date(from);
  d.setDate(d.getDate() + offset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const t = (role: Turn["role"], text: string): Turn => ({ role, text, at: 0 });

// Each sample call is a full conversation: caller and parent lines alternate.
type Day = { durationSec: number; lines: string[]; summary: CallSummary };

const BYE_M = "ठीक है मम्मी-जी, अपना ख़याल रखिए। कल फिर बात करेंगे।";
const BYE_P = "ठीक है पापा, आराम कीजिए। कल फिर बात करेंगे।";

const MUMMY: Day[] = [
  { durationSec: 182, lines: [
      "नमस्ते मम्मी-जी, मैं हाल-चाल से बोल रही हूँ। आज आपका दिन कैसा रहा?", "अच्छा था बेटा, सुबह मंदिर गई थी। वहाँ पुरानी सहेलियाँ मिल गईं।",
      "अरे वाह, यह तो बहुत अच्छी बात है! सुबह की BP की गोली ली थी?", "हाँ, नाश्ते के बाद ले ली थी।",
      "बहुत बढ़िया। और शुगर की गोली, सुबह और रात दोनों टाइम?", "सुबह वाली ली थी, रात वाली अभी खाने के बाद ले ली।",
      "अच्छा। आज खाना ठीक से खाया?", "हाँ, दाल-चावल और लौकी की सब्ज़ी बनाई थी।",
      "वाह। कल रात नींद ठीक आई?", "हाँ बेटा, अच्छी नींद आई।",
      "और कुछ बताना चाहेंगी आज?", "नहीं, सब ठीक है। रिया को मेरा प्यार देना।",
      BYE_M],
    summary: { meds: { bp: "yes", sugar: "yes" }, ate: "yes", slept: "yes", mood: "good", complaints: [], emergency: false,
      highlight: "Went to the temple in the morning and met old friends.", summary: "Took both medicines. Ate well and slept well. In a cheerful mood." } },
  { durationSec: 205, lines: [
      "नमस्ते मम्मी-जी, आज दिन कैसा रहा?", "ठीक था। बस थोड़ा घुटना दुख रहा था।",
      "अरे, कौन सा घुटना? बहुत ज़्यादा दर्द है?", "बायाँ वाला। ज़्यादा नहीं, सीढ़ी चढ़ते वक़्त होता है।",
      "हम्म, समझ गई। आज BP की गोली ली?", "हाँ, सुबह ले ली थी।",
      "और शुगर की दोनों गोलियाँ?", "हाँ, दोनों ले लीं।",
      "बहुत अच्छा। खाना और नींद कैसी रही?", "खाना ठीक खाया, नींद भी आ गई।",
      "आज और क्या किया?", "शर्मा आंटी आई थीं, साथ में सीरियल देखा।",
      "अरे वाह, अच्छा टाइम बीता होगा। " + BYE_M],
    summary: { meds: { bp: "yes", sugar: "yes" }, ate: "yes", slept: "yes", mood: "okay", complaints: ["knee pain"], emergency: false,
      highlight: "Watched a serial with the neighbour, Sharma aunty.", summary: "Took both medicines. Mild pain in the left knee. Ate and slept normally." } },
  { durationSec: 166, lines: [
      "नमस्ते मम्मी-जी, कल घुटने में दर्द था। आज कैसा है?", "थोड़ा अभी भी है, पर कल से कम है।",
      "अच्छा, कम हुआ यह अच्छी बात है। आज खाना खाया?", "थोड़ा सा खाया, भूख नहीं थी।",
      "हम्म। क्या खाया था?", "बस एक रोटी और थोड़ी दाल।",
      "ठीक है। दवाइयाँ ली? BP और शुगर वाली?", "हाँ, सब ले लीं।",
      "बहुत अच्छा। नींद कैसी आई?", "ठीक आई।",
      "और कुछ बताना चाहेंगी?", "ठंड बढ़ गई है अब, शाम को जल्दी अँधेरा हो जाता है।",
      "हाँ, ठंड तो है। गरम कपड़े पहनिए। " + BYE_M],
    summary: { meds: { bp: "yes", sugar: "yes" }, ate: "partly", slept: "yes", mood: "okay", complaints: ["knee pain"], emergency: false,
      highlight: "Said the weather has turned cold.", summary: "Took both medicines. Ate only a little, said she was not hungry. Knee still hurts." } },
  { durationSec: 141, lines: [
      "नमस्ते मम्मी-जी, आज दिन कैसा रहा?", "बस ऐसे ही। अकेले मन नहीं लगता।",
      "अरे, सुनकर अच्छा नहीं लगा। क्या हुआ, कुछ याद आ रहा था?", "बच्चों की याद आ रही थी। पोते-पोती की।",
      "समझ सकती हूँ। आज दवाइयाँ ली? BP की गोली?", "हाँ, BP वाली ली थी।",
      "और शुगर की गोली?", "अरे, वो तो भूल गई आज।",
      "कोई बात नहीं, मैं रिया को बता दूँगी। खाना खाया?", "थोड़ा सा।",
      "नींद ठीक आ रही है?", "पता नहीं, कभी आती है कभी नहीं।",
      "मम्मी-जी, रिया आपसे जल्दी बात करेगी। " + BYE_M],
    summary: { meds: { bp: "yes", sugar: "no" }, ate: "partly", slept: "unclear", mood: "low", complaints: ["knee pain", "feeling lonely"], emergency: false,
      highlight: "Said she misses the grandchildren.", summary: "Took the BP tablet but forgot the sugar tablet. Ate a little. Sounded low and lonely." } },
  { durationSec: 198, lines: [
      "नमस्ते मम्मी-जी। कल आपने कहा मन नहीं लग रहा था। आज कैसा है?", "आज थोड़ा अच्छा है। शर्मा जी की बेटी की शादी की बात चल रही थी।",
      "अरे वाह, शादी कब है?", "अगले महीने। सब तैयारी में लगे हैं, मुझे भी बुलाया है।",
      "यह तो बहुत अच्छा है! आज BP और शुगर की गोलियाँ ली?", "हाँ, आज सब याद से ले लीं।",
      "बहुत बढ़िया। खाना ठीक से खाया?", "हाँ, आज पूरा खाना खाया।",
      "और नींद?", "अच्छी आई।",
      "घुटना कैसा है अब?", "थोड़ा दर्द है, पर चल लेती हूँ।",
      "ठीक है, ज़्यादा सीढ़ियाँ मत चढ़िएगा। " + BYE_M],
    summary: { meds: { bp: "yes", sugar: "yes" }, ate: "yes", slept: "yes", mood: "good", complaints: ["knee pain"], emergency: false,
      highlight: "Talked happily about the neighbour's daughter's wedding.", summary: "Took both medicines. Ate properly. Mood better than yesterday." } },
  { durationSec: 173, lines: [
      "नमस्ते मम्मी-जी, आज दिन कैसा रहा?", "अच्छा था। दोपहर में रिया के लिए स्वेटर बुन रही थी।",
      "अरे वाह, रिया बहुत ख़ुश होगी! सुबह की BP की गोली ली थी?", "अरे, आज भूल गई बेटा।",
      "कोई बात नहीं। कल सुबह नाश्ते के साथ याद से ले लीजिएगा। शुगर की गोली ली?", "हाँ, वो दोनों टाइम ले ली।",
      "अच्छा। आज खाना ठीक से खाया?", "रोज़ से थोड़ा कम खाया।",
      "हम्म। नींद कैसी आई?", "ठीक आई।",
      "घुटने का दर्द कैसा है?", "वैसा ही है, थोड़ा-थोड़ा।",
      "ठीक है। " + BYE_M],
    summary: { meds: { bp: "no", sugar: "yes" }, ate: "partly", slept: "yes", mood: "okay", complaints: ["knee pain"], emergency: false,
      highlight: "Spent the afternoon knitting a sweater for Riya.", summary: "Forgot the morning BP tablet. Took the sugar tablet. Ate a little less than usual." } },
];

const PAPA: Day[] = [
  { durationSec: 150, lines: [
      "नमस्ते पापा, मैं हाल-चाल से बोल रही हूँ। आज की सैर कैसी रही?", "बढ़िया। वर्मा जी के साथ पार्क के दो चक्कर लगाए।",
      "अरे वाह! सुबह थायरॉइड की गोली खाली पेट ली थी?", "हाँ, उठते ही ले ली थी।",
      "बहुत अच्छा। और रात की दिल की दवाई?", "हाँ, अभी खाने के बाद ले ली।",
      "खाना ठीक से खाया?", "हाँ, खिचड़ी बनाई थी।",
      "और कल रात नींद?", "अच्छी आई।",
      "बढ़िया। " + BYE_P],
    summary: { meds: { thyroid: "yes", heart: "yes" }, ate: "yes", slept: "yes", mood: "good", complaints: [], emergency: false,
      highlight: "Walked two rounds of the park with his friend Verma ji.", summary: "Took both medicines. Ate and slept well. Cheerful." } },
  { durationSec: 132, lines: [
      "नमस्ते पापा, आज दिन कैसा रहा?", "ठीक है। दोपहर में क्रिकेट देखा।",
      "अरे वाह, कौन जीता?", "इंडिया जीत गया, आख़िरी ओवर में!",
      "क्या बात है! आज थायरॉइड की गोली ली?", "हाँ, सुबह ले ली।",
      "और रात की दिल की दवाई?", "हाँ, वो भी।",
      "खाना और नींद ठीक है?", "हाँ, सब ठीक।",
      BYE_P],
    summary: { meds: { thyroid: "yes", heart: "yes" }, ate: "yes", slept: "yes", mood: "good", complaints: [], emergency: false,
      highlight: "Watched the India match and was happy India won.", summary: "Took both medicines. Ate well. In a good mood." } },
  { durationSec: 171, lines: [
      "नमस्ते पापा, कल रात नींद ठीक आई?", "नहीं, रात को दो बार उठना पड़ा।",
      "अरे, क्यों? कुछ तकलीफ़ थी?", "नहीं, बस नींद खुल गई। फिर देर से आई।",
      "हम्म, समझ गई। सुबह थायरॉइड की गोली ली?", "हाँ, ली थी।",
      "और रात की दिल की दवाई?", "हाँ, ले ली।",
      "आज खाना ठीक खाया?", "हाँ। सुबह चाय के साथ अख़बार पढ़ा, फिर खाना।",
      "अच्छा। आज जल्दी सो जाइए। " + BYE_P],
    summary: { meds: { thyroid: "yes", heart: "yes" }, ate: "yes", slept: "no", mood: "okay", complaints: [], emergency: false,
      highlight: "Read the newspaper with morning tea.", summary: "Took both medicines. Woke up twice at night, slept badly." } },
  { durationSec: 160, lines: [
      "नमस्ते पापा, आज की सैर हुई?", "हाँ, पर आज थोड़ा थक गया।",
      "अरे, ज़्यादा थकान तो नहीं? साँस ठीक है?", "हाँ, साँस ठीक है। बस पैर थक गए।",
      "ठीक है, आराम कीजिए। दवाइयाँ ली? थायरॉइड और दिल वाली?", "हाँ, दोनों।",
      "खाना खाया?", "हाँ, खा लिया।",
      "आज और क्या किया?", "रसोई का नल टपक रहा था, ख़ुद ठीक कर दिया।",
      "वाह पापा! " + BYE_P],
    summary: { meds: { thyroid: "yes", heart: "yes" }, ate: "yes", slept: "yes", mood: "okay", complaints: ["tiredness"], emergency: false,
      highlight: "Fixed the kitchen tap himself.", summary: "Took both medicines. Felt a little tired after the walk." } },
  { durationSec: 145, lines: [
      "नमस्ते पापा, कल थकान थी। आज कैसा लग रहा है?", "आज सब बढ़िया है।",
      "अच्छा लगा सुनकर। आज थायरॉइड की गोली ली?", "हाँ।",
      "और रात की दिल की दवाई?", "हाँ, ले ली।",
      "खाना और नींद?", "दोनों ठीक।",
      "कुछ और बताना चाहेंगे?", "अगले महीने आगरा जाने का सोच रहा हूँ, भाई के पास।",
      "अरे वाह, बढ़िया प्लान है! " + BYE_P],
    summary: { meds: { thyroid: "yes", heart: "yes" }, ate: "yes", slept: "yes", mood: "good", complaints: [], emergency: false,
      highlight: "Planned a visit to his brother in Agra next month.", summary: "Took both medicines. Ate and slept well. Good mood." } },
  { durationSec: 138, lines: [
      "नमस्ते पापा, आज दिन कैसा रहा?", "अच्छा था। पड़ोस के बच्चे को गणित पढ़ाया।",
      "वाह, आप तो अभी भी टीचर हैं! रात की दिल की दवाई ली?", "हाँ, ले ली।",
      "और सुबह की थायरॉइड वाली?", "वो भी ली थी।",
      "खाना ठीक खाया?", "हाँ, पूरा खाया।",
      "नींद ठीक आ रही है?", "हाँ, अब ठीक है।",
      BYE_P],
    summary: { meds: { thyroid: "yes", heart: "yes" }, ate: "yes", slept: "yes", mood: "good", complaints: [], emergency: false,
      highlight: "Taught the neighbour's son some maths.", summary: "Took both medicines. Ate well. Doing fine." } },
];

/** Six past days of calls per parent so the dashboard looks lived-in. */
export function sampleHistory(): CallRecord[] {
  const build = (parentId: string, days: Day[]) =>
    days.map((d, i): CallRecord => ({
      id: `seed-${parentId}-${i}`,
      parentId,
      date: isoDay(i - days.length),
      status: "completed",
      via: "phone",
      durationSec: d.durationSec,
      transcript: d.lines.map((line, j) => t(j % 2 === 0 ? "ai" : "parent", line)),
      summary: d.summary,
    }));
  return [...build("mummy", MUMMY), ...build("papa", PAPA)];
}
