import "./App.css";
import { useState, useMemo } from "react";

// ═══════════════════════════════════════════════
// LOCAL NLP ENGINE — Real linguistic analysis
// ═══════════════════════════════════════════════
const LEXICONS = {
  positive: ["love","great","amazing","wonderful","fantastic","excellent","happy","good","best","beautiful","awesome","brilliant","perfect","enjoy","excited","grateful","thankful","pleased","delighted","glad","proud","inspired","confident","optimistic","passionate","cheerful","kind","generous","brave","strong"],
  negative: ["hate","terrible","awful","horrible","worst","bad","ugly","stupid","angry","sad","afraid","worried","anxious","depressed","frustrated","annoyed","disappointed","upset","lonely","guilty","ashamed","jealous","bitter","miserable","pathetic","disgusting","useless","hopeless","worthless","scared"],
  power: ["must","will","shall","demand","require","decide","command","lead","control","dominate","authority","force","power","achieve","conquer","overcome","destroy","build","create","transform","revolutionize","guarantee","absolutely","definitely","certainly","always","never"],
  hedge: ["maybe","perhaps","possibly","might","could","somewhat","kinda","sort of","kind of","I think","I guess","I suppose","probably","apparently","seems","appears","arguably","relatively","fairly","quite","rather","slightly","a bit","not sure","I wonder","don't know"],
  emotional: ["feel","feeling","felt","heart","soul","cry","tears","laugh","smile","scream","love","miss","hurt","pain","joy","fear","anger","hope","dream","believe","trust","care","worry","stress","anxious","excited","overwhelmed","passionate","devastated","thrilled"],
  analytical: ["because","therefore","however","consequently","furthermore","moreover","specifically","significantly","correlate","analyze","data","evidence","hypothesis","conclude","determine","factor","variable","metric","percentage","ratio","statistic","trend","pattern","framework","methodology"],
  social: ["we","us","our","together","team","everyone","people","friend","family","community","group","share","help","support","collaborate","connect","join","invite","welcome","appreciate","thank","please","sorry"],
  achievement: ["goal","target","milestone","accomplish","achieve","success","win","earn","grow","improve","progress","advance","promote","launch","deliver","complete","finish","master","excel","surpass","record","breakthrough","innovation"],
  informal: ["lol","lmao","haha","hehe","omg","wtf","bruh","bro","dude","yo","gonna","wanna","gotta","kinda","idk","tbh","imo","ngl","fr","lowkey","highkey","vibe","slay","fire","lit","bet","cap","sus","fam","nah","yep","yeah","chill"],
  formal: ["furthermore","nevertheless","consequently","accordingly","hereby","whereas","henceforth","notwithstanding","pursuant","aforementioned","respectively","substantially","predominantly","subsequently","preliminary","comprehensive","fundamental","significant","considerable","regarding"]
};

