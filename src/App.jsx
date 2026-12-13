import { useState, useEffect, useRef, useCallback } from "react";
import { selectQuestions } from "./questions.js";

const PROGRAMS = [
  { id:"excel",   name:"Excel",    desc:"Funksiyalar, Pivot Table, Power Query", ring:"ring-emerald-500",
    icon:<svg viewBox="0 0 44 44" fill="none" className="w-10 h-10"><rect width="44" height="44" rx="10" fill="#1D6F42"/><text x="8" y="31" fill="white" fontSize="22" fontWeight="900" fontFamily="Arial">X</text></svg> },
  { id:"powerbi", name:"Power BI", desc:"DAX, Time Intelligence, Modeling",      ring:"ring-yellow-400",
    icon:<svg viewBox="0 0 44 44" fill="none" className="w-10 h-10"><rect width="44" height="44" rx="10" fill="#F2C811"/><rect x="8" y="26" width="7" height="12" rx="2" fill="#1a1a1a"/><rect x="18" y="18" width="7" height="20" rx="2" fill="#1a1a1a"/><rect x="28" y="10" width="7" height="28" rx="2" fill="#1a1a1a"/></svg> },
  { id:"sql",     name:"SQL",      desc:"Sorğular, JOIN, Window Funksiyaları",   ring:"ring-blue-500",
    icon:<svg viewBox="0 0 44 44" fill="none" className="w-10 h-10"><rect width="44" height="44" rx="10" fill="#336791"/><ellipse cx="22" cy="13" rx="13" ry="5" fill="white" fillOpacity=".25"/><path d="M9 13v7c0 2.8 5.8 5 13 5s13-2.2 13-5v-7" stroke="white" strokeWidth="1.5"/><path d="M9 20v7c0 2.8 5.8 5 13 5s13-2.2 13-5v-7" stroke="white" strokeWidth="1.5"/></svg> },
  { id:"python",  name:"Python",   desc:"Pandas, NumPy, Matplotlib, Seaborn",   ring:"ring-cyan-500",
    icon:<svg viewBox="0 0 44 44" fill="none" className="w-10 h-10"><rect width="44" height="44" rx="10" fill="#3776AB"/><path d="M22 9c-5.5 0-9 2.2-9 5.5v3.5h9v2H11c-3.3 0-5.5 2.2-5.5 5.5s2.2 5.5 5.5 5.5h2v-3.5c0-3.3 2.2-5.5 9-5.5" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round"/><path d="M22 35c5.5 0 9-2.2 9-5.5v-3.5h-9v-2h11c3.3 0 5.5-2.2 5.5-5.5s-2.2-5.5-5.5-5.5h-2v3.5c0 3.3-2.2 5.5-9 5.5" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round"/><circle cx="17.5" cy="15.5" r="1.5" fill="#FFD43B"/><circle cx="26.5" cy="28.5" r="1.5" fill="#FFD43B"/></svg> },
];

// ─── HELPER FUNCTIONS ────────────────────────────────────────────────────────
function normalizeAnswer(val) {
  if (val === null || val === undefined) return "";
  return String(val).trim().toLowerCase().replace(/\s+/g, " ");
}

function isAnswerCorrect(userAnswer, correctAnswer) {
  const ua = normalizeAnswer(userAnswer);
  if (!ua) return false;
  if (Array.isArray(correctAnswer)) {
    return correctAnswer.some(a => normalizeAnswer(a) === ua);
  }
  return ua === normalizeAnswer(correctAnswer);
}
// ─────────────────────────────────────────────────────────────────────────────


function shuffleOptions(question) {
  if (question.type !== "mcq" || !question.options) return question;
  const opts = [...question.options];
  for (let i = opts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [opts[i], opts[j]] = [opts[j], opts[i]];
  }
  return { ...question, options: opts };
}

const DL = { easy:"Asan", medium:"Orta", hard:"Çətin", veryhard:"Çox çətin" };
const DC = { easy:"bg-emerald-500/15 text-emerald-400", medium:"bg-yellow-500/15 text-yellow-400", hard:"bg-orange-500/15 text-orange-400", veryhard:"bg-red-500/15 text-red-400" };
const fu = { animation:"fadeUp .3s ease forwards" };

