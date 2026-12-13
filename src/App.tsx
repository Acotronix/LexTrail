import { FormEvent, useEffect, useRef, useState } from 'react';
import { Concept, findConcept, starterConcepts } from './data/concepts';
import { createSpeechController, SpeechController, SpeechState } from './lib/speech';
import './styles.css';

type IconName = 'compass' | 'search' | 'spark' | 'volume' | 'pause' | 'play' | 'refresh' | 'arrow' | 'bookmark' | 'settings';

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };
  const paths: Record<IconName, React.ReactNode> = {
    compass: <><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8 4.8-2.2Z" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
    spark: <><path d="m12 3-1.5 5.5L5 10l5.5 1.5L12 17l1.5-5.5L19 10l-5.5-1.5L12 3Z" /><path d="m19 16-.7 2.3L16 19l2.3.7L19 22l.7-2.3L22 19l-2.3-.7L19 16Z" /></>,
    volume: <><path d="M4 9v6h4l5 4V5L8 9H4Z" /><path d="M16 9.5a4 4 0 0 1 0 5" /><path d="M18.5 7a7.5 7.5 0 0 1 0 10" /></>,
    pause: <><path d="M8 5v14" /><path d="M16 5v14" /></>,
    play: <path d="m9 6 9 6-9 6V6Z" />,
    refresh: <><path d="M20 11a8.1 8.1 0 0 0-14.6-3L4 10" /><path d="M4 5v5h5" /><path d="M4 13a8.1 8.1 0 0 0 14.6 3L20 14" /><path d="M20 19v-5h-5" /></>,
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    bookmark: <path d="M6 4.8A1.8 1.8 0 0 1 7.8 3h8.4A1.8 1.8 0 0 1 18 4.8V21l-6-3.4L6 21V4.8Z" />,
    settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.5 1.5-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-2.1v-.2a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1-1.5-1.5.1-.1A1.7 1.7 0 0 0 9 15a1.7 1.7 0 0 0-1.6-1H7.2v-2.1h.2a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 1.5-1.5.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.6V6h2.1v.2a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.5 1.5-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2V14h-.2a1.7 1.7 0 0 0-1.6 1Z" /></>,
  };
  return <svg {...common}>{paths[name]}</svg>;
}

function SpeechButton({ text }: { text: string }) {
  const [state, setState] = useState<SpeechState>('idle');
  const controllerRef = useRef<SpeechController | null>(null);
  if (!controllerRef.current) controllerRef.current = createSpeechController(setState);
  const controller = controllerRef.current;

  useEffect(() => () => controller.stop(), [controller]);

  if (!controller.supported) {
    return <span className="speech-unavailable">Read-aloud isn’t supported in this browser</span>;
  }

  const label = state === 'speaking' ? 'Pause explanation' : state === 'paused' ? 'Resume explanation' : 'Listen to explanation';
  const icon = state === 'speaking' ? 'pause' : 'volume';

  return (
    <div className="speech-control">
      <button className={`listen-button ${state !== 'idle' ? 'is-active' : ''}`} type="button" onClick={() => state === 'speaking' ? controller.pause() : state === 'paused' ? controller.resume() : controller.speak(text)} aria-label={label}>
        <Icon name={icon} size={16} />
        <span>{state === 'speaking' ? 'Pause' : state === 'paused' ? 'Resume' : 'Listen'}</span>
      </button>
      {state !== 'idle' && <button className="replay-button" type="button" onClick={() => controller.speak(text)} aria-label="Replay explanation"><Icon name="refresh" size={15} /> Replay</button>}
      {state !== 'idle' && <span className="speaking-status" role="status">{state === 'speaking' ? 'Speaking now' : 'Paused'}</span>}
    </div>
  );
}

function CompanionMark() {
  return <div className="companion-mark" aria-hidden="true"><span className="companion-eye left" /><span className="companion-eye right" /><span className="companion-smile" /></div>;
}

