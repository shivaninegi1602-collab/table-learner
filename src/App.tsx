import { useCallback, useEffect, useRef, useState } from 'react'
import './App.css'

type Screen = 'home' | 'learn' | 'recite' | 'practice' | 'quiz' | 'result' | 'chart' | 'game'
type Lang = 'en' | 'hi' | 'hinglish'

type Question = {
  a: number
  b: number
  answer: number
  options: number[]
  id: string
}

const TABLES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
const TABLE_COLORS = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9', 'c10'] as const

const TIMES_WORDS: Record<number, string> = {
  1: 'ones', 2: 'twos', 3: 'threes', 4: 'fours', 5: 'fives',
  6: 'sixes', 7: 'sevens', 8: 'eights', 9: 'nines', 10: 'tens',
}

const HINDI_TIMES: Record<number, string> = {
  1: 'एकम', 2: 'दूनी', 3: 'तिया', 4: 'चौके', 5: 'पंचे',
  6: 'छक्के', 7: 'सत्ते', 8: 'अट्ठे', 9: 'नवाँ', 10: 'दहा',
}

const UI = {
  en: {
    speakLabel: 'Say it out loud 📣',
    hearIt: '🔊 Hear it',
    listenRepeat: '🗣️ Listen & repeat',
    tip: 'Tip: Say it loudly 2 times! Your voice helps your brain remember.',
    sayAfterMe: 'Say after me',
    nowYouSay: 'Now you say it!',
    sayIt: 'Say it:',
    quickCheck: 'Quick check! 🎈',
    whatIs: 'What is',
    youCanDoIt: 'Say it out loud, then tap the answer! 😊',
    almost: "Almost! That's okay.",
    yes: 'Yes!',
    listenRepeatPrompt: 'Say after me.',
    promptLang: 'en' as const,
  },
  hi: {
    speakLabel: 'जोर से बोलो 📣',
    hearIt: '🔊 सुनो',
    listenRepeat: '🗣️ सुनो और बोलो',
    tip: 'टिप: इसे 2 बार जोर से बोलो! बोलने से याद जल्दी होता है।',
    sayAfterMe: 'मेरे बाद बोलो',
    nowYouSay: 'अब तुम बोलो!',
    sayIt: 'बोलो:',
    quickCheck: 'छोटा सवाल! 🎈',
    whatIs: 'कितना होगा',
    youCanDoIt: 'पहले बोलो, फिर जवाब चुनो! 😊',
    almost: 'कोई बात नहीं! फिर से कोशिश करो।',
    yes: 'शाबाश!',
    listenRepeatPrompt: 'मेरे बाद बोलो.',
    promptLang: 'hi' as const,
  },
  hinglish: {
    speakLabel: 'Say it out loud 📣',
    hearIt: '🔊 Hear it',
    listenRepeat: '🗣️ Listen & repeat',
    tip: 'Tip: Say it loudly 2 times! Your voice helps your brain remember.',
    sayAfterMe: 'Mere baad bolo',
    nowYouSay: 'Ab tum bolo!',
    sayIt: 'Say it:',
    quickCheck: 'Quick check! 🎈',
    whatIs: 'What is',
    youCanDoIt: 'Say it out loud, then tap the answer! 😊',
    almost: "Almost! That's okay. Try again!",
    yes: 'Yes!',
    listenRepeatPrompt: 'Mere baad bolo.',
    promptLang: 'hi' as const,
  },
} as const

const GROUP_EMOJIS = ['🍎', '⭐', '🌸', '🐟', '🎈', '🍪', '🦋', '🚗', '🐢', '🌼']

function rand(min: number, max: number) { return Math.floor(Math.random() * (max - min + 1)) + min }
function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[copy[i], copy[j]] = [copy[j], copy[i]] }
  return copy
}

function makeOptions(answer: number, a: number, b: number): number[] {
  const opts = new Set<number>([answer])
  const candidates = [answer + a, answer - a, answer + b, answer - b, answer + 1, answer - 1, answer + 2, answer - 2, answer + 10, a * (b + 1), a * Math.max(1, b - 1), (a + 1) * b, Math.max(1, a - 1) * b]
  for (const c of shuffle(candidates)) { if (opts.size >= 4) break; if (c > 0 && c !== answer) opts.add(c) }
  while (opts.size < 4) { const c = Math.max(1, answer + rand(-12, 12)); if (c !== answer) opts.add(c) }
  return shuffle(Array.from(opts))
}

function makeQuestion(table: number, forcedB?: number): Question {
  let a: number
  let b: number
  if (forcedB !== undefined) {
    a = table === 0 ? 2 : table
    b = forcedB
  } else if (table === 0) {
    a = rand(2, 10)
    b = rand(1, 10)
  } else {
    a = table
    b = rand(1, 10)
  }
  const answer = a * b
  return { a, b, answer, options: makeOptions(answer, a, b), id: `${a}x${b}-${Math.random().toString(36).slice(2, 8)}` }
}

function makeQuiz(table: number, count: number): Question[] {
  const questions: Question[] = []
  const seen = new Set<string>()
  let attempts = 0
  while (questions.length < count && attempts < 400) {
    attempts++
    const q = makeQuestion(table)
    const key = `${q.a}x${q.b}`
    if (seen.has(key)) continue
    seen.add(key)
    questions.push(q)
  }
  while (questions.length < count) questions.push(makeQuestion(table))
  return questions
}

function speakPhrase(table: number, step: number, lang: Lang) {
  if (lang === 'hi') return `${table} ${HINDI_TIMES[step]} ${table * step}`
  return `${table} ${TIMES_WORDS[step]} are ${table * step}`
}

function pickVoice(lang: 'en' | 'hi') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return undefined
  const voices = window.speechSynthesis.getVoices()
  if (!voices.length) return undefined
  const langPrefix = lang === 'hi' ? 'hi' : 'en'
  const langVoices = voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix))
  const pool = langVoices.length ? langVoices : voices
  const preferred = pool.find((v) => /female|zira|samantha|karen|veena|lekha|google.*(female|india|hindi|english)/i.test(v.name))
  return preferred || pool[0]
}

let speakToken = 0
function cancelSpeech() {
  speakToken += 1
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel()
}

function playMelodyCue() {
  if (typeof window === 'undefined') return
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AudioCtx) return
  try {
    const ctx = new AudioCtx()
    const notes = [523.25, 659.25, 783.99, 659.25]
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      osc.connect(gain)
      gain.connect(ctx.destination)
      const start = ctx.currentTime + i * 0.13
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(0.18, start + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22)
      osc.start(start)
      osc.stop(start + 0.24)
    })
    window.setTimeout(() => { void ctx.close() }, 900)
  } catch { /* ignore */ }
}

function playChime(success: boolean) {
  if (typeof window === 'undefined') return
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AudioCtx) return
  try {
    const ctx = new AudioCtx()
    const notes = success ? [523.25, 659.25, 783.99] : [330, 220]
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = success ? 'sine' : 'square'
      osc.frequency.value = freq
      osc.connect(gain); gain.connect(ctx.destination)
      const start = ctx.currentTime + i * 0.1
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(success ? 0.18 : 0.08, start + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.25)
      osc.start(start); osc.stop(start + 0.26)
    })
    window.setTimeout(() => { void ctx.close() }, 500)
  } catch { /* ignore */ }
}

