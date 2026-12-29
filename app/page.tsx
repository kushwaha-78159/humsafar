"use client";

import {
  ArrowDown,
  ArrowRight,
  CalendarDays,
  Camera,
  Check,
  ChevronDown,
  Download,
  Heart,
  Infinity as InfinityIcon,
  LockKeyhole,
  PenLine,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { ChangeEvent, CSSProperties, useEffect, useRef, useState } from "react";
import {
  defaultSettings,
  imageFileToDataUrl,
  isStoryBundle,
  loadStory,
  migrateLegacyHindiDefaults,
  Memory,
  saveStory,
  StoryBundle,
  StorySettings,
} from "./storage";

const heroArtwork = "/manus-storage/public/async-images/TMIsnzP5CUupY6BnsbNt9b/image-1.webp";
const letterArtwork = heroArtwork;
const limitPhotos = 16;
const celebrationPieces = Array.from({ length: 36 }, (_, index) => index);
const ambientHearts = Array.from({ length: 18 }, (_, index) => index);

function photoId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function parseDateOnly(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12);
  return date.getFullYear() === Number(match[1]) && date.getMonth() === Number(match[2]) - 1 && date.getDate() === Number(match[3]) ? date : null;
}

function formatDate(date: Date, options: Intl.DateTimeFormatOptions = { month: "long", day: "numeric", year: "numeric" }) {
  return new Intl.DateTimeFormat("en-US", options).format(date);
}

function addMonths(date: Date, amount: number) {
  const targetMonth = date.getMonth() + amount;
  const target = new Date(date.getFullYear(), targetMonth, 1, 12);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0, 12).getDate();
  target.setDate(Math.min(date.getDate(), lastDay));
  return target;
}

function nextTwentyNinth(today: Date) {
  const firstMonth = today.getDate() < 29 ? 0 : 1;
  for (let offset = firstMonth; offset < firstMonth + 12; offset += 1) {
    const candidate = new Date(today.getFullYear(), today.getMonth() + offset, 29, 12);
    if (candidate.getDate() === 29) return candidate;
  }
  return new Date(today.getFullYear() + 1, today.getMonth(), 29, 12);
}

function downloadBundle(bundle: StoryBundle) {
  const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" });
  const href = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = href;
  link.download = "our-love-story-backup.json";
  link.click();
  URL.revokeObjectURL(href);
}

function CelebrationOverlay({ kind, isAnniversaryToday, onClose }: { kind: "monthly" | "anniversary"; isAnniversaryToday: boolean; onClose: () => void }) {
  const anniversary = kind === "anniversary";
  return (
    <div className={`celebration-overlay ${anniversary ? "celebration-anniversary" : ""}`} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="celebration-confetti" aria-hidden="true">
        {celebrationPieces.map((piece) => <i key={piece} className={`confetti-piece confetti-piece-${piece % 6}`} style={{ left: `${(piece * 37) % 100}%`, animationDelay: `${(piece % 9) * 0.12}s`, "--piece-rotation": `${piece * 31}deg` } as CSSProperties} />)}
      </div>
      <section className="celebration-dialog" role="dialog" aria-modal="true" aria-labelledby="celebration-title">
        <button className="icon-button celebration-close" onClick={onClose} aria-label="Close celebration"><X size={20} /></button>
        <div className="celebration-heart-orbit" aria-hidden="true"><span>♥</span><i>♥</i><b>✦</b></div>
        <span className="section-kicker">{anniversary ? isAnniversaryToday ? "One whole year of us" : "A celebration to look forward to" : "Our little tradition"}</span>
        <h2 id="celebration-title">{anniversary ? isAnniversaryToday ? <>One year down.<br /><em>Forever to go.</em></> : <>A year of us.<br /><em>A lifetime of love.</em></> : <>Another month,<br /><em>still choosing you.</em></>}</h2>
        <p>{anniversary ? isAnniversaryToday ? "A year of choosing each other, learning together, and making this story ours. Here is to every chapter still waiting for us." : "Our first anniversary deserves a little extra magic. Here is to the day ahead—and every chapter still waiting for us." : "On every 29th, we get one more reason to celebrate the day our story began. I would choose you, month after month, all over again."}</p>
        <div className="celebration-signoff">Always yours <Heart size={15} fill="currentColor" /></div>
        <button className="button button-primary celebration-done" onClick={onClose}>Keep this little moment <Heart size={15} fill="currentColor" /></button>
      </section>
    </div>
  );
}

