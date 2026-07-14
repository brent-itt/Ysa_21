import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  birthdayWishes,
  finalSurprisePhotos,
  galleryPhotos,
  milestones,
} from './data';
import {
  supabaseReady,
  formatMessageDate,
  subscribeToBirthdayMessages,
} from './supabase';
import { useBirthdayMusic } from './useBirthdayMusic';
import { birthdayLetter } from './letter';

gsap.registerPlugin(ScrollTrigger);

const letter = `My love,

Today, the world gets to celebrate twenty-one years of you — your soft heart, your bright mind, your beautiful way of making the ordinary feel like magic.

I hope this little corner of the internet reminds you of one simple thing: you are so deeply loved. Not just today, but in every quiet morning, every ridiculous laugh, every little adventure still waiting for us.

May this year hold you gently and surprise you wildly. I cannot wait to watch you bloom through every moment of it.

Happy birthday, beautiful.

Always yours.`;

const floatingMemoryStyle = (index) => ({
  '--memory-left': `${(index * 37 + 4) % 94}%`,
  '--memory-delay': `${-(index * 1.85)}s`,
  '--memory-duration': `${12 + (index % 5) * 1.15}s`,
  '--memory-tilt': `${[-8, 6, -5, 7, -6, 4][index % 6]}deg`,
});

const ambientHearts = [
  ['♥', '7%', '12%', '3s'], ['✦', '19%', '72%', '0.8s'], ['♡', '87%', '16%', '1.8s'],
  ['✦', '75%', '66%', '4.1s'], ['♥', '94%', '47%', '2.3s'], ['✧', '39%', '6%', '3.7s'],
  ['♡', '55%', '84%', '1.1s'], ['✦', '5%', '46%', '4.5s'], ['♥', '66%', '26%', '2.9s'],
];

function AmbientBackdrop({ night = false }) {
  return (
    <div className={`ambient-backdrop ${night ? 'is-night' : ''}`} aria-hidden="true">
      <div className="ambient-orb orb-one" />
      <div className="ambient-orb orb-two" />
      <div className="ambient-orb orb-three" />
      <div className="grain" />
      <div className="ambient-particles">
        {ambientHearts.map(([symbol, left, top, delay], index) => (
          <span key={`${symbol}-${index}`} style={{ left, top, animationDelay: delay }}>{symbol}</span>
        ))}
      </div>
    </div>
  );
}

function Confetti({ dense = false }) {
  const pieces = useMemo(
    () => Array.from({ length: dense ? 74 : 35 }, (_, index) => ({
      left: `${(index * 37) % 101}%`,
      delay: `${(index % 9) * 0.08}s`,
      duration: `${1.7 + (index % 5) * 0.19}s`,
      hue: ['#d78ba5', '#d8ac58', '#ddd0f4', '#fff8eb', '#a87187'][index % 5],
      rotate: `${(index * 47) % 360}deg`,
    })),
    [dense],
  );

  return (
    <div className={`confetti ${dense ? 'confetti-dense' : ''}`} aria-hidden="true">
      {pieces.map((piece, index) => (
        <i
          key={index}
          style={{
            left: piece.left,
            animationDelay: piece.delay,
            animationDuration: piece.duration,
            background: piece.hue,
            '--rotate': piece.rotate,
          }}
        />
      ))}
    </div>
  );
}

function LoadingScreen() {
  return (
    <section className="loading-screen scene-center">
      <div className="loading-orbit" aria-hidden="true"><span>✦</span><b>♥</b><i>✧</i></div>
      <p className="eyebrow">just a moment</p>
      <h1>Preparing something<br />special for you<span className="dot-ellipsis">...</span></h1>
      <div className="loading-line"><span /></div>
    </section>
  );
}

function WelcomeScene({ onOpen }) {
  return (
    <section className="welcome-scene scene-center">
      <div className="welcome-card scene-copy">
        <span className="tiny-sparkle sparkle-left">✦</span>
        <span className="tiny-sparkle sparkle-right">✦</span>
        <p className="eyebrow">a little celebration, made with love</p>
        <p className="script-line">for my favorite person</p>
        <h1>Happy 21st<br /><em>Birthday</em> <span className="heart-inline">♥</span></h1>
        <div className="gold-rule"><span>✦</span></div>
        <p className="intro-copy"><strong>Hello, My Love.</strong><br />I made something special just for you.</p>
        <button className="button button-primary hero-button" onClick={onOpen} type="button">
          Open My Gift <i>→</i>
        </button>
        <p className="tap-note">tap when you are ready</p>
      </div>
    </section>
  );
}