const analyzeText = (text) => {
  if (!text || text.trim().length < 20) return null;
  const t = text.toLowerCase();
  const words = t.match(/\b[a-z']+\b/g) || [];
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const totalWords = words.length;
  if (totalWords < 5) return null;

  // ── Basic metrics ──
  const avgWordLen = words.reduce((a, w) => a + w.length, 0) / totalWords;
  const avgSentLen = totalWords / Math.max(1, sentences.length);
  const uniqueWords = new Set(words).size;
  const vocabRichness = uniqueWords / totalWords;
  const questionCount = (text.match(/\?/g) || []).length;
  const exclamationCount = (text.match(/!/g) || []).length;
  const ellipsisCount = (text.match(/\.{3}|…/g) || []).length;
  const capsWords = (text.match(/\b[A-Z]{2,}\b/g) || []).filter(w => !["I","OK","CEO","API","HR","AI","US","UK","IT"].includes(w)).length;
  const emojiCount = (text.match(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu) || []).length;

  // ── Pronoun analysis ──
  const iCount = (t.match(/\bi\b|\bme\b|\bmy\b|\bmyself\b|\bmine\b/g) || []).length;
  const weCount = (t.match(/\bwe\b|\bus\b|\bour\b|\bourselves\b/g) || []).length;
  const youCount = (t.match(/\byou\b|\byour\b|\byours\b|\byourself\b/g) || []).length;
  const theyCount = (t.match(/\bthey\b|\bthem\b|\btheir\b|\bthemselves\b/g) || []).length;

  // ── Lexicon scoring ──
  const score = (lex) => {
    let count = 0;
    lex.forEach(w => { const regex = new RegExp("\\b" + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + "\\b", "gi"); count += (t.match(regex) || []).length; });
    return count;
  };

  const scores = {};
  Object.keys(LEXICONS).forEach(k => { scores[k] = score(LEXICONS[k]); });

  // ── Big 5 Personality Estimation ──
  const norm = (v, max) => Math.min(100, Math.max(5, Math.round(v / Math.max(1, max) * 100)));

  const openness = norm(
    scores.emotional * 3 + uniqueWords * 0.5 + exclamationCount * 5 + emojiCount * 4 + scores.informal * 2 + ellipsisCount * 3,
    totalWords * 0.5
  );

  const conscientiousness = norm(
    scores.analytical * 4 + scores.achievement * 5 + scores.formal * 3 + avgSentLen * 0.8 - scores.informal * 2 - ellipsisCount * 3,
    totalWords * 0.4
  );

  const extraversion = norm(
    exclamationCount * 6 + scores.social * 4 + scores.positive * 2 + capsWords * 3 + emojiCount * 5 + scores.informal * 2 - scores.hedge * 2,
    totalWords * 0.4
  );

  const agreeableness = norm(
    scores.social * 4 + scores.positive * 3 + youCount * 3 + weCount * 4 - scores.power * 3 - scores.negative * 2 + (text.match(/please|thank|sorry|appreciate/gi) || []).length * 5,
    totalWords * 0.4
  );

  const neuroticism = norm(
    scores.negative * 4 + scores.hedge * 3 + questionCount * 2 + ellipsisCount * 4 + scores.emotional * 1.5 + (text.match(/sorry|worry|afraid|anxious|stress/gi) || []).length * 6 - scores.power * 2,
    totalWords * 0.4
  );

  // ── Communication Style ──
  const formality = norm(scores.formal * 5 + avgWordLen * 8 + avgSentLen * 1.5 - scores.informal * 5 - emojiCount * 4, totalWords * 0.3);
  const emotionality = norm(scores.emotional * 4 + exclamationCount * 5 + emojiCount * 5 + scores.positive * 2 + scores.negative * 2, totalWords * 0.3);
  const directness = norm(scores.power * 5 + avgSentLen * (-0.5) + 50 - scores.hedge * 4 - ellipsisCount * 3 - questionCount * 2, totalWords * 0.15);
  const analyticalScore = norm(scores.analytical * 5 + avgSentLen * 1.5 + vocabRichness * 80 - scores.informal * 3 - emojiCount * 3, totalWords * 0.3);

  // ── Emotional Tone ──
  const posRatio = scores.positive / Math.max(1, scores.positive + scores.negative);
  const sentiment = Math.round(posRatio * 100);

  // ── Energy Level ──
  const energy = norm(exclamationCount * 8 + capsWords * 5 + scores.power * 3 + emojiCount * 4 + scores.informal * 2, totalWords * 0.2);

  // ── Confidence Level ──
  const confidence = norm(scores.power * 5 + scores.achievement * 4 - scores.hedge * 5 - (text.match(/sorry|I think|maybe|not sure/gi) || []).length * 6 + 40, totalWords * 0.2);

  // ── Empathy Score ──
  const empathy = norm(youCount * 4 + weCount * 3 + scores.social * 3 + (text.match(/understand|feel|appreciate|care|support|help/gi) || []).length * 6 - iCount * 0.5, totalWords * 0.2);

  // ── Personality Type Label ──
  const traits = [
    { name: "The Commander", match: extraversion > 65 && conscientiousness > 60 && agreeableness < 50 },
    { name: "The Analyst", match: conscientiousness > 65 && openness > 50 && analyticalScore > 60 },
    { name: "The Empath", match: agreeableness > 65 && emotionality > 55 && empathy > 60 },
    { name: "The Visionary", match: openness > 70 && extraversion > 50 },
    { name: "The Diplomat", match: agreeableness > 60 && neuroticism < 40 && formality > 50 },
    { name: "The Rebel", match: openness > 60 && agreeableness < 45 && formality < 40 },
    { name: "The Perfectionist", match: conscientiousness > 70 && neuroticism > 50 },
    { name: "The Entertainer", match: extraversion > 70 && openness > 55 && formality < 45 },
    { name: "The Nurturer", match: agreeableness > 70 && empathy > 60 },
    { name: "The Strategist", match: analyticalScore > 60 && confidence > 55 },
  ];
  const personalityType = traits.find(t => t.match)?.name || "The Thinker";

  return {
    metrics: { totalWords, sentences: sentences.length, avgWordLen: +avgWordLen.toFixed(1), avgSentLen: +avgSentLen.toFixed(1), vocabRichness: +(vocabRichness * 100).toFixed(1), questionCount, exclamationCount },
    pronouns: { i: iCount, we: weCount, you: youCount, they: theyCount },
    lexicons: scores,
    big5: { openness, conscientiousness, extraversion, agreeableness, neuroticism },
    style: { formality, emotionality, directness, analytical: analyticalScore },
    scores: { sentiment, energy, confidence, empathy },
    personalityType,
  };
};

// ═══════════════════════════════════════════════
// UI COMPONENTS
// ═══════════════════════════════════════════════
const COLORS = { high: "#7F77DD", med: "#1D9E75", low: "#BA7517", neg: "#E24B4A" };

const TraitBar = ({ label, value, color, desc }) => (
  <div style={{ marginBottom: 14 }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 }}>
      <span style={{ fontSize: 13, fontWeight: 500 }}>{label}</span>
      <span style={{ fontSize: 14, fontWeight: 500, color }}>{value}%</span>
    </div>
    <div style={{ height: 10, background: "var(--color-background-secondary,#f0f0f0)", borderRadius: 5, overflow: "hidden" }}>
      <div style={{ width: `${value}%`, height: "100%", background: color, borderRadius: 5, transition: "width 0.8s ease" }} />
    </div>
    {desc && <div style={{ fontSize: 11, color: "var(--color-text-secondary,#666)", marginTop: 3 }}>{desc}</div>}
  </div>
);

const ScoreCircle = ({ value, label, size = 80, color }) => {
  const r = (size - 12) / 2, c = 2 * Math.PI * r, offset = c - (value / 100) * c;
  return (
    <div style={{ textAlign: "center" }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--color-border-tertiary,#e0e0e0)" strokeWidth="6" />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="6" strokeDasharray={c} strokeDashoffset={offset} strokeLinecap="round" transform={`rotate(-90 ${size/2} ${size/2})`} style={{ transition: "stroke-dashoffset 1s ease" }} />
      </svg>
      <div style={{ marginTop: -size/2 - 8, fontSize: 18, fontWeight: 500, color, lineHeight: `${size}px` }}>{value}</div>
      <div style={{ fontSize: 11, color: "var(--color-text-secondary,#666)", marginTop: 4 }}>{label}</div>
    </div>
  );
};

const Card = ({ title, children, accent }) => (
  <div style={{ background: "var(--color-background-primary,#fff)", border: "0.5px solid var(--color-border-tertiary,#e0e0e0)", borderRadius: 12, padding: 18, marginBottom: 14, borderTop: accent ? `3px solid ${accent}` : "none" }}>
    {title && <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>{title}</div>}
    {children}
  </div>
);

const EXAMPLES = [
  { label: "Confident leader", text: "I've decided we're pivoting the strategy. The numbers don't lie — our current approach isn't working and I'm not going to wait around for it to magically fix itself. I've already spoken to the team leads and we're rolling out changes Monday. If anyone has concerns, my door is open, but we need to move fast. I believe in this team's ability to adapt. We've done harder things before and come out stronger." },
  { label: "Anxious overthinker", text: "Hey, sorry to bother you again... I was just wondering if you got my last message? No worries if you're busy, I totally understand. I just wanted to make sure I didn't say something wrong in the meeting yesterday. I've been thinking about it all night and I feel like maybe I shouldn't have brought up the budget issue. Do you think people were upset? I don't want to cause any problems. Let me know when you get a chance, no rush at all though! Sorry again for bugging you." },
  { label: "Chill creative", text: "yo honestly I think we're overthinking this whole thing lol. let's just try something weird and see what happens. worst case it doesn't work and we learn something. best case we accidentally create something amazing. I was skating yesterday and had this random idea about the logo — what if we made it move? like subtly animated? idk might be dumb but it felt right. anyway let's grab coffee and brainstorm, I work better when I'm not staring at a screen 😄" },
  { label: "Analytical mind", text: "Based on my analysis of the Q3 data, there are three key observations. First, conversion rates dropped 12.3% MoM, which correlates with the pricing change implemented on August 15th. Second, customer acquisition cost increased from $47 to $62, suggesting our targeting parameters need refinement. Third, the NPS score improved from 34 to 41, indicating product satisfaction is trending positively despite revenue headwinds. I recommend we A/B test the original pricing model against the current structure before making further changes." },
  { label: "Empathetic friend", text: "Hey I just wanted to check in on you. I know things have been really tough lately and I want you to know that I'm here for you, no matter what. You don't have to go through this alone. Whatever you need — whether it's someone to talk to, help with errands, or just someone to sit with in silence — I'm your person. You're so much stronger than you realize. Take it one day at a time and please don't hesitate to reach out. We all love you and we're in your corner." },
];

export default function App() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);
  const [aiDeep, setAiDeep] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState("input");
  const [comparing, setComparing] = useState(false);
  const [compareInput, setCompareInput] = useState("");
  const [compareResult, setCompareResult] = useState(null);

  const analyze = async () => {
    if (input.trim().length < 20) return;
    setLoading(true); setAiDeep(null); setCompareResult(null);
    const r = analyzeText(input);
    setResult(r); setTab("big5"); setLoading(false);
    // Deep AI analysis
    try {
      const resp = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1000,
          messages: [{ role: "user", content: `You are a personality psychologist. Analyze this text and provide a deep personality reading.

Text: "${input.slice(0, 3000)}"

Local NLP detected: ${r.personalityType}, Big 5: O=${r.big5.openness} C=${r.big5.conscientiousness} E=${r.big5.extraversion} A=${r.big5.agreeableness} N=${r.big5.neuroticism}

Respond ONLY with valid JSON, no markdown:
{
  "summary": "<2-3 sentence personality summary>",
  "strengths": ["<strength1>", "<strength2>", "<strength3>"],
  "blindspots": ["<blindspot1>", "<blindspot2>"],
  "communication_tip": "<how to best communicate with this person>",
  "under_stress": "<how this person likely behaves under stress>",
  "motivated_by": "<what drives this person>",
  "love_language": "<their likely communication love language>",
  "spirit_animal": "<a fun spirit animal match with 1 sentence reason>",
  "famous_match": "<a famous person with similar communication style, with reason>"
}` }] })
      });
      const data = await resp.json();
      const text = data.content?.map(b => b.text || "").join("") || "";
      setAiDeep(JSON.parse(text.replace(/```json|```/g, "").trim()));
    } catch (e) { setAiDeep(null); }
  };

  const analyzeCompare = () => {
    if (compareInput.trim().length < 20) return;
    setCompareResult(analyzeText(compareInput));
  };

  const b5Desc = (trait, val) => {
    const descs = {
      openness: [["Practical, conventional, routine-oriented", val < 35], ["Balanced between tradition and novelty", val >= 35 && val < 65], ["Creative, curious, open to new experiences", val >= 65]],
      conscientiousness: [["Flexible, spontaneous, go-with-the-flow", val < 35], ["Moderately organized with some flexibility", val >= 35 && val < 65], ["Disciplined, organized, detail-oriented", val >= 65]],
      extraversion: [["Reserved, reflective, energized by solitude", val < 35], ["Ambivert — adapts to social context", val >= 35 && val < 65], ["Outgoing, energetic, talkative", val >= 65]],
      agreeableness: [["Competitive, direct, prioritizes logic over feelings", val < 35], ["Balanced between cooperation and assertiveness", val >= 35 && val < 65], ["Warm, cooperative, prioritizes harmony", val >= 65]],
      neuroticism: [["Emotionally stable, calm under pressure", val < 35], ["Normal emotional range", val >= 35 && val < 65], ["Emotionally sensitive, prone to stress", val >= 65]]
    };
    return descs[trait]?.find(d => d[1])?.[0] || "";
  };

  const getTraitColor = (val) => val > 65 ? "#7F77DD" : val > 35 ? "#1D9E75" : "#BA7517";

  const tabs = result ? ["big5", "style", "deep", comparing ? "compare" : null].filter(Boolean) : ["input"];

  return (
    <div style={{ minHeight: "100vh", fontFamily: "var(--font-sans,system-ui)", color: "var(--color-text-primary,#1a1a1a)" }}>
      {/* Header */}
      <div style={{ padding: "20px 16px 14px", borderBottom: "0.5px solid var(--color-border-tertiary,#e0e0e0)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#7F77DD,#D4537E)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 18 }}>X</div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 500 }}>Personality X-Ray</div>
            <div style={{ fontSize: 12, color: "var(--color-text-secondary,#666)" }}>NLP-powered personality analysis from text</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 2, padding: "6px 16px", borderBottom: "0.5px solid var(--color-border-tertiary,#e0e0e0)", overflowX: "auto" }}>
        {[{ k: "input", l: "Analyze" }, { k: "big5", l: "Big 5 Traits" }, { k: "style", l: "Style & Scores" }, { k: "deep", l: "AI Deep Read" }, comparing && { k: "compare", l: "Compare" }].filter(Boolean).map(t => (
          <button key={t.k} onClick={() => setTab(t.k)} style={{ padding: "6px 14px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 12, fontWeight: tab === t.k ? 500 : 400, background: tab === t.k ? "var(--color-background-secondary,#f5f5f5)" : "transparent", color: tab === t.k ? "var(--color-text-primary)" : "var(--color-text-secondary,#666)", whiteSpace: "nowrap" }}>
            {t.l}
          </button>
        ))}
      </div>

      <div style={{ padding: 16, maxWidth: 740, margin: "0 auto" }}>

        {/* ─── INPUT ─── */}
        {tab === "input" && (
          <div>
            <textarea value={input} onChange={e => setInput(e.target.value)} placeholder="Paste any text — tweets, messages, emails, essays, chat logs...\n\nThe more text you provide, the more accurate the analysis. Minimum 20 characters." style={{ width: "100%", minHeight: 160, padding: 14, borderRadius: 12, border: "0.5px solid var(--color-border-tertiary,#e0e0e0)", fontSize: 13, lineHeight: 1.7, fontFamily: "inherit", resize: "vertical", background: "var(--color-background-primary,#fff)", color: "var(--color-text-primary,#1a1a1a)" }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
              <span style={{ fontSize: 11, color: "var(--color-text-secondary,#666)" }}>{input.length} characters · {(input.match(/\b\w+\b/g) || []).length} words</span>
              <button onClick={analyze} disabled={loading || input.trim().length < 20} style={{ padding: "10px 28px", background: "linear-gradient(135deg,#7F77DD,#D4537E)", color: "#fff", border: "none", borderRadius: 8, cursor: loading || input.length < 20 ? "not-allowed" : "pointer", fontSize: 13, fontWeight: 500, opacity: loading || input.length < 20 ? 0.5 : 1 }}>
                {loading ? "Analyzing..." : "X-Ray this text"}
              </button>
            </div>
            <div style={{ marginTop: 16 }}>
              <div style={{ fontSize: 12, color: "var(--color-text-secondary,#666)", marginBottom: 8 }}>Try an example:</div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {EXAMPLES.map((ex, i) => (
                  <button key={i} onClick={() => setInput(ex.text)} style={{ fontSize: 11, padding: "5px 12px" }}>{ex.label}</button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ─── BIG 5 ─── */}
        {tab === "big5" && result && (
          <div>
            {/* Personality Type Badge */}
            <div style={{ textAlign: "center", marginBottom: 20 }}>
              <div style={{ display: "inline-block", background: "linear-gradient(135deg,#7F77DD22,#D4537E22)", borderRadius: 16, padding: "20px 40px" }}>
                <div style={{ fontSize: 11, color: "var(--color-text-secondary,#666)", textTransform: "uppercase", letterSpacing: 2 }}>Personality type</div>
                <div style={{ fontSize: 28, fontWeight: 500, background: "linear-gradient(135deg,#7F77DD,#D4537E)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", marginTop: 4 }}>{result.personalityType}</div>
              </div>
            </div>

            <Card title="Big 5 personality traits" accent="#7F77DD">
              {[
                { key: "openness", label: "Openness", lo: "Conventional", hi: "Creative" },
                { key: "conscientiousness", label: "Conscientiousness", lo: "Flexible", hi: "Disciplined" },
                { key: "extraversion", label: "Extraversion", lo: "Introverted", hi: "Extraverted" },
                { key: "agreeableness", label: "Agreeableness", lo: "Competitive", hi: "Cooperative" },
                { key: "neuroticism", label: "Neuroticism", lo: "Stable", hi: "Sensitive" },
              ].map(t => (
                <TraitBar key={t.key} label={t.label} value={result.big5[t.key]} color={getTraitColor(result.big5[t.key])} desc={`${t.lo} ← → ${t.hi} · ${b5Desc(t.key, result.big5[t.key])}`} />
              ))}
            </Card>

            <Card title="Text metrics">
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(100px,1fr))", gap: 8 }}>
                {[
                  { l: "Words", v: result.metrics.totalWords },
                  { l: "Sentences", v: result.metrics.sentences },
                  { l: "Avg word length", v: result.metrics.avgWordLen },
                  { l: "Avg sentence length", v: result.metrics.avgSentLen },
                  { l: "Vocab richness", v: result.metrics.vocabRichness + "%" },
                  { l: "Questions", v: result.metrics.questionCount },
                ].map((m, i) => (
                  <div key={i} style={{ background: "var(--color-background-secondary,#f5f5f5)", borderRadius: 8, padding: "8px 10px" }}>
                    <div style={{ fontSize: 10, color: "var(--color-text-secondary,#666)" }}>{m.l}</div>
                    <div style={{ fontSize: 16, fontWeight: 500 }}>{m.v}</div>
                  </div>
                ))}
              </div>
            </Card>

            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => setTab("input")} style={{ flex: 1, padding: "10px", fontSize: 12 }}>Analyze new text</button>
              <button onClick={() => { setComparing(true); setTab("compare"); }} style={{ flex: 1, padding: "10px", fontSize: 12, background: "#7F77DD", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer" }}>Compare with another person</button>
            </div>
          </div>
        )}

        {/* ─── STYLE ─── */}
        {tab === "style" && result && (
          <div>
            <Card title="Communication radar" accent="#1D9E75">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <ScoreCircle value={result.scores.sentiment} label="Positivity" color={result.scores.sentiment > 60 ? "#1D9E75" : result.scores.sentiment > 40 ? "#BA7517" : "#E24B4A"} />
                <ScoreCircle value={result.scores.energy} label="Energy" color={result.scores.energy > 60 ? "#D85A30" : "#BA7517"} />
                <ScoreCircle value={result.scores.confidence} label="Confidence" color={result.scores.confidence > 60 ? "#7F77DD" : "#BA7517"} />
                <ScoreCircle value={result.scores.empathy} label="Empathy" color={result.scores.empathy > 60 ? "#D4537E" : "#BA7517"} />
              </div>
            </Card>

            <Card title="Communication style" accent="#D85A30">
              <TraitBar label="Formality" value={result.style.formality} color="#378ADD" desc="Casual ← → Professional" />
              <TraitBar label="Emotionality" value={result.style.emotionality} color="#D4537E" desc="Reserved ← → Expressive" />
              <TraitBar label="Directness" value={result.style.directness} color="#D85A30" desc="Indirect ← → Blunt" />
              <TraitBar label="Analytical" value={result.style.analytical} color="#1D9E75" desc="Intuitive ← → Data-driven" />
            </Card>

            <Card title="Pronoun usage — who do they focus on?">
              <div style={{ display: "flex", gap: 8 }}>
                {[
                  { label: "I/Me", val: result.pronouns.i, color: "#7F77DD", desc: "Self-focused" },
                  { label: "We/Us", val: result.pronouns.we, color: "#1D9E75", desc: "Team-oriented" },
                  { label: "You/Your", val: result.pronouns.you, color: "#D85A30", desc: "Other-focused" },
                  { label: "They/Them", val: result.pronouns.they, color: "#BA7517", desc: "Observer" },
                ].map((p, i) => {
                  const total = Math.max(1, result.pronouns.i + result.pronouns.we + result.pronouns.you + result.pronouns.they);
                  return (
                    <div key={i} style={{ flex: 1, textAlign: "center", background: "var(--color-background-secondary,#f5f5f5)", borderRadius: 10, padding: 12 }}>
                      <div style={{ fontSize: 22, fontWeight: 500, color: p.color }}>{p.val}</div>
                      <div style={{ fontSize: 11, fontWeight: 500, marginTop: 2 }}>{p.label}</div>
                      <div style={{ fontSize: 10, color: "var(--color-text-secondary,#666)" }}>{Math.round(p.val / total * 100)}%</div>
                      <div style={{ fontSize: 9, color: "var(--color-text-tertiary,#999)", marginTop: 2 }}>{p.desc}</div>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card title="Word DNA — what language categories dominate?">
              {Object.entries(result.lexicons).sort((a, b) => b[1] - a[1]).filter(([_, v]) => v > 0).slice(0, 6).map(([key, val], i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                  <span style={{ fontSize: 12, minWidth: 90, color: "var(--color-text-secondary,#666)", textTransform: "capitalize" }}>{key}</span>
                  <div style={{ flex: 1, height: 8, background: "var(--color-background-secondary,#f0f0f0)", borderRadius: 4, overflow: "hidden" }}>
                    <div style={{ width: `${Math.min(100, val / Math.max(1, result.metrics.totalWords) * 500)}%`, height: "100%", background: ["#7F77DD", "#1D9E75", "#D85A30", "#378ADD", "#D4537E", "#BA7517"][i % 6], borderRadius: 4 }} />
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 500, minWidth: 24, textAlign: "right" }}>{val}</span>
                </div>
              ))}
            </Card>
          </div>
        )}

        {/* ─── DEEP AI ─── */}
        {tab === "deep" && result && (
          <div>
            {!aiDeep ? (
              <Card><div style={{ textAlign: "center", padding: 20, fontSize: 13, color: "var(--color-text-secondary,#666)" }}>{loading ? "AI is reading between the lines..." : "AI deep analysis loading..."}</div></Card>
            ) : (
              <div>
                <Card title="AI personality reading" accent="#D4537E">
                  <div style={{ fontSize: 13, lineHeight: 1.8, color: "var(--color-text-secondary,#444)" }}>{aiDeep.summary}</div>
                </Card>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <Card title="Strengths">
                    {aiDeep.strengths?.map((s, i) => (
                      <div key={i} style={{ fontSize: 12, padding: "5px 0", paddingLeft: 10, borderLeft: "2px solid #1D9E75", marginBottom: 6, color: "var(--color-text-secondary,#555)", lineHeight: 1.5 }}>{s}</div>
                    ))}
                  </Card>
                  <Card title="Blind spots">
                    {aiDeep.blindspots?.map((s, i) => (
                      <div key={i} style={{ fontSize: 12, padding: "5px 0", paddingLeft: 10, borderLeft: "2px solid #BA7517", marginBottom: 6, color: "var(--color-text-secondary,#555)", lineHeight: 1.5 }}>{s}</div>
                    ))}
                  </Card>
                </div>

                {[
                  { label: "How to communicate with them", val: aiDeep.communication_tip, color: "#378ADD" },
                  { label: "Under stress they...", val: aiDeep.under_stress, color: "#E24B4A" },
                  { label: "Motivated by", val: aiDeep.motivated_by, color: "#1D9E75" },
                  { label: "Communication love language", val: aiDeep.love_language, color: "#D4537E" },
                ].map((item, i) => (
                  <Card key={i}>
                    <div style={{ fontSize: 12, fontWeight: 500, color: item.color, marginBottom: 4 }}>{item.label}</div>
                    <div style={{ fontSize: 13, lineHeight: 1.6, color: "var(--color-text-secondary,#555)" }}>{item.val}</div>
                  </Card>
                ))}

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <Card>
                    <div style={{ fontSize: 11, color: "var(--color-text-secondary,#666)", textTransform: "uppercase", letterSpacing: 1 }}>Spirit animal</div>
                    <div style={{ fontSize: 14, fontWeight: 500, marginTop: 4 }}>{aiDeep.spirit_animal}</div>
                  </Card>
                  <Card>
                    <div style={{ fontSize: 11, color: "var(--color-text-secondary,#666)", textTransform: "uppercase", letterSpacing: 1 }}>Famous match</div>
                    <div style={{ fontSize: 14, fontWeight: 500, marginTop: 4 }}>{aiDeep.famous_match}</div>
                  </Card>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ─── COMPARE ─── */}
        {tab === "compare" && result && (
          <div>
            <Card title="Compare two personalities">
              <textarea value={compareInput} onChange={e => setCompareInput(e.target.value)} placeholder="Paste text from another person to compare..." style={{ width: "100%", minHeight: 100, padding: 12, borderRadius: 10, border: "0.5px solid var(--color-border-tertiary,#e0e0e0)", fontSize: 13, lineHeight: 1.6, fontFamily: "inherit", resize: "vertical", background: "var(--color-background-primary,#fff)", color: "var(--color-text-primary,#1a1a1a)" }} />
              <button onClick={analyzeCompare} disabled={compareInput.length < 20} style={{ marginTop: 8, padding: "8px 20px", background: "#7F77DD", color: "#fff", border: "none", borderRadius: 8, cursor: compareInput.length < 20 ? "not-allowed" : "pointer", fontSize: 12, fontWeight: 500, opacity: compareInput.length < 20 ? 0.5 : 1 }}>Compare</button>
            </Card>

            {compareResult && (
              <div>
                <Card title="Big 5 comparison" accent="#7F77DD">
                  {["openness", "conscientiousness", "extraversion", "agreeableness", "neuroticism"].map(trait => (
                    <div key={trait} style={{ marginBottom: 12 }}>
                      <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 4, textTransform: "capitalize" }}>{trait}</div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontSize: 11, minWidth: 24, textAlign: "right", color: "#7F77DD" }}>{result.big5[trait]}</span>
                        <div style={{ flex: 1, height: 8, background: "var(--color-background-secondary,#f0f0f0)", borderRadius: 4, position: "relative" }}>
                          <div style={{ position: "absolute", left: `${result.big5[trait]}%`, top: -2, width: 12, height: 12, borderRadius: 6, background: "#7F77DD", transform: "translateX(-50%)" }} />
                          <div style={{ position: "absolute", left: `${compareResult.big5[trait]}%`, top: -2, width: 12, height: 12, borderRadius: 6, background: "#D4537E", transform: "translateX(-50%)" }} />
                        </div>
                        <span style={{ fontSize: 11, minWidth: 24, color: "#D4537E" }}>{compareResult.big5[trait]}</span>
                      </div>
                    </div>
                  ))}
                  <div style={{ display: "flex", gap: 16, justifyContent: "center", marginTop: 8, fontSize: 11 }}>
                    <span><span style={{ display: "inline-block", width: 10, height: 10, borderRadius: 5, background: "#7F77DD", marginRight: 4, verticalAlign: "middle" }}></span>Person 1</span>
                    <span><span style={{ display: "inline-block", width: 10, height: 10, borderRadius: 5, background: "#D4537E", marginRight: 4, verticalAlign: "middle" }}></span>Person 2</span>
                  </div>
                </Card>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <Card>
                    <div style={{ fontSize: 12, fontWeight: 500, color: "#7F77DD", marginBottom: 4 }}>Person 1</div>
                    <div style={{ fontSize: 18, fontWeight: 500 }}>{result.personalityType}</div>
                    <div style={{ fontSize: 11, color: "var(--color-text-secondary,#666)", marginTop: 4 }}>Confidence: {result.scores.confidence}% · Energy: {result.scores.energy}%</div>
                  </Card>
                  <Card>
                    <div style={{ fontSize: 12, fontWeight: 500, color: "#D4537E", marginBottom: 4 }}>Person 2</div>
                    <div style={{ fontSize: 18, fontWeight: 500 }}>{compareResult.personalityType}</div>
                    <div style={{ fontSize: 11, color: "var(--color-text-secondary,#666)", marginTop: 4 }}>Confidence: {compareResult.scores.confidence}% · Energy: {compareResult.scores.energy}%</div>
                  </Card>
                </div>

                <Card title="Compatibility score">
                  {(() => {
                    const diff = ["openness", "conscientiousness", "extraversion", "agreeableness", "neuroticism"].reduce((a, t) => a + Math.abs(result.big5[t] - compareResult.big5[t]), 0);
                    const compat = Math.max(10, Math.round(100 - diff / 5));
                    return (
                      <div style={{ textAlign: "center" }}>
                        <div style={{ fontSize: 42, fontWeight: 500, color: compat > 70 ? "#1D9E75" : compat > 40 ? "#BA7517" : "#E24B4A" }}>{compat}%</div>
                        <div style={{ fontSize: 12, color: "var(--color-text-secondary,#666)" }}>
                          {compat > 75 ? "Highly compatible — similar wavelength" : compat > 50 ? "Moderate compatibility — complementary differences" : "Low compatibility — very different styles, could clash or balance"}
                        </div>
                      </div>
                    );
                  })()}
                </Card>
              </div>
            )}
          </div>
        )}
      </div>

      <div style={{ textAlign: "center", padding: 16, fontSize: 10, color: "var(--color-text-tertiary,#999)", borderTop: "0.5px solid var(--color-border-tertiary,#e0e0e0)", marginTop: 20 }}>
        Built by Shlok Sharma · NLP + AI personality analysis · For entertainment purposes
      </div>
    </div>
  );
}