function speakSingSong(table: number, step: number, lang: Lang) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  cancelSpeech()
  const token = speakToken
  playMelodyCue()

  const factLang: 'en' | 'hi' = lang === 'hi' ? 'hi' : 'en'
  const phrase = speakPhrase(table, step, factLang)
  const parts = factLang === 'hi'
    ? [String(table), HINDI_TIMES[step], String(table * step)]
    : [String(table), TIMES_WORDS[step], 'are', String(table * step)]

  let delay = 450
  parts.forEach((part, i) => {
    const u = new SpeechSynthesisUtterance(part)
    u.lang = factLang === 'hi' ? 'hi-IN' : 'en-IN'
    u.rate = 0.72
    u.pitch = [1.25, 1.45, 1.3, 1.55][i % 4]
    u.volume = 1
    const voice = pickVoice(factLang)
    if (voice) u.voice = voice
    window.setTimeout(() => {
      if (token !== speakToken) return
      window.speechSynthesis.speak(u)
    }, delay)
    delay += 520
  })

  const full = new SpeechSynthesisUtterance(phrase)
  full.lang = factLang === 'hi' ? 'hi-IN' : 'en-IN'
  full.rate = 0.8
  full.pitch = 1.35
  const voice = pickVoice(factLang)
  if (voice) full.voice = voice
  window.setTimeout(() => {
    if (token !== speakToken) return
    window.speechSynthesis.speak(full)
  }, delay + 150)
}

function speakListenRepeat(table: number, step: number, lang: Lang) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  cancelSpeech()
  const token = speakToken
  playMelodyCue()

  const factLang: 'en' | 'hi' = lang === 'hi' ? 'hi' : 'en'
  const promptLang: 'en' | 'hi' = lang === 'en' ? 'en' : 'hi'
  const t = UI[lang]
  const fact = speakPhrase(table, step, factLang)

  const parts: { text: string; lang: 'en' | 'hi' }[] = [
    { text: t.listenRepeatPrompt, lang: promptLang },
    { text: fact, lang: factLang },
    { text: t.nowYouSay, lang: promptLang },
  ]

  let delay = 450
  parts.forEach((p) => {
    const u = new SpeechSynthesisUtterance(p.text)
    u.lang = p.lang === 'hi' ? 'hi-IN' : 'en-IN'
    u.rate = 0.82
    u.pitch = 1.3
    const voice = pickVoice(p.lang)
    if (voice) u.voice = voice
    window.setTimeout(() => {
      if (token !== speakToken) return
      window.speechSynthesis.speak(u)
    }, delay)
    delay += 900
  })
}
function getSpeechRecognition(): (new () => any) | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any }
  return w.SpeechRecognition || w.webkitSpeechRecognition || null
}

function extractNumbers(text: string): number[] {
  const lower = text.toLowerCase()
  const wordMap: Record<string, number> = {
    zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
    eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20,
    thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100,
    ek: 1, do: 2, teen: 3, tin: 3, char: 4, chaar: 4, paanch: 5, panch: 5, chhe: 6, chhah: 6, saat: 7, sat: 7, aath: 8, ath: 8, nau: 9, das: 10,
    ekam: 1, duni: 2, dooni: 2, tiya: 3, chauke: 4, choke: 4, panche: 5, panje: 5, chhakke: 6, chhake: 6, satte: 7, satta: 7, atthe: 8, athe: 8, navam: 9, nava: 9, navan: 9, dasam: 10, daha: 10,
  }
  const nums: number[] = []
  const digitMatches = lower.match(/\d+/g)
  if (digitMatches) digitMatches.forEach((d) => nums.push(Number(d)))
  const tokens = lower.replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean)
  for (const tok of tokens) {
    if (wordMap[tok] !== undefined) nums.push(wordMap[tok])
  }
  return nums
}

function reciteMatches(table: number, step: number, heard: string): boolean {
  const nums = extractNumbers(heard)
  if (nums.length === 0) return false
  const answer = table * step
  if (!nums.includes(answer)) return false
  if (nums.length === 1) {
    return answer >= 10 || heard.trim().length < 8
  }
  return true
}

function resultMessage(score: number, total: number): { title: string; note: string; emoji: string } {
  const pct = score / total
  if (pct === 1) return { title: 'Table Master!', note: 'Perfect score! You really know this table!', emoji: '🏆' }
  if (pct >= 0.8) return { title: 'Amazing!', note: 'You know this table really well. Keep it up!', emoji: '🌟' }
  if (pct >= 0.6) return { title: 'Great job!', note: 'Nice work! A little more practice and you will be perfect.', emoji: '🎉' }
  if (pct >= 0.4) return { title: 'Good try!', note: 'You are learning! Practice a bit more and try again.', emoji: '💪' }
  return { title: 'Keep going!', note: "Don't give up. Try Learn mode first, then come back!", emoji: '🌱' }
}

/* ---------- Fruit Slice Game helpers ---------- */
type Difficulty = 'easy' | 'medium' | 'hard'
type Fruit = { value: number; fruit: string; x: number; y: number; rot: number; drift: number }

const FRUITS = ['🍎', '🍊', '🍉', '🍇', '🍓', '🍍', '🥝', '🍑']
const MASCOTS = ['🦊', '🐼', '🐯', '🐵', '🦁']

function difficultyInfo(d: Difficulty) {
  if (d === 'easy') return { lives: 5, time: 0, questions: 10, hint: true, label: 'Easy', desc: 'Slow & friendly. Hints on, no timer.', speed: 1 }
  if (d === 'medium') return { lives: 3, time: 12, questions: 10, hint: false, label: 'Medium', desc: 'Faster fruits! 12 seconds per round.', speed: 1.4 }
  return { lives: 3, time: 7, questions: 12, hint: false, label: 'Hard', desc: 'Super fast! Mixed tables. Test your memory.', speed: 1.8 }
}

function layoutFruits(options: number[]): Fruit[] {
  const fruits = shuffle([...FRUITS]).slice(0, 4)
  const slots = shuffle([
    { x: 12, y: 18 }, { x: 58, y: 10 }, { x: 18, y: 58 }, { x: 60, y: 55 },
  ])
  return options.map((value, i) => ({
    value,
    fruit: fruits[i % fruits.length],
    x: slots[i].x + rand(-4, 4),
    y: slots[i].y + rand(-4, 4),
    rot: rand(-18, 18),
    drift: rand(0, 10) / 10,
  }))
}

function playSlice() {
  if (typeof window === 'undefined') return
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AudioCtx) return
  try {
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(900, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.08)
    osc.connect(gain); gain.connect(ctx.destination)
    gain.gain.setValueAtTime(0.12, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.1)
    osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.1)
    window.setTimeout(() => { void ctx.close() }, 200)
  } catch { /* ignore */ }
}