function GiftScene({ opened, onOpen }) {
  return (
    <section className="gift-scene scene-center">
      {opened && <Confetti />}
      <div className="gift-copy">
        <p className="eyebrow">a tiny surprise</p>
        <h2>One present,<br /><em>all my love.</em></h2>
        <p>There is only one thing left to do.</p>
      </div>
      <button
        className={`gift-box ${opened ? 'is-opened' : ''}`}
        onClick={onOpen}
        type="button"
        aria-label="Open your birthday gift"
      >
        <span className="gift-glow" />
        <span className="gift-lid"><i className="gift-bow bow-left" /><i className="gift-bow bow-right" /><b /></span>
        <span className="gift-base"><i className="gift-ribbon" /></span>
      </button>
      <p className="tap-note gift-tap">{opened ? 'opening your surprise...' : 'tap the gift'}</p>
    </section>
  );
}

function CakeScene({ candleState, countdown, onLight }) {
  const isLit = candleState === 'lit';
  const isBlown = candleState === 'blown';

  return (
    <section className={`cake-scene scene-center ${isLit ? 'is-lit' : ''} ${isBlown ? 'is-blown' : ''}`}>
      <div className="cake-copy">
        <p className="eyebrow">make a wish</p>
        <h2>A candle for<br /><em>your next chapter.</em></h2>
        <p>Close your eyes, make a birthday wish, and let it find its way to you.</p>
      </div>
      <div className="cake-stage" aria-label="A birthday cake with one candle">
        {isLit && <span className="candle-countdown" key={countdown}>{countdown}</span>}
        {isBlown && <span className="candle-countdown candle-countdown-blow">blow!</span>}
        <div className="cake-halo" />
        <div className="cake-plate" />
        <div className="cake-layer cake-bottom"><span /><span /><span /><span /></div>
        <div className="cake-layer cake-middle"><span /><span /><span /></div>
        <div className="cake-layer cake-top"><span /><span /></div>
        <div className="cake-cream cream-one" />
        <div className="cake-cream cream-two" />
        <div className="cake-cream cream-three" />
        <div className="cake-cherry"><i /></div>
        <div className={`candle ${isLit ? 'candle-lit' : ''} ${isBlown ? 'candle-blown' : ''}`}>
          <span className="candle-stripe" />
          <i className="wick" />
          <b className="flame"><i /></b>
          <span className="candle-smoke" />
        </div>
        <div className="cake-number">21</div>
        <div className="lighter"><i className="lighter-wheel" /><b className="lighter-flame" /></div>
      </div>
      <button className="button button-primary candle-button" type="button" onClick={onLight} disabled={candleState !== 'unlit'}>
        {isLit ? 'Make your wish...' : isBlown ? 'Your wish is on its way' : 'Light the Candle'}
      </button>
      <p className="tap-note cake-note">{isLit ? 'take a breath, then blow the candle out...' : isBlown ? 'may every birthday wish come true' : 'one little spark, coming right up'}</p>
    </section>
  );
}

function useTypewriter(text, active) {
  const [written, setWritten] = useState('');

  useEffect(() => {
    if (!active) return undefined;
    let character = 0;
    setWritten('');
    const interval = window.setInterval(() => {
      character += 1;
      setWritten(text.slice(0, character));
      if (character >= text.length) window.clearInterval(interval);
    }, 13);
    return () => window.clearInterval(interval);
  }, [active, text]);

  return written;
}

function SectionHeading({ eyebrow, title, accent, children }) {
  return (
    <div className="section-heading scroll-reveal">
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title} {accent && <em>{accent}</em>}</h2>
      {children && <p>{children}</p>}
    </div>
  );
}