export default function App() {
  const [dark,setDark]       = useState(true);
  const [screen,setScreen]   = useState("intro");
  const [program,setProgram] = useState(null);
  const [questions,setQs]    = useState([]);
  const [answers,setAnswers] = useState({});
  const [current,setCurrent] = useState(0);
  const [timeLeft,setTime]   = useState(1800);
  const [examDone,setDone]   = useState(false);
  const [result,setResult]   = useState(null);
  const [loading,setLoading] = useState(false);
  const [ak,setAk]           = useState(0);
  const [showGrid,setGrid]   = useState(false);
  const [submitWarn,setWarn] = useState(false);
  const tmr = useRef(null);
  const fin = useRef(false);

  const d  = dark;
  const bg = d ? "bg-[#080D1A]"  : "bg-[#F5F7FA]";
  const cd = d ? "bg-[#0E1525] border-[#1C2537]" : "bg-white border-gray-200";
  const tx = d ? "text-gray-100" : "text-gray-900";
  const sb = d ? "text-gray-500" : "text-gray-500";
  const ip = d ? "bg-[#141C2E] border-[#1C2537] text-white placeholder-gray-600 focus:border-indigo-500"
               : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400 focus:border-indigo-500";
  const iB = d ? "bg-[#141C2E]" : "bg-gray-50";

  useEffect(() => {
    if (screen !== "exam" || examDone) return;
    tmr.current = setInterval(() => setTime(t => Math.max(0, t - 1)), 1000);
    return () => clearInterval(tmr.current);
  }, [screen, examDone]);

  const goTo = s => { setAk(k => k+1); setScreen(s); setGrid(false); };

  const startExam = () => {
    fin.current = false;
    setWarn(false);
    const qs = selectQuestions(program).map(shuffleOptions); // hər sual üçün options qarışdırılır
    setQs(qs); setAnswers({}); setCurrent(0); setTime(1800);
    setDone(false); setResult(null); 

    goTo("exam");
  };

  const handleFinish = useCallback(async (auto=false) => {
    if (fin.current) return;

    // Submit xəbərdarlığı — cavabsız suallar varsa, yenə icazə ver
    if (!auto) {
      const unanswered = questions.filter(q => answers[q.num] === undefined || answers[q.num] === "");
      if (unanswered.length > 0 && !submitWarn) {
        setWarn(true);
        return;
      }
    }
    setWarn(false);

    fin.current = true;
    clearInterval(tmr.current);
    setDone(true); setLoading(true);

    const qs = questions.length ? questions : [];

    let mcqScore = 0;
    qs.forEach(q => {
      if (q.type === "mcq" && answers[q.num] === q.answer) mcqScore += 5;
    });

    const fillResults = {};
    qs.filter(q => q.type === "fill").forEach(q => {
      fillResults[q.num] = isAnswerCorrect(answers[q.num], q.answer) ? 5 : 0;
    });

    const fillScore = Object.values(fillResults).reduce((a, b) => a + b, 0);
    const total = mcqScore + fillScore;
    const r = { mcqScore, fillScore, total, questions: qs, answers, fillResults };
    setResult(r); setLoading(false); setScreen("result"); setGrid(false);

  }, [questions, answers, submitWarn]);

  useEffect(() => {
    if (screen === "exam" && timeLeft === 0 && !examDone) handleFinish(true);
  }, [screen, timeLeft, examDone, handleFinish]);

  const fmt = s => `${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;
  const ac = Object.keys(answers).length;

  // ── INTRO ──────────────────────────────────────────────────────────────────
  if (screen === "intro") return (
    <div className={`min-h-screen ${bg} flex flex-col transition-colors duration-300`}>
      <Dbtn dark={d} setDark={setDark} />
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        <div key={ak} className="w-full max-w-sm" style={fu}>
          {/* Logo */}
          <div className="text-center mb-8">
            <Logo />
            <p className={`text-sm mt-3 ${sb} leading-relaxed`}>
              Excel, SQL, Python və Power BI üzrə<br/>müsahibə testlərini məşq edin.
            </p>
          </div>
          {/* Card */}
          <div className={`rounded-2xl border p-7 shadow-2xl ${cd}`}>
            <h2 className={`text-lg font-semibold mb-3 ${tx}`}>Open Source Edition</h2>
            <p className={`text-sm leading-relaxed ${sb}`}>4 istiqamət · 80 nümunə sual · Şəxsi məlumat tələb olunmur. Nəticələr yalnız brauzerinizdə hesablanır.</p>
            <button onClick={() => goTo("select")}
              className="w-full mt-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold text-sm hover:opacity-90 active:scale-[.98] transition-all shadow-lg shadow-indigo-500/20">
              Başla →
            </button>
          </div>
        </div>
      </div>
      <Footer dark={d} />
    </div>
  );

  // ── SELECT ─────────────────────────────────────────────────────────────────
  if (screen === "select") return (
    <div className={`min-h-screen ${bg} flex flex-col transition-colors duration-300`}>
      <Dbtn dark={d} setDark={setDark} />
      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div key={ak} className="w-full max-w-2xl" style={fu}>
          <div className="text-center mb-8">
            <Logo />
            <h1 className={`text-xl font-bold mt-4 ${tx}`}>Proqram seçin</h1>
            <p className={`text-sm mt-1 ${sb}`}>Test vermək istədiyiniz sahəni seçin</p>
          </div>
          <div className="grid grid-cols-2 gap-3 mb-5">
            {PROGRAMS.map(p => (
              <button key={p.id} onClick={() => setProgram(p.id)}
                className={`relative rounded-2xl border p-4 sm:p-5 text-left transition-all active:scale-[.98] ${cd} ${program===p.id?`ring-2 ${p.ring} bg-white/5`:"hover:border-white/20"}`}>
                <div className="mb-3">{p.icon}</div>
                <h3 className={`font-bold text-sm ${tx} mb-1`}>{p.name}</h3>
                <p className={`text-xs ${sb} leading-relaxed`}>{p.desc}</p>
                {program===p.id && (
                  <div className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center">
                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>
                  </div>
                )}
              </button>
            ))}
          </div>
          <div className="flex gap-3">
            <button onClick={() => goTo("intro")} className={SB(d)}>← Geri</button>
            <button onClick={() => program && goTo("info")} disabled={!program}
              className="flex-[2] py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold text-sm hover:opacity-90 disabled:opacity-35 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-500/20">
              İmtahana başla →
            </button>
          </div>
        </div>
      </div>
      <Footer dark={d} />
    </div>
  );
  // ── INFO ───────────────────────────────────────────────────────────────────
  if (screen === "info") {
    const pg = PROGRAMS.find(p => p.id === program);
    return (
      <div className={`min-h-screen ${bg} flex flex-col transition-colors duration-300`}>
        <Dbtn dark={d} setDark={setDark} />
        <div className="flex-1 flex items-center justify-center px-4 py-8">
          <div key={ak} className="w-full max-w-md" style={fu}>
            <div className={`rounded-2xl border p-6 sm:p-8 shadow-2xl ${cd}`}>
              <div className="flex items-center gap-3 mb-6">
                {pg?.icon}
                <div>
                  <h2 className={`text-base font-bold ${tx}`}>{pg?.name} İmtahanı</h2>
                  <p className={`text-sm ${sb}`}>Açıq mənbə demo imtahanı</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 mb-6">
                {[{l:"Sual",v:"20"},{l:"Müddət",v:"30 dəq"},{l:"Maks.",v:"100 bal"}].map(s => (
                  <div key={s.l} className={`rounded-xl p-3 text-center ${iB}`}>
                    <div className="text-xl font-bold text-indigo-400">{s.v}</div>
                    <div className={`text-xs mt-1 ${sb}`}>{s.l}</div>
                  </div>
                ))}
              </div>
              <div className={`rounded-xl p-4 mb-6 ${iB}`}>
                <h4 className={`text-sm font-semibold mb-3 ${tx}`}>📋 Qaydalar</h4>
                <ul className={`space-y-2 text-sm ${sb}`}>
                  <li className="flex gap-2"><span className="text-indigo-400 shrink-0">•</span>15 MCQ — hər biri <strong className="text-indigo-300">5 bal</strong></li>
                  <li className="flex gap-2"><span className="text-indigo-400 shrink-0">•</span>5 boşluq — düzgün cavab <strong className="text-indigo-300">5 bal</strong></li>
                  <li className="flex gap-2"><span className="text-yellow-400 shrink-0">•</span>Vaxt bitdikdə mövcud cavablar qiymətləndirilir</li>
                  <li className="flex gap-2">Nəticə brauzerdə göstərilir.</li>
                </ul>
              </div>
              <div className="flex gap-3">
                <button onClick={() => goTo("select")} className={SB(d)}>← Geri</button>
                <button onClick={startExam} className="flex-[2] py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold text-sm hover:opacity-90 transition-all shadow-lg shadow-indigo-500/20">Hazıram! →</button>
              </div>
            </div>
          </div>
        </div>
        <Footer dark={d} />
      </div>
    );
  }
  // ── EXAM ───────────────────────────────────────────────────────────────────
  if (screen === "exam") {
    const q   = questions[current];
    if (!q) return null;
    const urg = timeLeft < 300;
    const pg  = PROGRAMS.find(p => p.id === program);
    const goQ = i => { setCurrent(i); setGrid(false);  };

    return (
      <div className={`min-h-screen ${bg} flex flex-col`}>

        {/* ── HEADER ── */}
        <header className={`border-b ${d?"border-[#1C2537] bg-[#080D1A]/95":"border-gray-200 bg-white/95"} backdrop-blur px-4 py-3 flex items-center justify-between sticky top-0 z-20`}>
          <LogoSm />
          <div className="flex items-center gap-2">
            {/* Timer */}
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono font-bold text-sm
              ${urg?"bg-red-500/20 text-red-400 animate-pulse":d?"bg-[#141C2E] text-emerald-400":"bg-emerald-50 text-emerald-600"}`}>
              ⏱ {fmt(timeLeft)}
            </div>
            {/* Mobile: grid toggle */}
            <button onClick={() => setGrid(v=>!v)}
              className={`p-2 rounded-xl border text-xs font-bold sm:hidden ${d?"border-[#1C2537] text-gray-400":"border-gray-200 text-gray-500"}`}>
              {ac}/20
            </button>
            <Dbtn dark={d} setDark={setDark} inline />
          </div>
        </header>

        {/* ── MOBILE BOTTOM SHEET ── */}
        {showGrid && (
          <div className="fixed inset-0 z-40 sm:hidden flex flex-col justify-end">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setGrid(false)} />
            <div className={`relative rounded-t-3xl p-5 pb-8 shadow-2xl ${d?"bg-[#0E1525]":"bg-white"}`}>
              {/* Handle */}
              <div className={`w-10 h-1 rounded-full mx-auto mb-4 ${d?"bg-[#1C2537]":"bg-gray-200"}`} />
              <div className="flex items-center justify-between mb-4">
                <span className={`text-sm font-bold ${tx}`}>Suallar</span>
                <span className={`text-xs font-medium ${sb}`}>{ac}/20 cavablandı</span>
              </div>
              {/* Progress bar */}
              <div className={`w-full h-1.5 rounded-full mb-4 ${iB}`}>
                <div className="h-1.5 rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all" style={{width:`${(ac/20)*100}%`}} />
              </div>
              {/* Grid */}
              <div className="grid grid-cols-5 gap-2 mb-5">
                {questions.map((qq, i) => (
                  <button key={i} onClick={() => goQ(i)}
                    className={`aspect-square rounded-xl text-sm font-bold transition-all
                      ${i===current ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/30"
                        : answers[qq.num]!==undefined
                          ? d?"bg-emerald-500/20 text-emerald-400 border border-emerald-500/30":"bg-emerald-100 text-emerald-700"
                          : d?"bg-[#141C2E] text-gray-500":"bg-gray-100 text-gray-400"
                      }`}>
                    {i+1}
                  </button>
                ))}
              </div>
              <button onClick={() => handleFinish()}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold text-sm shadow-lg shadow-emerald-500/20">
                ✓ İmtahanı bitir
              </button>
            </div>
          </div>
        )}

        {/* ── BODY ── */}
        <div className="flex-1 w-full max-w-5xl mx-auto px-3 sm:px-4 py-4 sm:py-6 flex gap-5">

          {/* Question card */}
          <div className="flex-1 min-w-0">
            <div key={current} className={`rounded-2xl border p-5 sm:p-7 shadow-xl ${cd}`} style={fu}>

              {/* Meta row */}
              <div className="flex items-center justify-between mb-4">
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${DC[q.difficulty]}`}>{DL[q.difficulty]}</span>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-1 rounded-full ${iB} ${sb}`}>{q.type==="mcq"?"MCQ · 5 bal":"Fill · 5 bal"}</span>
                  <span className={`text-xs font-medium ${sb}`}>{q.num}/20</span>
                </div>
              </div>

              {/* Question */}
              <p className={`text-sm sm:text-base font-medium leading-relaxed mb-6 ${tx}`}>{q.question}</p>

              {/* MCQ options */}
              {q.type==="mcq" ? (
                <div className="space-y-2.5">
                  {(q.options||[]).map((opt, i) => {
                    const sel = answers[q.num] === opt;
                    return (
                      <button key={i} onClick={() => setAnswers(a=>({...a,[q.num]:opt}))}
                        className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-all
                          ${sel ? "border-indigo-500 bg-indigo-500/10 text-indigo-200 font-medium"
                            : d ? "border-[#1C2537] text-gray-300 hover:border-indigo-400/40 hover:bg-indigo-500/5"
                              : "border-gray-200 text-gray-700 hover:border-indigo-300 hover:bg-indigo-50/50"}`}>
                        <span className="flex items-center gap-3">
                          <span className={`w-6 h-6 rounded-full border text-xs font-bold flex items-center justify-center shrink-0
                            ${sel?"border-indigo-500 bg-indigo-500 text-white":d?"border-[#2A3548] text-gray-500":"border-gray-300 text-gray-400"}`}>
                            {["A","B","C","D"][i]}
                          </span>
                          <span className="leading-snug">{opt}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-3">
                  <p className={`text-xs ${sb}`}>Boşluğu doldurun:</p>
                  <input
                    type="text"
                    placeholder="Cavabı daxil edin..."
                    value={answers[q.num] || ""}
                    onChange={e => setAnswers(a => ({ ...a, [q.num]: e.target.value }))}
                    onKeyDown={e => e.key === "Enter" && current < questions.length - 1 && setCurrent(c => c + 1)}
                    className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all ${ip}`}
                    autoComplete="off"
                  />
                </div>
              )}

              {/* Submit xəbərdarlığı */}
              {submitWarn && (
                <div className="mt-4 flex items-center gap-2 px-4 py-3 rounded-xl bg-orange-500/10 border border-orange-500/30">
                  <span className="text-orange-400 text-base shrink-0">⚠</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-orange-400">Bütün suallara cavab verməmisiniz</p>
                    <p className="text-xs text-orange-400/70 mt-0.5">Yenə də bitirmək istəyirsiniz?</p>
                  </div>
                  <button
                    onClick={() => handleFinish()}
                    className="shrink-0 px-3 py-1.5 rounded-lg bg-orange-500 text-white text-xs font-semibold hover:bg-orange-600 transition-all">
                    Bəli, bitir
                  </button>
                </div>
              )}

              {/* Navigation */}
              <div className="flex gap-2 mt-5">
                <button onClick={() => setCurrent(c=>Math.max(0,c-1))} disabled={current===0}
                  className={`px-4 py-2.5 rounded-xl border text-sm font-medium disabled:opacity-30 transition-all ${d?"border-[#1C2537] text-gray-400":"border-gray-200 text-gray-500"}`}>←</button>
                {current < questions.length-1 ? (
                  <button onClick={() => { setCurrent(c=>c+1);  }}
                    className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-medium text-sm hover:opacity-90 transition-all">
                    Növbəti →
                  </button>
                ) : (
                  <button onClick={() => handleFinish()}
                    className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold text-sm hover:opacity-90 transition-all shadow-lg shadow-emerald-500/20">
                    ✓ Bitir
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Desktop sidebar — hidden on mobile */}
          <aside className="w-52 shrink-0 hidden sm:block">
            <div className={`rounded-2xl border p-4 sticky top-20 ${cd}`}>
              <div className="mb-4">
                <div className="flex justify-between mb-1.5">
                  <span className={`text-xs ${sb}`}>İrəliləyiş</span>
                  <span className={`text-xs font-bold ${tx}`}>{ac}/20</span>
                </div>
                <div className={`w-full h-1.5 rounded-full ${iB}`}>
                  <div className="h-1.5 rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500" style={{width:`${(ac/20)*100}%`}} />
                </div>
              </div>
              <div className="grid grid-cols-5 gap-1.5 mb-4">
                {questions.map((qq,i) => (
                  <button key={i} onClick={() => goQ(i)}
                    className={`aspect-square rounded-lg text-xs font-bold transition-all
                      ${i===current ? "bg-indigo-500 text-white scale-110 shadow-md shadow-indigo-500/30"
                        : answers[qq.num]!==undefined
                          ? d?"bg-emerald-500/15 text-emerald-400 border border-emerald-500/25":"bg-emerald-100 text-emerald-600"
                          : d?"bg-[#141C2E] text-gray-600 hover:bg-[#1C2537]":"bg-gray-100 text-gray-400"}`}>
                    {i+1}
                  </button>
                ))}
              </div>
              <div className={`pt-3 border-t ${d?"border-[#1C2537]":"border-gray-100"} space-y-2 mb-4`}>
                {[{c:"bg-indigo-500",l:"Cari sual"},{c:d?"bg-emerald-500/15 border border-emerald-500/25":"bg-emerald-100",l:"Cavablanıb"},{c:iB,l:"Boş"}].map(x=>(
                  <div key={x.l} className="flex items-center gap-2"><div className={`w-3 h-3 rounded ${x.c}`}/><span className={`text-xs ${sb}`}>{x.l}</span></div>
                ))}
              </div>
              <button onClick={() => handleFinish()}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold text-xs hover:opacity-90 transition-all">
                ✓ İmtahanı bitir
              </button>
            </div>
          </aside>
        </div>

        {/* Loading overlay */}
      </div>
    );
  }

  // ── RESULT ─────────────────────────────────────────────────────────────────
  if (screen === "result" && result) {
    const pg  = PROGRAMS.find(p => p.id === program);
    const tot = result.total;
    const gr  = tot>=85?{l:"Əla",c:"text-emerald-400",bg:"bg-emerald-500/10"}
               :tot>=70?{l:"Yaxşı",c:"text-blue-400",bg:"bg-blue-500/10"}
               :tot>=50?{l:"Orta",c:"text-yellow-400",bg:"bg-yellow-500/10"}
                       :{l:"Zəif",c:"text-red-400",bg:"bg-red-500/10"};
    const arc = 2*Math.PI*52;

    return (
      <div className={`min-h-screen ${bg} px-3 sm:px-4 py-8`}>
        <Dbtn dark={d} setDark={setDark} />
        <div key={ak} className="max-w-xl mx-auto" style={fu}>
          <div className={`rounded-2xl border p-6 sm:p-8 mb-4 shadow-2xl text-center ${cd}`}>
            <div className="flex items-center justify-center gap-2 mb-1">{pg?.icon}<span className={`text-sm font-semibold ${tx}`}>{pg?.name} İmtahanı</span></div>
            <p className={`text-xs sm:text-sm ${sb} mb-6`}>Open Source Edition · Nümunə test</p>
            <div className="relative w-32 h-32 sm:w-36 sm:h-36 mx-auto mb-4">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="52" fill="none" stroke={d?"#141C2E":"#F3F4F6"} strokeWidth="10"/>
                <circle cx="60" cy="60" r="52" fill="none" stroke="url(#sg)" strokeWidth="10" strokeLinecap="round"
                  strokeDasharray={arc} strokeDashoffset={arc*(1-tot/100)}
                  style={{transition:"stroke-dashoffset 1.8s cubic-bezier(.4,0,.2,1)"}}/>
                <defs><linearGradient id="sg" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#6366F1"/><stop offset="100%" stopColor="#A855F7"/></linearGradient></defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`text-3xl sm:text-4xl font-extrabold ${tx}`}>{tot}</span>
                <span className={`text-xs ${sb}`}>/ 100</span>
              </div>
            </div>
            <div className={`inline-flex items-center px-4 py-1.5 rounded-full text-sm font-bold ${gr.bg} ${gr.c} mb-5`}>{gr.l}</div>
            <div className="grid grid-cols-2 gap-3">
              <div className={`rounded-xl p-3 sm:p-4 ${iB}`}><div className="text-xl sm:text-2xl font-bold text-indigo-400">{result.mcqScore}<span className={`text-sm ${sb}`}>/75</span></div><div className={`text-xs mt-1 ${sb}`}>Qapalı suallar</div></div>
              <div className={`rounded-xl p-3 sm:p-4 ${iB}`}><div className="text-xl sm:text-2xl font-bold text-violet-400">{result.fillScore}<span className={`text-sm ${sb}`}>/25</span></div><div className={`text-xs mt-1 ${sb}`}>Boşluq sualları</div></div>
            </div>
          </div>

          <div className={`rounded-2xl border p-5 sm:p-6 mb-4 shadow-lg ${cd}`}>
            <h3 className={`text-sm font-semibold mb-4 ${tx}`}>Sual baxışı</h3>
            <div className="space-y-3 max-h-[36rem] overflow-y-auto pr-1">
              {result.questions.map(q => {
                const ua     = result.answers[q.num] ?? "";
                const isMcq  = q.type === "mcq";
                const isEmpty = ua === "" || ua === undefined;

                let status; // "correct" | "wrong" | "empty"
                if (isEmpty) {
                  status = "empty";
                } else if (isMcq) {
                  status = ua === q.answer ? "correct" : "wrong";
                } else {
                  status = (result.fillResults?.[q.num] ?? 0) === 5 ? "correct" : "wrong";
                }

                const statusStyles = {
                  correct: {
                    card:   d ? "border border-emerald-500/25 bg-emerald-500/5" : "border border-emerald-200 bg-emerald-50/50",
                    badge:  "bg-emerald-500/20 text-emerald-400",
                    icon:   <span className="text-emerald-400 font-bold text-base leading-none">✔</span>,
                    uaColor:"text-emerald-400",
                    label:  "Düzgün",
                  },
                  wrong: {
                    card:   d ? "border border-red-500/25 bg-red-500/5" : "border border-red-200 bg-red-50/50",
                    badge:  "bg-red-500/20 text-red-400",
                    icon:   <span className="text-red-400 font-bold text-base leading-none">✖</span>,
                    uaColor:"text-red-400",
                    label:  "Yanlış",
                  },
                  empty: {
                    card:   d ? "border border-orange-500/25 bg-orange-500/5" : "border border-orange-200 bg-orange-50/50",
                    badge:  "bg-orange-500/20 text-orange-400",
                    icon:   <span className="text-orange-400 font-bold text-base leading-none">⚠</span>,
                    uaColor:"text-orange-400",
                    label:  "Boş",
                  },
                };
                const st = statusStyles[status];

                const correctAnswer = Array.isArray(q.answer) ? q.answer.join(" / ") : q.answer;

                return (
                  <div key={q.num} className={`rounded-xl p-4 ${st.card}`}>
                    {/* Header row */}
                    <div className="flex items-start gap-3 mb-3">
                      <span className={`shrink-0 w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center mt-0.5 ${st.badge}`}>
                        {q.num}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${DC[q.difficulty]}`}>
                            {DL[q.difficulty]}
                          </span>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${d?"bg-[#141C2E] text-gray-500":"bg-gray-100 text-gray-500"}`}>
                            {q.type === "mcq" ? "MCQ" : "Fill"}
                          </span>
                        </div>
                        <p className={`text-xs sm:text-sm font-medium leading-snug ${tx}`}>{q.question}</p>
                      </div>
                      {st.icon}
                    </div>

                    {/* User answer */}
                    <div className={`rounded-lg px-3 py-2 ${d?"bg-black/20":"bg-white/60"} flex items-center gap-2`}>
                      <span className={`text-xs font-medium ${sb} shrink-0`}>Cavabınız:</span>
                      {status === "empty"
                        ? <span className="text-xs font-semibold text-orange-400">Cavab daxil edilməyib</span>
                        : <span className={`text-xs font-semibold ${st.uaColor}`}>{ua}</span>
                      }
                    </div>

                    {/* Correct answer — shown when wrong or empty */}
                    {status !== "correct" && (
                      <div className={`mt-2 rounded-lg px-3 py-2 ${d?"bg-emerald-500/10":"bg-emerald-50"} flex items-center gap-2`}>
                        <span className={`text-xs font-medium ${sb} shrink-0`}>Düzgün cavab:</span>
                        <span className="text-xs font-semibold text-emerald-400">{correctAnswer}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex gap-3">
            <button onClick={() => { setProgram(null); goTo("select"); }}
              className={`flex-1 py-3 rounded-xl border text-sm font-medium transition-all ${d?"border-[#1C2537] text-gray-300":"border-gray-200 text-gray-600"}`}>
              ↺ Yenidən
            </button>
            <button onClick={() => { const t=encodeURIComponent(`DataTestLab-da ${pg?.name} imtahanını verdim! Nəticəm: ${tot}/100 — ${gr.l} 🎯 #DataTestLab #DataAnalyst`); window.open(`https://www.linkedin.com/sharing/share-offsite/?summary=${t}`,"_blank", "noopener,noreferrer"); }}
              className="flex-1 py-3 rounded-xl bg-[#0077B5] text-white font-semibold text-sm hover:bg-[#006699] transition-all shadow-lg shadow-blue-600/20">
              <span className="flex items-center justify-center gap-2">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                LinkedIn
              </span>
            </button>
          </div>
        </div>
      <Footer dark={d} />
    </div>
  );
  }

  return null;
}


function Footer({ dark }) {
  return (
    <footer className={`w-full text-center py-4 mt-auto ${dark ? "text-gray-600" : "text-gray-400"} text-xs`}>
      Made by{" "}
      <a href="https://www.linkedin.com/in/yusifhuseynn/" target="_blank" rel="noopener noreferrer"
        className="hover:text-indigo-400 transition-colors font-medium">
        Yusif Huseynov
      </a>
    </footer>
  );
}

function Logo() {
  return (
    <div className="flex flex-col items-center">
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
          <span className="text-white font-black text-base">D</span>
        </div>
        <span className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">DataTestLab</span>
      </div>
    </div>
  );
}

function LogoSm() {
  return (
    <div className="flex items-center gap-2">
      <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
        <span className="text-white font-black text-sm">D</span>
      </div>
      <span className="font-extrabold tracking-tight bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">DataTestLab</span>
    </div>
  );
}

function Dbtn({ dark, setDark, inline }) {
  if (inline) return (
    <button onClick={() => setDark(d=>!d)} className="p-2 rounded-lg hover:bg-white/10 transition-all">{dark?"☀️":"🌙"}</button>
  );
  return (
    <button onClick={() => setDark(d=>!d)} className="fixed top-4 right-4 z-50 w-10 h-10 rounded-xl backdrop-blur border border-white/10 bg-black/20 flex items-center justify-center hover:bg-white/10 transition-all">{dark?"☀️":"🌙"}</button>
  );
}

function SB(d) {
  return `flex-1 py-3 rounded-xl border text-sm font-medium transition-all ${d?"border-[#1C2537] text-gray-400":"border-gray-200 text-gray-500"}`;
}