export default function Home() {
  const [settings, setSettings] = useState<StorySettings>(defaultSettings);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [sealed, setSealed] = useState<number[]>([]);
  const [meter, setMeter] = useState(100);
  const [letterOpen, setLetterOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [celebration, setCelebration] = useState<"monthly" | "anniversary" | null>(null);
  const [today, setToday] = useState<Date | null>(null);
  const [ready, setReady] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");
  const [saveMessage, setSaveMessage] = useState("Saved in this browser");
  const photoPicker = useRef<HTMLInputElement>(null);
  const importPicker = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setToday(new Date());
    const timer = window.setInterval(() => setToday(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let mounted = true;
    loadStory()
      .catch(() => {
        if (mounted) setSaveMessage("Browser storage is unavailable — keep a backup");
        return null;
      })
      .then(async (savedBundle) => {
        let bundle = savedBundle;
        if (!bundle) {
          try {
            const response = await fetch("/story-seed.json", { cache: "no-store" });
            if (response.ok) {
              const candidate: unknown = await response.json();
              if (isStoryBundle(candidate)) bundle = candidate;
            }
          } catch {
            // The seed file is optional for a fresh install.
          }
        }
        if (!mounted || !bundle) return;
        setSettings(migrateLegacyHindiDefaults({ ...defaultSettings, ...bundle.settings }));
        setMemories(bundle.memories);
        setSealed(bundle.sealed);
      })
      .catch(() => {
        if (mounted) setSaveMessage("Browser storage is unavailable — keep a backup");
      })
      .finally(() => {
        if (mounted) setReady(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const bundle: StoryBundle = { settings, memories, sealed };
    const timeout = window.setTimeout(() => {
      saveStory(bundle)
        .then(() => setSaveMessage("Saved in this browser"))
        .catch(() => setSaveMessage("Could not save — keep a backup"));
    }, 350);
    return () => window.clearTimeout(timeout);
  }, [ready, settings, memories, sealed]);

  useEffect(() => {
    if (!editorOpen && !celebration) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setEditorOpen(false);
        setCelebration(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [editorOpen, celebration]);

  const setField = (field: keyof StorySettings, value: string) => {
    setSettings((current) => ({ ...current, [field]: value }));
  };

  const addPhotos = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;
    const available = limitPhotos - memories.length;
    if (available <= 0) {
      setUploadMessage(`You can keep up to ${limitPhotos} photos in the gallery.`);
      return;
    }
    const accepted = files.slice(0, available);
    try {
      const added = await Promise.all(
        accepted.map(async (file) => ({
          id: photoId(),
          image: await imageFileToDataUrl(file),
          caption: file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ") || "A favorite moment",
        })),
      );
      setMemories((current) => [...current, ...added]);
      setUploadMessage(`${added.length} ${added.length === 1 ? "photo" : "photos"} added. You can edit each caption below.`);
    } catch (error) {
      setUploadMessage(error instanceof Error ? error.message : "Could not add the photo. Please try again.");
    }
  };

  const importBundle = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (!isStoryBundle(parsed)) throw new Error("This is not a valid love-story backup.");
      if (parsed.memories.length > limitPhotos) throw new Error(`The backup contains more than ${limitPhotos} photos.`);
      setSettings(migrateLegacyHindiDefaults({ ...defaultSettings, ...parsed.settings }));
      setMemories(parsed.memories);
      setSealed(parsed.sealed);
      setUploadMessage("Your story has been restored from the backup.");
    } catch (error) {
      setUploadMessage(error instanceof Error ? error.message : "Could not open the backup file.");
    }
  };

  const resetStory = () => {
    if (!window.confirm("Remove the story and photos saved in this browser? Download a backup first if you want to keep them.")) return;
    setSettings(defaultSettings);
    setMemories([]);
    setSealed([]);
    setMeter(100);
    setUploadMessage("Your story has been reset. You can add your words and photos again.");
  };

  const togglePromise = (index: number) => {
    setSealed((current) => current.includes(index) ? current.filter((item) => item !== index) : [...current, index]);
  };

  const allPromisesSealed = settings.promises.length > 0 && sealed.length >= settings.promises.length;
  const startDate = parseDateOnly(settings.relationshipStartDate);
  const displayToday = today ?? new Date(2026, 11, 29, 12);
  const isMonthlyCelebrationDay = today?.getDate() === 29;
  const next29 = nextTwentyNinth(displayToday);
  const monthDifference = startDate ? (displayToday.getFullYear() - startDate.getFullYear()) * 12 + displayToday.getMonth() - startDate.getMonth() - (displayToday.getDate() < startDate.getDate() ? 1 : 0) : 0;
  const monthsTogether = Math.max(0, monthDifference);
  const threeMonthDate = startDate ? addMonths(startDate, 3) : null;
  const firstAnniversary = startDate ? addMonths(startDate, 12) : null;
  const isFirstAnniversary = Boolean(today && firstAnniversary && today.getFullYear() === firstAnniversary.getFullYear() && today.getMonth() === firstAnniversary.getMonth() && today.getDate() === firstAnniversary.getDate());
  const daysToAnniversary = firstAnniversary ? Math.round((Date.UTC(firstAnniversary.getFullYear(), firstAnniversary.getMonth(), firstAnniversary.getDate()) - Date.UTC(displayToday.getFullYear(), displayToday.getMonth(), displayToday.getDate())) / 86_400_000) : 0;

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="My Love — back to the beginning">
          <span className="brand-mark"><Heart size={17} fill="currentColor" strokeWidth={1.7} /></span>
          <span className="brand-name">my love<span className="brand-dot">.</span></span>
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          <a href="#letter">The letter</a>
          <a href="#memories">Our memories</a>
          <a href="#promises">Our promises</a>
          <a href="#love-meter">Love meter</a>
          <a className="nav-love" href="/for-hema">For Hema <Heart size={13} fill="currentColor" /></a>
        </nav>
        <button className="nav-edit" onClick={() => setEditorOpen(true)}><PenLine size={15} /> <span>Make it yours</span></button>
      </header>

      <section className="hero" id="top">
        <div className="hero-grain" aria-hidden="true" />
        <div className="hero-heart-field" aria-hidden="true">{ambientHearts.map((heart) => <span key={heart} style={{ left: `${(heart * 47) % 100}%`, animationDelay: `${(heart % 9) * -1.7}s`, animationDuration: `${12 + (heart % 7) * 2}s`, fontSize: `${12 + (heart % 5) * 5}px` }}>♥</span>)}</div>
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" />A little letter · just for you</div>
          <h1>My favorite<br /><em>love story</em></h1>
          <p className="hero-subtitle">{settings.heroLine}</p>
          <p className="hero-deck">{settings.wifeName}, this little corner is for all the things I carry in my heart and want to tell you every day.</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#letter">A letter for you <ArrowRight size={17} /></a>
            <a className="button button-love-page" href="/for-hema">For Hema <Heart size={15} fill="currentColor" /></a>
            <a className="text-link" href="#memories">Our memories <ArrowDown size={15} /></a>
          </div>
          <div className="hero-signature"><span className="signature-heart">♥</span><span>Our story, still unfolding</span></div>
        </div>
        <div className="hero-visual">
          <div className="visual-orbit orbit-one" />
          <div className="visual-orbit orbit-two" />
          <div className="art-card">
            <img className="hero-art" src={heroArtwork} alt="A keepsake love letter sealed with a heart" />
            <div className="art-caption"><span>A little feeling</span><b>Always, for you</b></div>
          </div>
          <div className="floating-note"><span className="floating-note-heart">♥</span><span>You are here,<br />and that is everything.</span></div>
          <span className="tiny-spark sparkle-one" aria-hidden="true">✳</span><span className="tiny-spark sparkle-two" aria-hidden="true">✦</span>
        </div>
        <a className="scroll-cue" href="#letter"><span>Take your time</span><ChevronDown size={17} /></a>
      </section>

      <section className="milestone-section section-pad" id="our-dates">
        <div className="milestone-heading section-heading">
          <span className="section-kicker">A date that belongs to us</span>
          <h2>Every 29th, <em>we celebrate us.</em></h2>
          <p>One little tradition, returning month after month—because the day our story began is worth celebrating again and again.</p>
        </div>
        <div className={`monthly-card ${isMonthlyCelebrationDay ? "monthly-card-today" : ""}`} data-entrance="rise">
          <div className="monthly-date-mark"><span>every</span><strong>29</strong><span>of the month</span></div>
          <div className="monthly-copy">
            <span className="section-kicker">{isMonthlyCelebrationDay ? "Today is our day" : "Our monthly tradition"}</span>
            <h3>{isMonthlyCelebrationDay ? "Happy monthly celebration, my love." : `Our next little celebration is ${formatDate(next29, { month: "long", day: "numeric" })}.`}</h3>
            <p>{isMonthlyCelebrationDay ? "It is the 29th—another month of choosing each other. Let’s make this one feel special." : "Every 29th is a sweet reminder of the day we began. Come back and celebrate with this little surprise."}</p>
            <button className="button button-outline" onClick={() => setCelebration("monthly")}><Sparkles size={16} /> {isMonthlyCelebrationDay ? "Celebrate our 29th" : "Send a little celebration"}</button>
          </div>
          <span className="monthly-heart" aria-hidden="true">♥</span>
        </div>
        <div className="milestone-stats" data-entrance="rise">
          <article className="milestone-stat"><span className="stat-icon"><CalendarDays size={17} /></span><div><strong>{monthsTogether} {monthsTogether === 1 ? "month" : "months"}</strong><span>together so far</span></div></article>
          <article className="milestone-stat three-month-stat"><span className="stat-icon"><Heart size={17} /></span><div><strong>Three-month milestone</strong><span>{threeMonthDate ? formatDate(threeMonthDate) : "Add your start date"}{monthsTogether >= 3 ? " · completed" : " · coming up"}</span></div><span className="milestone-check"><Check size={15} /></span></article>
        </div>
        <article className={`anniversary-card ${isFirstAnniversary ? "anniversary-card-today" : ""}`} data-entrance="rise">
          <div className="anniversary-art" aria-hidden="true"><span className="anniversary-ring anniversary-ring-one" /><span className="anniversary-ring anniversary-ring-two" /><Heart className="anniversary-big-heart" size={68} fill="currentColor" strokeWidth={1} /><Sparkles className="anniversary-spark anniversary-spark-one" size={21} /><Sparkles className="anniversary-spark anniversary-spark-two" size={15} /></div>
          <div className="anniversary-copy">
            <span className="anniversary-kicker"><Sparkles size={14} /> {isFirstAnniversary ? "Today is the big day" : "A whole year of us"}</span>
            <h3>{isFirstAnniversary ? "Our first anniversary is here." : "Our first anniversary deserves a little more magic."}</h3>
            <p>{firstAnniversary ? <>{formatDate(firstAnniversary)}{daysToAnniversary > 0 ? <> · <strong>{daysToAnniversary} days to go</strong></> : daysToAnniversary < 0 ? " · The first of many anniversaries" : " · Today, we celebrate us"}</> : "Set your relationship start date to see this milestone."}</p>
            <button className="button anniversary-button" onClick={() => setCelebration("anniversary")}><Sparkles size={16} /> {isFirstAnniversary ? "Celebrate our first anniversary" : "Preview our big celebration"} <ArrowRight size={16} /></button>
          </div>
          <span className="anniversary-one" aria-hidden="true">I</span>
        </article>
        {settings.relationshipStartDate === defaultSettings.relationshipStartDate && <p className="date-assumption"><CalendarDays size={14} /> We assumed September 29, 2026 from the three-month milestone shared on December 29, 2026. You can change the date any time.</p>}
      </section>

      <section className="letter-section section-pad" id="letter">
        <div className="section-heading">
          <span className="section-kicker">01 · From the heart</span>
          <h2>A few words <em>just for you.</em></h2>
          <p>Take all the time you need with these words—there is no rush.</p>
        </div>
        <div className={`letter-card ${letterOpen ? "is-open" : ""}`} data-entrance="rise">
          <div className="letter-art-side"><img src={letterArtwork} alt="A sealed letter with a heart" /><span className="letter-art-note">Written with love,<br />sent to you.</span></div>
          <div className="letter-copy">
            <div className="letter-meta"><span className="letter-icon"><Heart size={15} fill="currentColor" /></span><span>A letter I have wanted to write</span></div>
            <h3>My dearest {settings.wifeName},</h3>
            {letterOpen ? (
              <div className="letter-body">{settings.letter.split("\n").filter(Boolean).map((line, index) => <p key={`${index}-${line}`}>{line}</p>)}<p className="letter-signature">— {settings.husbandName}</p></div>
            ) : (
              <p className="letter-teaser">Life has taught me that the most beautiful place is not a city—it is being by your side.</p>
            )}
            <button className="letter-open-button" onClick={() => setLetterOpen((current) => !current)} aria-expanded={letterOpen}>
              {letterOpen ? "Fold this letter with love" : "Open the letter"} <span>{letterOpen ? "↑" : "↗"}</span>
            </button>
          </div>
          <div className="letter-seal" aria-hidden="true">♥</div>
        </div>
        <p className="gentle-note"><Sparkles size={15} /> The truth is, even an ordinary day feels special with you.</p>
      </section>

      <section className="memories-section section-pad" id="memories">
        <div className="memory-heading-row">
          <div className="section-heading align-left">
            <span className="section-kicker">02 · Our little world</span>
            <h2>Small moments,<br /><em>lasting memories.</em></h2>
            <p>Add your photos—each frame holds a piece of your story together.</p>
          </div>
          <button className="button button-outline add-memory" onClick={() => { setEditorOpen(true); setUploadMessage(""); }}><Plus size={17} /> Add memories</button>
        </div>
        {memories.length ? (
          <div className="memory-grid" data-entrance="rise">
            {memories.map((memory, index) => (
              <figure className={`memory-photo memory-photo-${index % 4}`} key={memory.id}>
                <div className="memory-image-wrap"><img src={memory.image} alt={memory.caption || "A favorite moment together"} loading="lazy" /><span className="photo-index">{String(index + 1).padStart(2, "0")}</span></div>
                <figcaption><span className="memory-heart">♥</span>{memory.caption || "A favorite moment together"}</figcaption>
              </figure>
            ))}
            <button className="memory-add-card" onClick={() => { setEditorOpen(true); setUploadMessage(""); }}><span className="add-card-icon"><Camera size={21} /></span><b>Add another memory</b><small>Choose a photo</small></button>
          </div>
        ) : (
          <div className="empty-memories" data-entrance="rise">
            <div className="empty-art"><img src={heroArtwork} alt="A soft illustration of a rose and a letter" loading="lazy" /><span className="empty-art-label">You + me<br />= our little world</span></div>
            <div className="empty-copy"><span className="empty-kicker">A place for your memories</span><h3>Who will add<br />the first photo?</h3><p>The unexpected laugh, a little outing, or just an ordinary day—every photo will find its place here.</p><button className="button button-primary" onClick={() => { setEditorOpen(true); setUploadMessage(""); }}><Camera size={16} /> Add our photos <ArrowRight size={16} /></button></div>
          </div>
        )}
        <div className="memory-footnote"><span className="footnote-dash" /> Your photos stay private in this browser <LockKeyhole size={13} /></div>
      </section>

      <section className="promise-section section-pad" id="promises">
        <div className="section-heading">
          <span className="section-kicker">03 · With all my heart</span>
          <h2>Not grand gestures—<em>honest promises.</em></h2>
          <p>Give each promise a heartfelt seal: “I mean it.”</p>
        </div>
        <div className="promise-progress"><span>{String(sealed.length).padStart(2, "0")}</span><div className="progress-line"><i style={{ width: `${settings.promises.length ? Math.min(100, (sealed.length / settings.promises.length) * 100) : 0}%` }} /></div><span>{String(settings.promises.length).padStart(2, "0")} promises</span></div>
        <div className="promise-grid" data-entrance="rise">
          {settings.promises.map((promise, index) => {
            const isSealed = sealed.includes(index);
            return <button className={`promise-card ${isSealed ? "promise-sealed" : ""}`} key={`${index}-${promise}`} onClick={() => togglePromise(index)} aria-pressed={isSealed}>
              <span className="promise-number">{String(index + 1).padStart(2, "0")}</span>
              <span className="promise-text">{promise}</span>
              <span className="promise-stamp">{isSealed ? <><Check size={14} /> Sealed</> : <><Heart size={14} /> Seal it</>}</span>
            </button>;
          })}
        </div>
        {allPromisesSealed && <div className="promise-certificate"><span className="certificate-icon"><Sparkles size={20} /></span><div><b>Every promise, sealed.</b><span>Through every season, every word is for you.</span></div><Heart size={21} fill="currentColor" /></div>}
        <button className="small-edit-link" onClick={() => setEditorOpen(true)}><PenLine size={14} /> Make these promises your own</button>
      </section>

      <section className="meter-section section-pad" id="love-meter" data-entrance="rise">
        <div className="meter-deco meter-deco-left" aria-hidden="true">♥</div><div className="meter-deco meter-deco-right" aria-hidden="true">✦</div>
        <span className="section-kicker light-kicker">04 · One last question</span>
        <h2>How much do<br />I love you, {settings.wifeName}?</h2>
        <p className="meter-intro">Drag the slider to find out—the scale will run out first.</p>
        <div className="meter-number" aria-live="polite">{meter === 100 ? <><InfinityIcon size={55} strokeWidth={1.5} /><span>Beyond measure</span></> : <><strong>{meter}</strong><span>% · and growing</span></>}</div>
        <div className="range-wrap"><span>A little</span><input type="range" min="0" max="100" value={meter} onChange={(event) => setMeter(Number(event.target.value))} aria-label="Love meter" /><span>Infinity</span></div>
        <div className="meter-quote"><span>“</span><p>May every happiness find its way to you.<br />And whenever you call, I am one call away.</p><span>”</span></div>
        <div className="meter-signature">Always yours <span>♥</span> {settings.husbandName}</div>
      </section>

      <footer className="footer" data-entrance="rise">
        <a className="brand footer-brand" href="#top"><span className="brand-mark"><Heart size={15} fill="currentColor" /></span><span className="brand-name">my love<span className="brand-dot">.</span></span></a>
        <p>From one heart to another.</p>
        <button className="footer-edit" onClick={() => setEditorOpen(true)}><PenLine size={14} /> Make this story yours</button>
        <span className="footer-line">Always and forever, your story together.</span>
      </footer>

      {editorOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditorOpen(false); }}>
        <section className="editor-panel" role="dialog" aria-modal="true" aria-labelledby="editor-title">
          <div className="editor-header"><div><span className="section-kicker">Your story · your words</span><h2 id="editor-title">Make this love <em>yours.</em></h2></div><button className="icon-button" onClick={() => setEditorOpen(false)} aria-label="Close editor"><X size={20} /></button></div>
          <p className="editor-intro">Change the names, letter, photos, dates, and promises. Everything is saved in this browser.</p>
          <div className="editor-fields">
            <label>Her name or nickname<input value={settings.wifeName} onChange={(event) => setField("wifeName", event.target.value)} placeholder="For example: My Love" /></label>
            <label>Your name<input value={settings.husbandName} onChange={(event) => setField("husbandName", event.target.value)} placeholder="Your name" /></label>
            <label className="full-field">Relationship start date<input type="date" value={settings.relationshipStartDate} onChange={(event) => setField("relationshipStartDate", event.target.value)} /><small className="date-field-note">This date sets your monthly celebration, time-together total, and anniversary countdown.</small></label>
            <label className="full-field">Your own hero line<input value={settings.heroLine} onChange={(event) => setField("heroLine", event.target.value)} /></label>
            <label className="full-field">Your love letter<textarea rows={8} value={settings.letter} onChange={(event) => setField("letter", event.target.value)} /></label>
          </div>
          <div className="editor-divider"><span>Your photos together</span><small>{memories.length}/{limitPhotos} · private in this browser</small></div>
          <input ref={photoPicker} type="file" accept="image/*" multiple className="visually-hidden" onChange={addPhotos} aria-label="Choose your photos" />
          <div className="upload-row"><button className="button button-outline" onClick={() => photoPicker.current?.click()} disabled={memories.length >= limitPhotos}><Plus size={16} /> Add photos</button><span>Each photo is automatically resized for the web.</span></div>
          {memories.length > 0 && <div className="editor-memory-list">{memories.map((memory, index) => <div className="editor-memory" key={memory.id}><img src={memory.image} alt="" /><span className="editor-memory-number">{String(index + 1).padStart(2, "0")}</span><input aria-label={`Caption for photo ${index + 1}`} value={memory.caption} maxLength={90} onChange={(event) => setMemories((current) => current.map((item) => item.id === memory.id ? { ...item, caption: event.target.value } : item))} /><button className="icon-button danger-icon" onClick={() => setMemories((current) => current.filter((item) => item.id !== memory.id))} aria-label="Remove this photo"><Trash2 size={17} /></button></div>)}</div>}
          <div className="editor-divider"><span>Promises to make your own</span><button className="mini-add" onClick={() => setSettings((current) => ({ ...current, promises: [...current.promises, ""] }))}><Plus size={14} /> Add a promise</button></div>
          <div className="editor-promises">{settings.promises.map((promise, index) => <div className="editor-promise" key={index}><span>{String(index + 1).padStart(2, "0")}</span><input aria-label={`Promise ${index + 1}`} value={promise} maxLength={150} onChange={(event) => { const next = [...settings.promises]; next[index] = event.target.value; setSettings((current) => ({ ...current, promises: next })); }} /><button className="icon-button danger-icon" onClick={() => { setSettings((current) => ({ ...current, promises: current.promises.filter((_, itemIndex) => itemIndex !== index) })); setSealed((current) => current.filter((item) => item !== index).map((item) => item > index ? item - 1 : item)); }} aria-label="Remove this promise"><Trash2 size={16} /></button></div>)}</div>
          {uploadMessage && <p className="editor-feedback" role="status">{uploadMessage}</p>}
          <div className="editor-actions"><div className="save-hint"><span className="save-dot" />{saveMessage}</div><div className="backup-actions"><button className="backup-button" onClick={() => downloadBundle({ settings, memories, sealed })}><Download size={15} /> Backup</button><input ref={importPicker} type="file" accept="application/json,.json" className="visually-hidden" onChange={importBundle} /><button className="backup-button" onClick={() => importPicker.current?.click()}><Upload size={15} /> Restore</button><button className="backup-button reset-button" onClick={resetStory}><Trash2 size={15} /> Reset</button></div></div>
          <div className="editor-bottom"><button className="button button-primary" onClick={() => setEditorOpen(false)}>That is lovely <Heart size={16} fill="currentColor" /></button><p>Keep your backup file safe—photos do not transfer to another phone on their own.</p></div>
        </section>
      </div>}
      {celebration && <CelebrationOverlay kind={celebration} isAnniversaryToday={isFirstAnniversary} onClose={() => setCelebration(null)} />}
    </main>
  );
}