function MusicControls({ music }) {
  return (
    <div className="music-control glass-panel">
      <button type="button" className="music-play" onClick={music.toggleMusic} aria-label={music.isPlaying ? 'Pause birthday music' : 'Play birthday music'}>
        {music.isPlaying ? 'Ⅱ' : '▶'}
      </button>
      <div className="music-copy"><b>Birthday melody</b><span>{music.isPlaying ? 'playing for you' : 'tap to play'}</span></div>
      <span className="music-bars" aria-hidden="true"><i /><i /><i /><i /></span>
      <input
        type="range"
        min="0"
        max="1"
        step="0.01"
        value={music.volume}
        aria-label="Music volume"
        onChange={(event) => music.changeVolume(Number(event.target.value))}
      />
    </div>
  );
}

function LoveLetter() {
  const typedLetter = useTypewriter(birthdayLetter, true);
  return (
    <section className="letter-section content-section">
      <div className="letter-flourish flourish-left">❦</div>
      <div className="letter-flourish flourish-right">❦</div>
      <div className="letter-card glass-panel scroll-reveal">
        <span className="letter-seal">♥</span>
        <p className="eyebrow">a note, from my heart</p>
        <div className="letter-text">{typedLetter}<span className="typing-cursor" /></div>
      </div>
    </section>
  );
}

function PolaroidGallery({ onSelect }) {
  return (
    <section className="content-section gallery-section" id="memories">
      <SectionHeading eyebrow="little frames of us" title="My favorite" accent="memories." />
      <div className="polaroid-grid">
        {galleryPhotos.map((photo, index) => (
          <button
            className="polaroid scroll-reveal"
            key={photo.caption}
            type="button"
            style={{ '--tilt': photo.rotation, '--order': index }}
            onClick={() => onSelect(photo)}
          >
            <span className="polaroid-image"><img src={photo.image} alt={photo.caption} /></span>
            <span className="polaroid-caption">{photo.caption}</span>
            <i className="polaroid-zoom">↗</i>
          </button>
        ))}
      </div>
      <p className="gallery-hint">tap a memory to hold it a little closer</p>
    </section>
  );
}