function WordExplanation({ concept }: { concept: Concept }) {
  const [isDetailed, setIsDetailed] = useState(false);
  const speechText = `${concept.word}. ${isDetailed ? concept.detailedDefinition : concept.shortDefinition} Example: ${concept.example}`;
  return (
    <section className="explanation-card" aria-labelledby="explanation-heading">
      <div className="card-topline"><span className="eyebrow">Your trail begins here</span><button className="save-button" type="button" aria-label={`Save ${concept.word} trail`}><Icon name="bookmark" size={16} /> Save trail</button></div>
      <div className="word-heading-row">
        <div>
          <h2 id="explanation-heading">{concept.word}</h2>
          <div className="word-meta"><span>{concept.pronunciation}</span><span className="dot" /> <span>{concept.partOfSpeech}</span></div>
        </div>
        <SpeechButton text={speechText} />
      </div>
      <p className="definition">{isDetailed ? concept.detailedDefinition : concept.shortDefinition}</p>
      <button className="detail-toggle" type="button" onClick={() => setIsDetailed((value) => !value)} aria-expanded={isDetailed}>{isDetailed ? 'Show the simple version' : 'Explore the fuller meaning'} <Icon name="arrow" size={15} /></button>
      <div className="example-block"><span className="example-label">In the wild</span><p>“{concept.example}”</p></div>
      <div className="companion-note"><CompanionMark /><div><span className="note-label">A thought from Trail</span><p>{concept.companionNote}</p></div></div>
      <div className="related-section"><div className="section-heading"><div><span className="eyebrow">Keep exploring</span><h3>Nearby concepts</h3></div><span className="count-label">{concept.related.length + concept.foundation.length} trails</span></div><div className="concept-groups"><div><span className="group-label">Related</span><div className="chips">{concept.related.map((item) => <span className="concept-chip" key={item}>{item}</span>)}</div></div><div><span className="group-label">Foundations</span><div className="chips">{concept.foundation.map((item) => <span className="concept-chip foundation" key={item}>{item}</span>)}</div></div></div></div>
    </section>
  );
}

export default function App() {
  const [query, setQuery] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [concept, setConcept] = useState<Concept>(starterConcepts[0]);
  const [message, setMessage] = useState('');

  function handleSearch(event: FormEvent) {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setMessage('Type a word to begin a trail.');
      return;
    }
    const found = findConcept(trimmed);
    setActiveQuery(trimmed);
    if (found) {
      setConcept(found);
      setMessage('');
    } else {
      setMessage(`“${trimmed}” isn’t in this starter library yet. Try resilient or curious.`);
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Primary navigation">
        <div className="brand"><div className="brand-icon"><Icon name="compass" size={21} /></div><div><strong>LexTrail</strong><span>Every word opens a trail.</span></div></div>
        <nav className="nav-list">
          <a className="nav-item active" href="#explore" aria-current="page"><Icon name="compass" size={17} /> Explore</a>
          <span className="nav-item planned" aria-disabled="true"><Icon name="bookmark" size={17} /> Saved trails <em>soon</em></span>
          <span className="nav-item planned" aria-disabled="true"><Icon name="settings" size={17} /> Settings <em>soon</em></span>
        </nav>
        <div className="sidebar-footer"><div className="companion-mini"><CompanionMark /><div><strong>Trail is here</strong><span>Ready when you are.</span></div></div><span className="phase-label">Phase 1 · Explore</span></div>
      </aside>
      <main className="main-content" id="explore">
        <header className="topbar"><div className="mobile-brand"><div className="brand-icon"><Icon name="compass" size={18} /></div><strong>LexTrail</strong></div><span className="topbar-label">Vocabulary companion</span><span className="privacy-note">Local starter library · no account needed</span></header>
        <div className="content-wrap">
          <section className="welcome-block"><div className="welcome-copy"><div className="companion-avatar"><CompanionMark /></div><div><span className="eyebrow">A small hello from Trail</span><h1>What would you like to understand?</h1><p>Bring me a word you’ve met, and we’ll follow its meaning somewhere useful.</p></div></div>
            <form className="search-form" onSubmit={handleSearch} role="search"><Icon name="search" size={19} /><input value={query} onChange={(event) => { setQuery(event.target.value); if (message) setMessage(''); }} placeholder="Explore a word…" aria-label="Explore a word" /><button type="submit">Explore <Icon name="arrow" size={16} /></button></form>
            {message && <div className="search-message" role="alert"><span>{message}</span>{activeQuery && !findConcept(activeQuery) && <button type="button" onClick={() => { setQuery(''); setActiveQuery(''); setMessage(''); }}>Clear</button>}</div>}
            <div className="suggestion-row"><span>Try a starter trail</span>{starterConcepts.map((item) => <button key={item.word} type="button" onClick={() => { setQuery(item.word); setConcept(item); setActiveQuery(item.word); setMessage(''); }}>{item.word}</button>)}</div>
          </section>
          <div className="content-grid"><WordExplanation concept={concept} /><aside className="trail-aside"><div className="aside-card"><div className="aside-icon"><Icon name="spark" size={18} /></div><span className="eyebrow">The LexTrail approach</span><h3>Start simple. Go deeper when it helps.</h3><p>Each explanation begins with a clear meaning, then opens a few doors to explore next.</p></div><div className="aside-card quiet"><span className="eyebrow">Coming in future trails</span><h3>Save and revisit your discoveries.</h3><p>Saved trails, revision tools, and concept maps will be added in later phases.</p></div></aside></div>
        </div>
        <footer className="app-footer"><span>Built for genuine understanding.</span><span>LexTrail V4 · Phase 1</span></footer>
      </main>
    </div>
  );
}