let musicCtx: AudioContext | null = null
let musicTimer: number | null = null
let musicOn = false
let musicMuted = false
const MUSIC_NOTES = [392, 440, 494, 523, 494, 440, 392, 330, 392, 440, 392, 330, 349, 392, 440, 392]
function startMusic() {
  if (typeof window === 'undefined' || musicMuted) return
  if (musicOn) return
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AudioCtx) return
  try {
    musicCtx = new AudioCtx()
    musicOn = true
    let i = 0
    const tick = () => {
      if (!musicCtx || !musicOn) return
      const freq = MUSIC_NOTES[i % MUSIC_NOTES.length]
      i++
      const osc = musicCtx.createOscillator()
      const gain = musicCtx.createGain()
      osc.type = 'triangle'
      osc.frequency.value = freq
      osc.connect(gain); gain.connect(musicCtx.destination)
      const now = musicCtx.currentTime
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.exponentialRampToValueAtTime(0.035, now + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22)
      osc.start(now); osc.stop(now + 0.24)
    }
    tick()
    musicTimer = window.setInterval(tick, 260)
  } catch { /* ignore */ }
}
function stopMusic() {
  musicOn = false
  if (musicTimer !== null) { window.clearInterval(musicTimer); musicTimer = null }
  if (musicCtx) { void musicCtx.close().catch(() => {}); musicCtx = null }
}
function toggleMusicMuted() {
  musicMuted = !musicMuted
  if (musicMuted) stopMusic(); else startMusic()
  return musicMuted
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [selectedTable, setSelectedTable] = useState<number>(2)
  const [lang, setLang] = useState<Lang>('en')
  const t = UI[lang]

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    const load = () => window.speechSynthesis.getVoices()
    load()
    window.speechSynthesis.addEventListener('voiceschanged', load)
    return () => window.speechSynthesis.removeEventListener('voiceschanged', load)
  }, [])

  // Learn state
  const [learnStep, setLearnStep] = useState(1)
  const [learnPhase, setLearnPhase] = useState<'show' | 'check'>('show')
  const [learnCheckQ, setLearnCheckQ] = useState<Question | null>(null)
  const [learnCheckAnswer, setLearnCheckAnswer] = useState<number | null>(null)
  const [learnStars, setLearnStars] = useState(0)

  // Recite state
  const [reciteStep, setReciteStep] = useState(1)
  const [reciteStatus, setReciteStatus] = useState<'idle' | 'speaking' | 'listening' | 'correct' | 'wrong' | 'unsupported'>('idle')
  const [reciteHeard, setReciteHeard] = useState('')
  const [reciteMessage, setReciteMessage] = useState('')

  // Practice state
  const [practiceQ, setPracticeQ] = useState<Question | null>(null)
  const [practiceAnswer, setPracticeAnswer] = useState<number | null>(null)
  const [practiceScore, setPracticeScore] = useState(0)
  const [practiceCount, setPracticeCount] = useState(0)

  // Quiz state
  const [quizQuestions, setQuizQuestions] = useState<Question[]>([])
  const [quizIndex, setQuizIndex] = useState(0)
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null)
  const [quizAnswers, setQuizAnswers] = useState<(number | null)[]>([])
  const [quizScore, setQuizScore] = useState(0)

  // Chart state
  const [chartTable, setChartTable] = useState(2)

  // Fruit game state
  const [gameDifficulty, setGameDifficulty] = useState<Difficulty>('easy')
  const [gameQuestions, setGameQuestions] = useState<Question[]>([])
  const [gameQIndex, setGameQIndex] = useState(0)
  const [gameFruits, setGameFruits] = useState<Fruit[]>([])
  const [gameScore, setGameScore] = useState(0)
  const [gameStreak, setGameStreak] = useState(0)
  const [gameBestStreak, setGameBestStreak] = useState(0)
  const [gameLives, setGameLives] = useState(3)
  const [gamePicked, setGamePicked] = useState<number | null>(null)
  const [gameRevealed, setGameRevealed] = useState(false)
  const [gameAnswers, setGameAnswers] = useState<(number | null)[]>([])
  const [gameWon, setGameWon] = useState(false)
  const [gameTimeLeft, setGameTimeLeft] = useState(0)
  const [gameSplat, setGameSplat] = useState<{ value: number; good: boolean } | null>(null)
  const [gameRoundKey, setGameRoundKey] = useState(0)
  const [gameMuted, setGameMuted] = useState(false)
  const [gameMascot] = useState(() => MASCOTS[rand(0, MASCOTS.length - 1)])
  const [resultMode, setResultMode] = useState<'quiz' | 'game'>('quiz')

  const gameTimerRef = useRef<number | null>(null)
  const gameTimerArmedRef = useRef(false)
  const gameLivesRef = useRef(3)
  const gameAutoNextRef = useRef<number | null>(null)
  const gameNextRoundRef = useRef<() => void>(() => {})
  const gameStateRef = useRef({ qIndex: 0, questions: [] as Question[], difficulty: 'easy' as Difficulty, selectedTable: 2, screen: 'home' as Screen })

  const gDiff = difficultyInfo(gameDifficulty)
  const gQ = gameQuestions[gameQIndex]
  const tableLabel = selectedTable === 0 ? 'Mixed (2-10)' : `${selectedTable} times table`

  function stopSpeech() { cancelSpeech() }

  function startLearn(table: number) {
    stopSpeech()
    const tTable = table === 0 ? 2 : table
    setSelectedTable(tTable)
    setLearnStep(1)
    setLearnPhase('show')
    setLearnCheckQ(null)
    setLearnCheckAnswer(null)
    setLearnStars(0)
    setScreen('learn')
  }

  function startRecite(table: number) {
    stopSpeech()
    const tTable = table === 0 ? 2 : table
    setSelectedTable(tTable)
    setReciteStep(1)
    setReciteStatus('idle')
    setReciteHeard('')
    setReciteMessage('')
    setScreen('recite')
  }

  function speakReciteLine(step: number, tableNum?: number) {
    const tTable = tableNum ?? selectedTable
    const factLang: 'en' | 'hi' = lang === 'hi' ? 'hi' : 'en'
    const phrase = speakPhrase(tTable, step, factLang)
    setReciteStatus('speaking')
    setReciteMessage(lang === 'hi' ? 'सुनो...' : 'Listen...')
    cancelSpeech()
    playMelodyCue()
    const u = new SpeechSynthesisUtterance(phrase)
    u.lang = factLang === 'hi' ? 'hi-IN' : 'en-IN'
    u.rate = 0.75
    u.pitch = 1.3
    const voice = pickVoice(factLang)
    if (voice) u.voice = voice
    u.onend = () => {
      setReciteStatus('idle')
      setReciteMessage(lang === 'hi' ? 'अब तुम बोलो!' : 'Now you say it!')
    }
    window.setTimeout(() => window.speechSynthesis.speak(u), 450)
  }

  function listenRecite() {
    const SR = getSpeechRecognition()
    if (!SR) {
      setReciteStatus('unsupported')
      setReciteMessage(lang === 'hi'
        ? 'इस ब्राउज़र में माइक से सुनने की सुविधा नहीं है। Chrome इस्तेमाल करें।'
        : 'Speech recognition is not supported in this browser. Please try Chrome.')
      return
    }
    const recognition = new SR()
    const factLang: 'en' | 'hi' = lang === 'hi' ? 'hi' : 'en'
    recognition.lang = factLang === 'hi' ? 'hi-IN' : 'en-IN'
    recognition.interimResults = false
    recognition.maxAlternatives = 3
    setReciteStatus('listening')
    setReciteHeard('')
    setReciteMessage(lang === 'hi' ? 'सुन रहा हूँ... बोलो!' : 'Listening... say it now!')

    recognition.onresult = (event: any) => {
      const transcripts: string[] = []
      for (let i = 0; i < event.results.length; i++) {
        for (let j = 0; j < event.results[i].length; j++) {
          transcripts.push(event.results[i][j].transcript)
        }
      }
      const heard = transcripts[0] || ''
      setReciteHeard(heard)
      const ok = transcripts.some((tr) => reciteMatches(selectedTable, reciteStep, tr))
      if (ok) {
        setReciteStatus('correct')
        setReciteMessage(lang === 'hi' ? 'शाबाश! सही बोला!' : 'Great! You said it right!')
        playChime(true)
      } else {
        setReciteStatus('wrong')
        setReciteMessage(lang === 'hi' ? 'फिर से कोशिश करो। वही लाइन दोहराओ।' : 'Try again. Repeat the same line.')
        playChime(false)
      }
    }
    recognition.onerror = () => {
      setReciteStatus('wrong')
      setReciteMessage(lang === 'hi' ? 'आवाज़ साफ़ नहीं आई। फिर से बोलो।' : "I couldn't hear clearly. Please try again.")
    }
    recognition.onend = () => {
      setReciteStatus((s) => (s === 'listening' ? 'wrong' : s))
    }
    try { recognition.start() } catch {
      setReciteStatus('unsupported')
      setReciteMessage('Could not start microphone. Please allow mic access.')
    }
  }

  function nextReciteStep() {
    stopSpeech()
    if (reciteStep >= 10) { setScreen('home'); return }
    const next = reciteStep + 1
    setReciteStep(next)
    setReciteStatus('idle')
    setReciteHeard('')
    setReciteMessage('')
  }

  function retryRecite() {
    setReciteHeard('')
    setReciteStatus('idle')
    setReciteMessage('')
    speakReciteLine(reciteStep)
  }

  function startPractice(table: number) {
    stopSpeech()
    const tTable = table === 0 ? 0 : table
    setSelectedTable(tTable)
    setPracticeQ(makeQuestion(tTable))
    setPracticeAnswer(null)
    setPracticeScore(0)
    setPracticeCount(0)
    setScreen('practice')
  }

  function answerPractice(value: number) {
    if (!practiceQ || practiceAnswer !== null) return
    setPracticeAnswer(value)
    const correct = value === practiceQ.answer
    if (correct) setPracticeScore((s) => s + 1)
    setPracticeCount((c) => c + 1)
    playChime(correct)
  }

  function nextPractice() {
    setPracticeQ(makeQuestion(selectedTable))
    setPracticeAnswer(null)
  }

  function startQuiz(table: number) {
    stopSpeech()
    const tTable = table === 0 ? 0 : table
    setSelectedTable(tTable)
    const qs = makeQuiz(tTable, 10)
    setQuizQuestions(qs)
    setQuizIndex(0)
    setQuizAnswer(null)
    setQuizAnswers(Array(qs.length).fill(null))
    setQuizScore(0)
    setScreen('quiz')
  }

  function answerQuiz(value: number) {
    if (quizAnswer !== null) return
    const q = quizQuestions[quizIndex]
    const correct = value === q.answer
    setQuizAnswer(value)
    setQuizAnswers((prev) => { const next = [...prev]; next[quizIndex] = value; return next })
    if (correct) setQuizScore((s) => s + 1)
    playChime(correct)
  }

  function nextQuiz() {
    if (quizIndex + 1 >= quizQuestions.length) { setResultMode('quiz'); setScreen('result'); return }
    setQuizIndex((i) => i + 1)
    setQuizAnswer(null)
  }

  function openChart(table: number) {
    stopSpeech()
    setChartTable(table)
    setScreen('chart')
  }

  function startLearnCheck() {
    const q = makeQuestion(selectedTable, learnStep)
    // make sure it's the same fact
    q.a = selectedTable
    q.b = learnStep
    q.answer = selectedTable * learnStep
    q.options = makeOptions(q.answer, q.a, q.b)
    setLearnCheckQ(q)
    setLearnCheckAnswer(null)
    setLearnPhase('check')
  }

  function answerLearnCheck(value: number) {
    if (!learnCheckQ || learnCheckAnswer !== null) return
    setLearnCheckAnswer(value)
    const correct = value === learnCheckQ.answer
    if (correct) setLearnStars((s) => s + 1)
    playChime(correct)
  }

  function nextLearnStep() {
    if (learnStep >= 10) { setScreen('home'); return }
    setLearnStep((s) => s + 1)
    setLearnPhase('show')
    setLearnCheckQ(null)
    setLearnCheckAnswer(null)
  }

  // ---------- Fruit game logic ----------
  const clearGameTimer = useCallback(() => {
    if (gameTimerRef.current !== null) { window.clearInterval(gameTimerRef.current); gameTimerRef.current = null }
  }, [])
  const clearGameAutoNext = useCallback(() => {
    if (gameAutoNextRef.current !== null) { window.clearTimeout(gameAutoNextRef.current); gameAutoNextRef.current = null }
  }, [])

  useEffect(() => () => { clearGameTimer(); clearGameAutoNext(); cancelSpeech(); stopMusic() }, [clearGameTimer, clearGameAutoNext])

  const spawnGameRound = useCallback((question: Question) => {
    setGameFruits(layoutFruits(question.options))
    setGamePicked(null)
    setGameRevealed(false)
    setGameSplat(null)
    setGameRoundKey((k) => k + 1)
  }, [])

  function startFruitGame(overrideDifficulty?: Difficulty, overrideTable?: number) {
    setResultMode('game')
    clearGameTimer(); clearGameAutoNext(); cancelSpeech(); startMusic()
    const d = overrideDifficulty ?? gameDifficulty
    const t = overrideTable ?? selectedTable
    const info = difficultyInfo(d)
    const tableForGame = d === 'hard' ? 0 : (t === 0 ? 0 : t)
    const qs = makeQuiz(tableForGame, info.questions)
    setGameDifficulty(d)
    if (overrideTable !== undefined) setSelectedTable(overrideTable)
    setGameQuestions(qs)
    setGameQIndex(0)
    setGameScore(0); setGameStreak(0); setGameBestStreak(0)
    setGameLives(info.lives); gameLivesRef.current = info.lives
    setGameAnswers(Array(qs.length).fill(null))
    setGameWon(false)
    setGameTimeLeft(info.time)
    spawnGameRound(qs[0])
    setScreen('game')
  }

  gameStateRef.current = { qIndex: gameQIndex, questions: gameQuestions, difficulty: gameDifficulty, selectedTable, screen }

  useEffect(() => {
    clearGameTimer()
    gameTimerArmedRef.current = false
    if (screen !== 'game' || gameRevealed || gDiff.time <= 0) return
    setGameTimeLeft(gDiff.time)
    gameTimerArmedRef.current = true
    gameTimerRef.current = window.setInterval(() => {
      setGameTimeLeft((t) => (t <= 1 ? 0 : t - 1))
    }, 1000)
    return clearGameTimer
  }, [screen, gameQIndex, gameRevealed, gameDifficulty, clearGameTimer, gDiff.time])

  useEffect(() => {
    if (screen !== 'game') return
    if (gDiff.time <= 0) return
    if (gameRevealed) return
    if (gameTimeLeft !== 0) return
    if (!gameTimerArmedRef.current) return
    gameTimerArmedRef.current = false
    clearGameTimer()
    setGamePicked(-1)
    setGameRevealed(true)
    setGameStreak(0)
    gameLivesRef.current = Math.max(0, gameLivesRef.current - 1)
    setGameLives(gameLivesRef.current)
    setGameAnswers((prev) => { const next = [...prev]; next[gameQIndex] = -1; return next })
    playChime(false)
  }, [gameTimeLeft, screen, gameRevealed, gameDifficulty, clearGameTimer, gDiff.time, gameQIndex])

  function handleGameSlice(value: number) {
    if (gameRevealed || !gQ) return
    gameTimerArmedRef.current = false
    clearGameTimer(); clearGameAutoNext()
    playSlice()
    const correct = value === gQ.answer
    setGamePicked(value)
    setGameRevealed(true)
    setGameSplat({ value, good: correct })
    setGameAnswers((prev) => { const next = [...prev]; next[gameQIndex] = value; return next })
    if (correct) {
      const ns = gameStreak + 1
      setGameScore((s) => s + 1)
      setGameStreak(ns)
      setGameBestStreak((b) => Math.max(b, ns))
      window.setTimeout(() => playChime(true), 120)
      gameAutoNextRef.current = window.setTimeout(() => { gameAutoNextRef.current = null; gameNextRoundRef.current() }, 700)
    } else {
      setGameStreak(0)
      gameLivesRef.current = Math.max(0, gameLivesRef.current - 1)
      setGameLives(gameLivesRef.current)
      window.setTimeout(() => playChime(false), 120)
    }
  }

  function nextGameRound() {
    clearGameAutoNext()
    const s = gameStateRef.current
    const nextIndex = s.qIndex + 1
    const outOfLives = gameLivesRef.current <= 0
    const finished = nextIndex >= s.questions.length
    if (outOfLives) { setGameWon(false); setResultMode('game'); setScreen('result'); return }
    if (finished) { setGameWon(true); setResultMode('game'); setScreen('result'); return }
    setGameQIndex(nextIndex)
    spawnGameRound(s.questions[nextIndex])
    setGameTimeLeft(difficultyInfo(s.difficulty).time)
  }
  gameNextRoundRef.current = nextGameRound

  const gameTotal = gameQuestions.length || 1
  const gameProgressPct = gameQuestions.length > 0 ? ((gameQIndex + (gameRevealed ? 1 : 0)) / gameQuestions.length) * 100 : 0


  const quizQ = quizQuestions[quizIndex]
  const quizTotal = quizQuestions.length || 1
  const quizProgressPct = quizQuestions.length > 0 ? ((quizIndex + (quizAnswer !== null ? 1 : 0)) / quizQuestions.length) * 100 : 0
  const quizResult = resultMessage(quizScore, quizTotal)

  const activeTable = selectedTable === 0 ? 2 : selectedTable
  const learnEmoji = GROUP_EMOJIS[(activeTable - 1) % GROUP_EMOJIS.length]

  return (
    <div className="app">
      <header className="topbar">
        <button className="brand" onClick={() => { stopSpeech(); stopMusic(); setScreen('home') }} aria-label="Go to home">
          <span className="brand-icon" aria-hidden="true">✖️</span>
          <span className="brand-name">Times Tables Adventure</span>
        </button>
        <div className="topbar-actions">
          <div className="lang-toggle" aria-label="Language">
            <button className={`lang-btn ${lang === 'en' ? 'active' : ''}`} onClick={() => { stopSpeech(); setLang('en') }}>English</button>
            <button className={`lang-btn ${lang === 'hinglish' ? 'active' : ''}`} onClick={() => { stopSpeech(); setLang('hinglish') }}>Hinglish</button>
            <button className={`lang-btn ${lang === 'hi' ? 'active' : ''}`} onClick={() => { stopSpeech(); setLang('hi') }}>हिंदी</button>
          </div>
          {screen !== 'home' && (
            <button className="ghost-btn" onClick={() => { stopSpeech(); clearGameTimer(); clearGameAutoNext(); stopMusic(); setScreen('home') }}>← Home</button>
          )}
        </div>
      </header>

      <main className="main">
        {screen === 'home' && (
          <div className="home">
            <div className="hero-card">
              <p className="eyebrow">Learn • Practice • Play</p>
              <h1>Times Tables Adventure!</h1>
              <p className="lead">Learn multiplication tables in a fun, colourful way. Pick a table, listen, say it out loud, and play!</p>
              <div className="hero-badges">
                <span className="hero-badge">🌱 Learn step by step</span>
                <span className="hero-badge">🎤 Say it out loud</span>
                <span className="hero-badge">🎮 Fun game mode</span>
              </div>
            </div>

            <section className="panel">
              <div className="panel-header">
                <h2>1. Pick a table</h2>
                <p className="muted">Choose which table you want to learn (1 to 10).</p>
              </div>
              <div className="table-grid">
                {TABLES.map((n, i) => (
                  <button key={n} className={`table-btn color-${TABLE_COLORS[i]} ${selectedTable === n ? 'selected' : ''}`} onClick={() => setSelectedTable(n)} aria-pressed={selectedTable === n}>
                    <span className="table-btn-num">{n}</span>
                  </button>
                ))}
                <button className={`table-btn mixed color-mix ${selectedTable === 0 ? 'selected' : ''}`} onClick={() => setSelectedTable(0)} aria-pressed={selectedTable === 0}>Mixed</button>
              </div>
              <p className="selection-note">Selected: <strong>{selectedTable === 0 ? 'Mixed (2 to 10)' : `${selectedTable} times table`}</strong></p>
            </section>

            <section className="panel">
              <div className="panel-header">
                <h2>2. Choose how to learn</h2>
                <p className="muted">Start with Learn, then try Recite, Practice, Quiz, or the Game!</p>
              </div>
              <div className="mode-grid">
                <button className="mode-card" onClick={() => startLearn(selectedTable)}>
                  <span className="mode-icon" aria-hidden="true">🌱</span>
                  <span className="mode-title">Learn</span>
                  <span className="mode-desc">Learn the table step by step, with pictures and easy examples.</span>
                  <span className="mode-tag">Start here</span>
                </button>
                <button className="mode-card" onClick={() => startRecite(selectedTable)}>
                  <span className="mode-icon" aria-hidden="true">🎤</span>
                  <span className="mode-title">Recite full table</span>
                  <span className="mode-desc">Say the whole table out loud. The app listens and helps you repeat until it&apos;s right.</span>
                </button>
                <button className="mode-card" onClick={() => startPractice(selectedTable)}>
                  <span className="mode-icon" aria-hidden="true">🎯</span>
                  <span className="mode-title">Practice</span>
                  <span className="mode-desc">Try questions one by one with friendly hints.</span>
                </button>
                <button className="mode-card" onClick={() => startQuiz(selectedTable)}>
                  <span className="mode-icon" aria-hidden="true">🎉</span>
                  <span className="mode-title">Quiz</span>
                  <span className="mode-desc">A fun 10-question challenge. How many can you get?</span>
                </button>
                <button className="mode-card" onClick={() => openChart(selectedTable === 0 ? 2 : selectedTable)}>
                  <span className="mode-icon" aria-hidden="true">📊</span>
                  <span className="mode-title">Table chart</span>
                  <span className="mode-desc">See the full table at a glance.</span>
                </button>
                <button className="mode-card mode-card-game" onClick={() => startFruitGame('easy', selectedTable)}>
                  <span className="mode-icon" aria-hidden="true">🍉</span>
                  <span className="mode-title">Fruit Slice Game</span>
                  <span className="mode-desc">A fun bonus game! Slice the fruit with the right answer.</span>
                  <span className="mode-tag game-tag">Game mode</span>
                </button>
              </div>
            </section>
          </div>
        )}

        {screen === 'learn' && (
          <div className="game learn-screen">
            <div className="game-header">
              <div>
                <p className="eyebrow">Learn step by step</p>
                <h2>{activeTable} times table</h2>
              </div>
              <div className="stats">
                <div className="stat"><span className="stat-value">{learnStep}/10</span><span className="stat-label">Step</span></div>
                <div className="stat"><span className="stat-value">⭐ {learnStars}</span><span className="stat-label">Stars</span></div>
              </div>
            </div>
            <div className="progress" aria-label="Learn progress"><div className="progress-bar" style={{ width: `${(learnStep / 10) * 100}%` }} /></div>

            <div className="question-card learn-card">
              <p className="question-prompt">Step {learnStep} of 10</p>
              <p className="question">
                <span className="q-num">{activeTable}</span>
                <span className="q-op">×</span>
                <span className="q-num">{learnStep}</span>
                <span className="q-op">=</span>
                <span className="q-blank q-answer">{activeTable * learnStep}</span>
              </p>

              <div className="visual-groups" aria-label="Visual groups">
                {Array.from({ length: learnStep }, (_, i) => (
                  <div className="visual-group" key={i}>
                    <span className="visual-group-items">{Array.from({ length: activeTable }, () => learnEmoji).join(' ')}</span>
                    <span className="visual-group-label">{activeTable}</span>
                  </div>
                ))}
              </div>

              <div className="learn-math">
                <p className="learn-math-line">
                  <span className="learn-math-label">Count by {activeTable}s:</span>{' '}
                  {Array.from({ length: learnStep }, (_, i) => activeTable * (i + 1)).join(', ')}
                </p>
                <p className="learn-math-line">
                  <span className="learn-math-label">Add it up:</span>{' '}
                  {Array.from({ length: learnStep }, () => activeTable).join(' + ')} = <strong>{activeTable * learnStep}</strong>
                </p>
              </div>

              <div className="speak-card">
                <p className="speak-label">{t.speakLabel}</p>
                <p className="learn-say"><strong>{speakPhrase(activeTable, learnStep, lang === 'hi' ? 'hi' : 'en')}</strong></p>
                <div className="speak-actions">
                  <button className="speak-btn" onClick={() => speakSingSong(activeTable, learnStep, lang)} aria-label={t.hearIt}>{t.hearIt}</button>
                  <button className="speak-btn speak-btn-soft" onClick={() => speakListenRepeat(activeTable, learnStep, lang)} aria-label={t.listenRepeat}>{t.listenRepeat}</button>
                </div>
                <p className="speak-hint">{t.tip}</p>
              </div>

              {learnPhase === 'show' && (
                <div className="actions center">
                  <button className="primary-btn" onClick={startLearnCheck}>{t.quickCheck}</button>
                  {learnStep > 1 && <button className="secondary-btn" onClick={() => { stopSpeech(); setLearnStep((s) => s - 1); setLearnPhase('show'); setLearnCheckAnswer(null); }}>← Back</button>}
                </div>
              )}

              {learnPhase === 'check' && learnCheckQ && (
                <div className="learn-check">
                  <p className="learn-check-title">{t.quickCheck}</p>
                  <p className="learn-check-q">{t.whatIs} <strong>{lang === 'hi' ? `${learnCheckQ.a} ${HINDI_TIMES[learnCheckQ.b]}` : `${learnCheckQ.a} ${TIMES_WORDS[learnCheckQ.b]}`}</strong>?</p>
                  <p className="learn-check-sub">({learnCheckQ.a} × {learnCheckQ.b} = ?)</p>
                  <div className="options">
                    {learnCheckQ.options.map((opt) => {
                      const isPicked = learnCheckAnswer === opt
                      const isCorrect = opt === learnCheckQ.answer
                      const showCorrect = learnCheckAnswer !== null && isCorrect
                      const showWrong = learnCheckAnswer !== null && isPicked && !isCorrect
                      return (
                        <button key={opt} className={`option ${showCorrect ? 'correct' : ''} ${showWrong ? 'wrong' : ''}`} onClick={() => answerLearnCheck(opt)} disabled={learnCheckAnswer !== null}>
                          {opt}
                        </button>
                      )
                    })}
                  </div>
                  <div className={`feedback ${learnCheckAnswer === null ? '' : learnCheckAnswer === learnCheckQ.answer ? 'good' : 'bad'}`} aria-live="polite">
                    {learnCheckAnswer === null && <p className="feedback-message">{t.youCanDoIt}</p>}
                    {learnCheckAnswer !== null && learnCheckAnswer === learnCheckQ.answer && (
                      <p className="feedback-message">{t.yes} {speakPhrase(learnCheckQ.a, learnCheckQ.b, lang)}! 🌟</p>
                    )}
                    {learnCheckAnswer !== null && learnCheckAnswer !== learnCheckQ.answer && (
                      <>
                        <p className="feedback-message">{t.almost}</p>
                        <p className="feedback-answer">{t.sayIt} <strong>{speakPhrase(learnCheckQ.a, learnCheckQ.b, lang)}</strong></p>
                      </>
                    )}
                  </div>
                  {learnCheckAnswer !== null && (
                    <div className="actions center">
                      <button className="primary-btn" onClick={nextLearnStep}>{learnStep >= 10 ? 'Finish 🎉' : 'Next step →'}</button>
                      {learnCheckAnswer !== learnCheckQ.answer && <button className="secondary-btn" onClick={() => { setLearnPhase('show'); setLearnCheckAnswer(null); }}>Try again</button>}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {screen === 'recite' && (
          <div className="game recite-screen">
            <div className="game-header">
              <div>
                <p className="eyebrow">Recite full table</p>
                <h2>{selectedTable} times table</h2>
              </div>
              <div className="stats">
                <div className="stat"><span className="stat-value">{reciteStep}/10</span><span className="stat-label">Step</span></div>
              </div>
            </div>
            <div className="progress" aria-label="Recite progress"><div className="progress-bar" style={{ width: `${(reciteStep / 10) * 100}%` }} /></div>
            <div className="question-card recite-card">
              <p className="question-prompt">Step {reciteStep} of 10</p>
              <p className="question">
                <span className="q-num">{selectedTable}</span>
                <span className="q-op">×</span>
                <span className="q-num">{reciteStep}</span>
                <span className="q-op">=</span>
                <span className="q-blank q-answer">{selectedTable * reciteStep}</span>
              </p>
              <div className="speak-card">
                <p className="speak-label">{t.speakLabel}</p>
                <p className="learn-say"><strong>{speakPhrase(selectedTable, reciteStep, lang === 'hi' ? 'hi' : 'en')}</strong></p>
                <div className="speak-actions">
                  <button className="speak-btn" onClick={() => speakReciteLine(reciteStep)}>🔊 {lang === 'hi' ? 'सुनो' : 'Hear it'}</button>
                  <button className="speak-btn speak-btn-soft" onClick={listenRecite} disabled={reciteStatus === 'speaking' || reciteStatus === 'listening'}>
                    🎤 {reciteStatus === 'listening' ? (lang === 'hi' ? 'सुन रहा हूँ...' : 'Listening...') : (lang === 'hi' ? 'अब मुझे बोलो' : 'Now say it')}
                  </button>
                </div>
              </div>
              <div className={`feedback ${reciteStatus === 'correct' ? 'good' : reciteStatus === 'wrong' ? 'bad' : ''}`} aria-live="polite">
                <p className="feedback-message">{reciteMessage || (lang === 'hi' ? 'सुनो, फिर बोलो।' : 'Listen, then say it out loud.')}</p>
                {reciteHeard && <p className="feedback-answer">{lang === 'hi' ? 'तुमने बोला:' : 'You said:'} “{reciteHeard}”</p>}
              </div>
              <div className="actions center">
                {reciteStatus === 'correct' ? (
                  <button className="primary-btn" onClick={nextReciteStep}>{reciteStep >= 10 ? (lang === 'hi' ? 'खत्म! 🎉' : 'All done! 🎉') : (lang === 'hi' ? 'अगला →' : 'Next line →')}</button>
                ) : (
                  <button className="secondary-btn" onClick={retryRecite}>{lang === 'hi' ? 'फिर सुनें' : 'Hear again'}</button>
                )}
                <button className="secondary-btn" onClick={() => { stopSpeech(); setScreen('home') }}>{lang === 'hi' ? 'घर' : 'Home'}</button>
              </div>
              <p className="recite-tip">{lang === 'hi' ? 'सही बोलने पर ही अगली लाइन जाएगी। गलती हुई तो वही लाइन फिर बोली जाएगी।' : 'You move on only when you say it correctly. If you make a mistake, the same line is repeated.'}</p>
              {reciteStatus === 'unsupported' && <p className="recite-tip">Chrome / Edge with microphone permission works best.</p>}
            </div>
          </div>
        )}

        {screen === 'practice' && practiceQ && (
          <div className="game">
            <div className="game-header">
              <div>
                <p className="eyebrow">Practice</p>
                <h2>{tableLabel}</h2>
              </div>
              <div className="stats">
                <div className="stat"><span className="stat-value">{practiceScore}</span><span className="stat-label">Correct</span></div>
                <div className="stat"><span className="stat-value">{practiceCount}</span><span className="stat-label">Tried</span></div>
              </div>
            </div>
            <div className="question-card">
              <p className="question-prompt">What is...</p>
              <p className="question">
                <span className="q-num">{practiceQ.a}</span>
                <span className="q-op">×</span>
                <span className="q-num">{practiceQ.b}</span>
                <span className="q-op">=</span>
                <span className="q-blank">?</span>
              </p>
              <p className="hint-text">Hint: count by {practiceQ.a}s — {Array.from({ length: practiceQ.b }, (_, i) => practiceQ.a * (i + 1)).join(', ')}</p>
              <div className="options">
                {practiceQ.options.map((opt) => {
                  const isPicked = practiceAnswer === opt
                  const isCorrect = opt === practiceQ.answer
                  const showCorrect = practiceAnswer !== null && isCorrect
                  const showWrong = practiceAnswer !== null && isPicked && !isCorrect
                  return (
                    <button key={opt} className={`option ${showCorrect ? 'correct' : ''} ${showWrong ? 'wrong' : ''}`} onClick={() => answerPractice(opt)} disabled={practiceAnswer !== null}>{opt}</button>
                  )
                })}
              </div>
              <div className={`feedback ${practiceAnswer === null ? '' : practiceAnswer === practiceQ.answer ? 'good' : 'bad'}`} aria-live="polite">
                {practiceAnswer === null && <p className="feedback-message">Pick the answer you think is right. You can do it! 😊</p>}
                {practiceAnswer !== null && practiceAnswer === practiceQ.answer && <p className="feedback-message">Correct! {practiceQ.a} × {practiceQ.b} = {practiceQ.answer} 🎈</p>}
                {practiceAnswer !== null && practiceAnswer !== practiceQ.answer && (
                  <>
                    <p className="feedback-message">Not quite — but that&apos;s how we learn!</p>
                    <p className="feedback-answer">{t.sayIt} <strong>{speakPhrase(practiceQ.a, practiceQ.b, lang)}</strong> ({practiceQ.a} × {practiceQ.b} = {practiceQ.answer})</p>
                  </>
                )}
              </div>
              <div className="actions end">
                <button className="primary-btn" onClick={nextPractice} disabled={practiceAnswer === null}>Next question →</button>
              </div>
            </div>
          </div>
        )}

        {screen === 'quiz' && quizQ && (
          <div className="game">
            <div className="game-header">
              <div>
                <p className="eyebrow">Quiz</p>
                <h2>{tableLabel}</h2>
              </div>
              <div className="stats">
                <div className="stat"><span className="stat-value">{quizIndex + 1}/{quizTotal}</span><span className="stat-label">Question</span></div>
                <div className="stat"><span className="stat-value">{quizScore}</span><span className="stat-label">Score</span></div>
              </div>
            </div>
            <div className="progress" aria-label="Quiz progress"><div className="progress-bar" style={{ width: `${quizProgressPct}%` }} /></div>
            <div className="question-card">
              <p className="question-prompt">Question {quizIndex + 1} of {quizTotal}</p>
              <p className="question">
                <span className="q-num">{quizQ.a}</span>
                <span className="q-op">×</span>
                <span className="q-num">{quizQ.b}</span>
                <span className="q-op">=</span>
                <span className="q-blank">?</span>
              </p>
              <div className="options">
                {quizQ.options.map((opt) => {
                  const isPicked = quizAnswer === opt
                  const isCorrect = opt === quizQ.answer
                  const showCorrect = quizAnswer !== null && isCorrect
                  const showWrong = quizAnswer !== null && isPicked && !isCorrect
                  return (
                    <button key={opt} className={`option ${showCorrect ? 'correct' : ''} ${showWrong ? 'wrong' : ''}`} onClick={() => answerQuiz(opt)} disabled={quizAnswer !== null}>{opt}</button>
                  )
                })}
              </div>
              <div className={`feedback ${quizAnswer === null ? '' : quizAnswer === quizQ.answer ? 'good' : 'bad'}`} aria-live="polite">
                {quizAnswer === null && <p className="feedback-message">Choose the right answer!</p>}
                {quizAnswer !== null && quizAnswer === quizQ.answer && <p className="feedback-message">That&apos;s right! 🌟</p>}
                {quizAnswer !== null && quizAnswer !== quizQ.answer && (
                  <>
                    <p className="feedback-message">Good try!</p>
                    <p className="feedback-answer">{t.sayIt} <strong>{speakPhrase(quizQ.a, quizQ.b, lang)}</strong></p>
                  </>
                )}
              </div>
              <div className="actions end">
                <button className="primary-btn" onClick={nextQuiz} disabled={quizAnswer === null}>
                  {quizIndex + 1 >= quizQuestions.length ? 'See results →' : 'Next question →'}
                </button>
              </div>
            </div>
          </div>
        )}

        {screen === 'chart' && (
          <div className="chart-screen">
            <div className="chart-header">
              <div>
                <p className="eyebrow">Table chart</p>
                <h2>{chartTable} times table</h2>
              </div>
              <button className="primary-btn" onClick={() => startLearn(chartTable)}>Learn this table →</button>
            </div>
            <div className="chart-picker">
              {TABLES.map((n, i) => (
                <button key={n} className={`chart-pick color-${TABLE_COLORS[i]} ${chartTable === n ? 'selected' : ''}`} onClick={() => setChartTable(n)}>{n}</button>
              ))}
            </div>
            <div className="chart-card">
              <ul className="chart-list">
                {Array.from({ length: 10 }, (_, i) => i + 1).map((b) => (
                  <li key={b} className="chart-row">
                    <span className="chart-a">{chartTable}</span>
                    <span className="chart-op">×</span>
                    <span className="chart-b">{b}</span>
                    <span className="chart-eq">=</span>
                    <span className="chart-ans">{chartTable * b}</span>
                    <span className="chart-say">{speakPhrase(chartTable, b, 'en')}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {screen === 'game' && gQ && (
          <div className="game play-screen">
            <div className="game-hud">
              <div className="hud-left">
                <div className="hud-item hud-score"><span className="hud-label">Score</span><span className="hud-value">{gameScore}</span></div>
                <div className="hud-item hud-streak"><span className="hud-label">Streak</span><span className="hud-value">{gameStreak > 0 ? `🔥 ${gameStreak}` : '0'}</span></div>
              </div>
              <div className="hud-center">
                <div className="mission-badge">
                  <span className="mission-mascot" aria-hidden="true">{gameMascot}</span>
                  <span className="mission-text">{difficultyInfo(gameDifficulty).label} Mode</span>
                </div>
              </div>
              <div className="hud-right">
                <div className="hud-item hud-lives">
                  <span className="hud-label">Lives</span>
                  <span className="hud-value lives-hearts" aria-label={`${gameLives} lives left`}>
                    {Array.from({ length: gDiff.lives }, (_, i) => (
                      <span key={i} className={i < gameLives ? 'heart on' : 'heart off'}>{i < gameLives ? '❤️' : '🤍'}</span>
                    ))}
                  </span>
                </div>
              </div>
            </div>

            <div className="game-meta-row">
              <span className="meta-pill">{gameDifficulty === 'hard' || selectedTable === 0 ? 'Mixed tables' : `${selectedTable} times table`}</span>
              <span className="meta-pill">Question {gameQIndex + 1} / {gameQuestions.length}</span>
              {gDiff.time > 0 && <span className={`meta-pill timer-pill ${gameTimeLeft <= 3 && !gameRevealed ? 'timer-danger' : ''}`}>⏱ {gameTimeLeft}s</span>}
              <button className="meta-pill music-pill" onClick={() => { const m = toggleMusicMuted(); setGameMuted(m) }}>{gameMuted ? '🔇 Music' : '🎵 Music'}</button>
            </div>

            <div className="progress" aria-label="Progress"><div className="progress-bar" style={{ width: `${gameProgressPct}%` }} /></div>

            <div className={`question-card game-card ${gameRevealed ? (gamePicked === gQ.answer ? 'card-correct' : 'card-wrong') : ''}`}>
              <p className="question-prompt">{gameMascot} says: Slice the right fruit!</p>
              <p className="question question-game">
                <span className="q-num">{gQ.a}</span>
                <span className="q-op">×</span>
                <span className="q-num">{gQ.b}</span>
                <span className="q-op">=</span>
                <span className="q-blank">?</span>
              </p>

              {(gDiff.hint) && !gameRevealed && (
                <div className="hint-box">
                  <p className="hint-title">💡 Hint</p>
                  <p className="hint-text">Count by {gQ.a}s: {Array.from({ length: gQ.b }, (_, i) => gQ.a * (i + 1)).join(', ')}</p>
                </div>
              )}

              <div className="arena" aria-label="Fruit slicing area">
                <div className="arena-bg" aria-hidden="true">
                  <span className="arena-cloud cloud-a">☁️</span>
                  <span className="arena-cloud cloud-b">☁️</span>
                  <span className="arena-cloud cloud-c">🌈</span>
                </div>
                {gameFruits.map((f) => {
                  const isPicked = gamePicked === f.value
                  const isCorrect = f.value === gQ.answer
                  const showCorrect = gameRevealed && isCorrect
                  const showWrong = gameRevealed && isPicked && !isCorrect
                  const dim = gameRevealed && !isCorrect && !isPicked
                  return (
                    <button
                      key={`${gameRoundKey}-${f.value}-${f.fruit}`}
                      className={`fruit ${showCorrect ? 'correct' : ''} ${showWrong ? 'wrong' : ''} ${dim ? 'dim' : ''} ${gameSplat?.value === f.value ? 'sliced' : ''}`}
                      style={{ left: `${f.x}%`, top: `${f.y}%`, transform: `rotate(${f.rot}deg)`, animationDelay: `${f.drift}s` }}
                      onClick={() => handleGameSlice(f.value)}
                      disabled={gameRevealed}
                      aria-label={`Slice fruit ${f.value}`}
                    >
                      <span className="fruit-emoji" aria-hidden="true">{f.fruit}</span>
                      <span className="fruit-value">{f.value}</span>
                      {gameSplat?.value === f.value && <span className="slice-line" aria-hidden="true" />}
                      {showCorrect && <span className="fruit-splat" aria-hidden="true">💥</span>}
                      {showWrong && <span className="fruit-splat" aria-hidden="true">💦</span>}
                    </button>
                  )
                })}
              </div>

              <div className={`feedback ${!gameRevealed ? '' : gamePicked === gQ.answer ? 'good' : 'bad'}`} aria-live="polite">
                {!gameRevealed && <p className="feedback-message">{gDiff.time > 0 ? 'Quick! Slice the correct fruit before time runs out!' : 'Slice the correct fruit!'}</p>}
                {gameRevealed && gamePicked === gQ.answer && <p className="feedback-message">{gameStreak >= 3 ? `Combo x${gameStreak}! Amazing slicing! 🔥` : 'Sliced! Correct! 🎉'}</p>}
                {gameRevealed && gamePicked !== gQ.answer && (
                  <>
                    <p className="feedback-message">{gamePicked === -1 ? "Time's up!" : 'Oops! Wrong fruit.'}</p>
                    <p className="feedback-answer">The answer is <strong>{gQ.a} × {gQ.b} = {gQ.answer}</strong></p>
                  </>
                )}
              </div>

              <div className="actions end">
                {gameRevealed && gamePicked !== gQ.answer && (
                  <button className="primary-btn" onClick={nextGameRound}>
                    {(gameLivesRef.current <= 0) ? 'See results →' : (gameQIndex + 1 >= gameQuestions.length ? 'See results →' : 'Next fruit →')}
                  </button>
                )}
                {gameRevealed && gamePicked === gQ.answer && <p className="auto-next-note">Next fruit coming... 🍓</p>}
                {!gameRevealed && <p className="auto-next-note">Tap / click the correct fruit!</p>}
              </div>
            </div>

            <div className="learn-skip">
              <button className="ghost-btn" onClick={() => { clearGameTimer(); clearGameAutoNext(); stopMusic(); startLearn(selectedTable === 0 ? 2 : selectedTable); }}>
                Want to learn first? Go to Learn mode →
              </button>
            </div>
          </div>
        )}

        {screen === 'result' && resultMode === 'quiz' && (
          <div className="result">
            <div className="result-card">
              <p className="result-emoji" aria-hidden="true">{quizResult.emoji}</p>
              <p className="eyebrow">Quiz complete</p>
              <h2>{quizResult.title}</h2>
              <p className="result-score"><span className="result-score-big">{quizScore}</span><span className="result-score-of"> / {quizTotal}</span></p>
              <p className="lead">{quizResult.note}</p>
              <div className="result-breakdown">
                {quizQuestions.map((qq, i) => {
                  const user = quizAnswers[i]
                  const ok = user === qq.answer
                  return (
                    <div key={qq.id} className={`breakdown-row ${ok ? 'ok' : 'no'}`}>
                      <span className="breakdown-q">{qq.a} × {qq.b} = {qq.answer}</span>
                      <span className="breakdown-a">{ok ? '✓ Correct' : user === null ? '—' : `Your answer: ${user}`}</span>
                    </div>
                  )
                })}
              </div>
              <div className="actions center">
                <button className="secondary-btn" onClick={() => setScreen('home')}>Back to home</button>
                <button className="primary-btn" onClick={() => startQuiz(selectedTable)}>Play again</button>
              </div>
            </div>
          </div>
        )}

        {screen === 'result' && resultMode === 'game' && (
          <div className="result">
            <div className="result-card">
              <p className="result-emoji" aria-hidden="true">{gameWon ? '🏆' : '💪'}</p>
              <p className="eyebrow">{gameWon ? 'Round complete' : 'Game over'}</p>
              <h2>{gameWon ? 'Great slicing!' : 'Good try!'}</h2>
              <p className="result-score"><span className="result-score-big">{gameScore}</span><span className="result-score-of"> / {gameTotal}</span></p>
              <p className="lead">{gameWon ? 'You sliced through the tables! Keep practicing to get even faster.' : 'Don\'t give up. Try Learn mode, then come back and slice again!'}</p>
              <div className="result-stats">
                <div className="result-stat"><span className="result-stat-value">{gameScore}</span><span className="result-stat-label">Correct</span></div>
                <div className="result-stat"><span className="result-stat-value">{gameBestStreak}</span><span className="result-stat-label">Best combo</span></div>
                <div className="result-stat"><span className="result-stat-value">{difficultyInfo(gameDifficulty).label}</span><span className="result-stat-label">Mode</span></div>
              </div>
              <div className="result-breakdown">
                {gameQuestions.map((qq, i) => {
                  const user = gameAnswers[i]
                  const ok = user === qq.answer
                  return (
                    <div key={qq.id} className={`breakdown-row ${ok ? 'ok' : 'no'}`}>
                      <span className="breakdown-q">{qq.a} × {qq.b} = {qq.answer}</span>
                      <span className="breakdown-a">{ok ? '✓ Sliced!' : user === -1 ? '⏱ Missed' : user === null ? '—' : `You picked: ${user}`}</span>
                    </div>
                  )
                })}
              </div>
              <div className="actions center">
                <button className="secondary-btn" onClick={() => { stopMusic(); setScreen('home') }}>Back to home</button>
                <button className="secondary-btn" onClick={() => { stopMusic(); startLearn(selectedTable === 0 ? 2 : selectedTable) }}>Learn mode</button>
                <button className="primary-btn" onClick={() => startFruitGame(gameDifficulty, selectedTable)}>Play again</button>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="footer">
        <p>Made for young learners. Practice a little every day! 🌈</p>
      </footer>
    </div>
  )
}