function RelationshipTimeline() {
  return (
    <section className="content-section timeline-section">
      <SectionHeading eyebrow="a story still unfolding" title="Our little" accent="timeline." />
      <div className="timeline">
        <div className="timeline-line" />
        {milestones.map((milestone, index) => (
          <article className={`timeline-entry scroll-reveal ${index % 2 ? 'is-right' : 'is-left'}`} key={milestone.title}>
            <div className="timeline-dot"><i>✦</i></div>
            <div className="timeline-card glass-panel">
              <span>{milestone.date}</span>
              <h3>{milestone.title}</h3>
              <p>{milestone.text}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function LoveReasons() {
  return (
    <section className="content-section reasons-section">
      <SectionHeading eyebrow="and this is only the beginning" title="Reasons I" accent="love you." />
      <div className="reasons-message glass-panel scroll-reveal">
        <p>There are not enough words to describe why I love you.</p>
      </div>
    </section>
  );
}

function WishesJar() {
  const [wish, setWish] = useState('Tap the jar and let a little wish find you.');
  const [shake, setShake] = useState(0);
  const [submittedWishes, setSubmittedWishes] = useState([]);

  useEffect(() => {
    if (!supabaseReady) return undefined;
    return subscribeToBirthdayMessages(
      (messages) => setSubmittedWishes(messages
        .filter((message) => message.wish?.trim())
        .map((message) => (message.name?.trim()
          ? `${message.name} wishes you: ${message.wish}`
          : message.wish))),
      () => setSubmittedWishes([]),
    );
  }, []);

  const availableWishes = useMemo(
    () => [...birthdayWishes, ...submittedWishes],
    [submittedWishes],
  );

  const openWish = () => {
    const next = availableWishes[Math.floor(Math.random() * availableWishes.length)];
    setWish(next);
    setShake((value) => value + 1);
  };

  return (
    <section className="content-section jar-section">
      <div className="jar-layout">
        <div className="jar-copy scroll-reveal">
          <p className="eyebrow">a wish just for you</p>
          <h2>Pick a little<br /><em>magic.</em></h2>
          <p>There are a few soft wishes tucked away for your next adventure.</p>
          <div className="wish-message glass-panel"><span>✦</span><p>{wish}</p></div>
        </div>
        <button className={`wish-jar scroll-reveal jar-shake-${shake}`} onClick={openWish} type="button" aria-label="Pick a birthday wish">
          <span className="jar-lid"><i /><i /><i /></span>
          <span className="jar-glass"><b>♥</b><i>✦</i><em>✧</em><small>♥</small></span>
          <span className="jar-label">make<br />a wish</span>
          <span className="jar-shine" />
        </button>
      </div>
    </section>
  );
}

function BirthdayMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(supabaseReady);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabaseReady) return undefined;
    return subscribeToBirthdayMessages(
      (nextMessages) => {
        setMessages(nextMessages);
        setLoading(false);
      },
      () => {
        setError('The messages are taking a little moment to arrive.');
        setLoading(false);
      },
    );
  }, []);

  const visibleMessages = messages;

  return (
    <section className="content-section messages-section" id="messages">
      <SectionHeading eyebrow="sent with so much love" title="Birthday" accent="Messages." />
      <div className="messages-intro scroll-reveal">
        <p>Little notes from the people who are cheering for you today.</p>
        {!supabaseReady && <small>Preview notes — add your Supabase settings to receive messages in real time.</small>}
      </div>
      {loading && <div className="messages-empty glass-panel">Opening the postbox...</div>}
      {error && <div className="messages-empty glass-panel">{error}</div>}
      {!loading && !error && visibleMessages.length === 0 && (
        <div className="messages-empty glass-panel"><span>✧</span><p>Your birthday post is waiting for its first love note.</p></div>
      )}
      <div className="message-grid">
        {!loading && visibleMessages.map((message) => (
          <article className="message-card glass-panel scroll-reveal" key={message.id}>
            <div className="message-card-top">
              <span className="message-avatar">{message.name?.trim().charAt(0).toUpperCase() || '♥'}</span>
              <div><h3>{message.name}</h3><time>{message.date || formatMessageDate(message.timestamp)}</time></div>
              <i>♥</i>
            </div>
            {message.photo_url && <img src={message.photo_url} className="message-photo" alt={`Memory shared by ${message.name}`} />}
            <p>{message.message}</p>
          </article>
        ))}
      </div>
      <a className="send-message-link scroll-reveal" href="/friends">Want to leave a note too? <span>Write one here ↗</span></a>
    </section>
  );
}

function BirthdayContent({ music, onFinal, onSelectPhoto }) {
  const contentRef = useRef(null);

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      const items = gsap.utils.toArray('.scroll-reveal');
      items.forEach((item) => {
        gsap.fromTo(item, { opacity: 0, y: 32 }, {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: item, start: 'top 88%', once: true },
        });
      });
    }, contentRef);
    return () => context.revert();
  }, []);

  return (
    <main className="birthday-content" ref={contentRef}>
      <MusicControls music={music} />
      <LoveLetter />
      <PolaroidGallery onSelect={onSelectPhoto} />
      <RelationshipTimeline />
      <LoveReasons />
      <WishesJar />
      <BirthdayMessages />
      <section className="final-cta content-section scroll-reveal">
        <span className="final-cta-sparkle">✦</span>
        <p className="eyebrow">there is still one more thing</p>
        <h2>Ready for the<br /><em>very last surprise?</em></h2>
        <button className="button button-primary final-button" type="button" onClick={onFinal}>One Last Surprise <i>→</i></button>
      </section>
      <footer className="site-footer">made with all my love <span>♥</span></footer>
    </main>
  );
}

function PhotoLightbox({ photo, onClose }) {
  if (!photo) return null;
  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label="Expanded memory" onClick={onClose}>
      <button type="button" className="lightbox-close" aria-label="Close photo" onClick={onClose}>×</button>
      <figure onClick={(event) => event.stopPropagation()}>
        <img src={photo.image} alt={photo.caption} />
        <figcaption>{photo.caption}</figcaption>
      </figure>
    </div>
  );
}

function FinalSurprise({ onClose }) {
  const fireworks = Array.from({ length: 16 }, (_, index) => index);
  const balloons = Array.from({ length: 9 }, (_, index) => index);
  return (
    <section className="final-surprise" aria-live="polite">
      <AmbientBackdrop night />
      <iframe
        className="final-song"
        title="Final surprise music"
        src="https://www.youtube-nocookie.com/embed/YFB_Lz7grkc?autoplay=1&start=0&controls=0&rel=0&playsinline=1"
        allow="autoplay; encrypted-media"
      />
      <Confetti dense />
      <div className="fireworks" aria-hidden="true">
        {fireworks.map((item) => <i key={item} className={`firework firework-${item + 1}`} />)}
      </div>
      <div className="floating-memories" aria-hidden="true">
        {finalSurprisePhotos.map((photo, index) => (
          <img key={photo.caption} className="floating-memory" style={floatingMemoryStyle(index)} src={photo.image} alt="" />
        ))}
      </div>
      <div className="balloons" aria-hidden="true">
        {balloons.map((item) => <i key={item} className={`balloon balloon-${item + 1}`}><b /></i>)}
      </div>
      <div className="final-copy">
        <p className="eyebrow">for my whole universe</p>
        <span className="final-crown">✦</span>
        <h2>Happy 21<sup>st</sup><br />Birthday</h2>
        <div className="final-heart">♥</div>
        <p>I Love You Always.</p>
        <button className="keep-moment" type="button" onClick={onClose}>keep this moment close <span>↗</span></button>
      </div>
    </section>
  );
}

export function BirthdayExperience() {
  const [phase, setPhase] = useState('loading');
  const [giftOpened, setGiftOpened] = useState(false);
  const [candleState, setCandleState] = useState('unlit');
  const [candleCountdown, setCandleCountdown] = useState(0);
  const [finalOpen, setFinalOpen] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const rootRef = useRef(null);
  const music = useBirthdayMusic();

  useEffect(() => {
    const timer = window.setTimeout(() => setPhase('welcome'), 2350);
    return () => window.clearTimeout(timer);
  }, []);

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      if (phase === 'welcome') {
        gsap.fromTo('.welcome-card > *', { opacity: 0, y: 22 }, { opacity: 1, y: 0, stagger: 0.1, duration: 0.7, ease: 'power3.out' });
      }
      if (phase === 'gift') {
        gsap.fromTo('.gift-scene > *', { opacity: 0, y: 26, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, stagger: 0.12, duration: 0.75, ease: 'back.out(1.4)' });
      }
      if (phase === 'cake') {
        gsap.fromTo('.cake-scene > *', { opacity: 0, y: 28 }, { opacity: 1, y: 0, stagger: 0.12, duration: 0.8, ease: 'power3.out' });
      }
      if (phase === 'experience') {
        gsap.fromTo('.letter-card', { opacity: 0, y: 28, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, duration: 1, ease: 'power3.out' });
      }
    }, rootRef);
    return () => context.revert();
  }, [phase]);

  const openGift = () => {
    if (giftOpened) return;
    setGiftOpened(true);
    window.setTimeout(() => setPhase('cake'), 1450);
  };

  const lightCandle = () => {
    if (candleState !== 'unlit') return;
    setCandleState('lit');
    setCandleCountdown(5);
    music.startMusic();
    [4, 3, 2, 1].forEach((value, index) => {
      window.setTimeout(() => setCandleCountdown(value), (index + 1) * 1000);
    });
    window.setTimeout(() => {
      setCandleCountdown(0);
      setCandleState('blown');
    }, 5000);
    window.setTimeout(() => setPhase('experience'), 5700);
  };

  return (
    <div className={`app-shell phase-${phase} ${candleState === 'lit' ? 'candle-warm' : ''}`} ref={rootRef}>
      <AmbientBackdrop />
      {phase === 'loading' && <LoadingScreen />}
      {phase === 'welcome' && <WelcomeScene onOpen={() => setPhase('gift')} />}
      {phase === 'gift' && <GiftScene opened={giftOpened} onOpen={openGift} />}
      {phase === 'cake' && <CakeScene candleState={candleState} countdown={candleCountdown} onLight={lightCandle} />}
      {phase === 'experience' && <BirthdayContent music={music} onFinal={() => { music.pauseMusic(); setFinalOpen(true); }} onSelectPhoto={setSelectedPhoto} />}
      <PhotoLightbox photo={selectedPhoto} onClose={() => setSelectedPhoto(null)} />
      {finalOpen && <FinalSurprise onClose={() => setFinalOpen(false)} />}
    </div>
  );
}
