import React, { useState, useEffect, useRef } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { 
  Volume2, VolumeX, Eye, EyeOff, Radio,
  CheckCircle, Ticket, Compass, ArrowRight, 
  User, Database, Download, Menu, X
} from 'lucide-react';

/* --- ANIMATION VARIANTS --- */
const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
};
const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.9 } }
};
const stagger = {
  visible: { transition: { staggerChildren: 0.12 } }
};
const slideLeft = {
  hidden: { opacity: 0, x: -50 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
};
const slideRight = {
  hidden: { opacity: 0, x: 50 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
};

/* --- SCROLL-TRIGGERED SECTION WRAPPER --- */
function ScrollReveal({ children, variants = fadeUp, className = '', delay = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div
      ref={ref}
      variants={variants}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      transition={{ delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* --- WEB AUDIO GENERATIVE SYNTHESIZER --- */
class TravelSoundscape {
  constructor() {
    this.ctx = null;
    this.masterVolume = null;
    this.osc1 = null;
    this.osc2 = null;
    this.rainNode = null;
    this.vinylNode = null;
    this.lfo = null;
    this.active = false;
  }

  init() {
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.masterVolume = this.ctx.createGain();
    this.masterVolume.gain.setValueAtTime(0.0, this.ctx.currentTime);
    this.masterVolume.connect(this.ctx.destination);
    this.active = true;

    // Start generating sound layers
    this.startSynthPad();
    this.startRainSynth();
    this.startVinylCrackle();
    
    // Fade in master volume
    this.masterVolume.gain.linearRampToValueAtTime(0.2, this.ctx.currentTime + 3.0);
  }

  // Deep, warm lofi minor chord pad
  startSynthPad() {
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 1.5;
    filter.frequency.setValueAtTime(320, this.ctx.currentTime);
    filter.connect(this.masterVolume);

    // Minor 9th chord frequencies (A minor 9th: A2=110Hz, C3=130Hz, E3=164Hz, G3=196Hz, B3=246Hz)
    const frequencies = [110.0, 164.81, 196.0, 246.94];
    this.oscillators = frequencies.map((freq) => {
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      
      gainNode.gain.setValueAtTime(0.04, this.ctx.currentTime);
      
      osc.connect(gainNode);
      gainNode.connect(filter);
      
      osc.start();
      return osc;
    });

    // LFO to modulate filter frequency (creates swelling movement)
    this.lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    this.lfo.frequency.setValueAtTime(0.08, this.ctx.currentTime); // very slow sweep
    lfoGain.gain.setValueAtTime(120, this.ctx.currentTime); // Sweep range

    this.lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    this.lfo.start();
  }

  // Generative rain sound (filtered white noise)
  startRainSynth() {
    // Generate buffer of white noise
    const bufferSize = 2 * this.ctx.sampleRate;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(800, this.ctx.currentTime);
    filter.Q.value = 0.5;

    const rainGain = this.ctx.createGain();
    rainGain.gain.setValueAtTime(0.03, this.ctx.currentTime);

    whiteNoise.connect(filter);
    filter.connect(rainGain);
    rainGain.connect(this.masterVolume);

    whiteNoise.start();
    this.rainNode = whiteNoise;
  }

  // Generative vinyl crackle (high-pass filtered random impulses)
  startVinylCrackle() {
    const bufferSize = 1 * this.ctx.sampleRate;
    const crackleBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = crackleBuffer.getChannelData(0);
    
    // Add sparse crackles
    for (let i = 0; i < bufferSize; i++) {
      output[i] = 0;
      if (Math.random() < 0.0003) { // very sparse
        output[i] = Math.random() * 2 - 1;
      }
    }

    const vinylNode = this.ctx.createBufferSource();
    vinylNode.buffer = crackleBuffer;
    vinylNode.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(2000, this.ctx.currentTime);

    const vinylGain = this.ctx.createGain();
    vinylGain.gain.setValueAtTime(0.015, this.ctx.currentTime);

    vinylNode.connect(filter);
    filter.connect(vinylGain);
    vinylGain.connect(this.masterVolume);

    vinylNode.start();
    this.vinylNode = vinylNode;
  }

  // Synthesize a satisfying retro airport mechanical click sound
  playTerminalTick() {
    if (!this.ctx || this.ctx.state === 'suspended') return;
    
    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(3500, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.04);
    
    gainNode.gain.setValueAtTime(0.05, this.ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);
    
    osc.connect(gainNode);
    gainNode.connect(this.masterVolume);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.05);
  }

  setVolume(val) {
    if (this.masterVolume) {
      this.masterVolume.gain.setValueAtTime(val, this.ctx.currentTime);
    }
  }

  stop() {
    if (this.masterVolume) {
      this.masterVolume.gain.linearRampToValueAtTime(0.0, this.ctx.currentTime + 0.5);
      setTimeout(() => {
        if (this.ctx) this.ctx.close();
        this.active = false;
      }, 550);
    }
  }
}

/* --- MAIN APP CONTAINER --- */
export default function App() {
  const [bootStep, setBootStep] = useState(0);
  const [bootLogs, setBootLogs] = useState([]);
  const [bootFinished, setBootFinished] = useState(false);
  const [vhsActive, setVhsActive] = useState(true);
  const [audioActive, setAudioActive] = useState(false);
  const [activeSection, setActiveSection] = useState('01');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // Hero background cinematic image slideshow
  const [heroImageIdx, setHeroImageIdx] = useState(0);
  
  // Custom Passport Generator State
  const [passportForm, setPassportForm] = useState({
    name: 'M. WANDERER',
    nationality: 'SLEEPLESS STATE',
    dob: '1998-10-24',
    wandererClass: 'Sleepless Traveler'
  });
  const [avatarIdx, setAvatarIdx] = useState(0);
  const [passportNum, setPassportNum] = useState('OP-9810-2026');
  const [passportIssued, setPassportIssued] = useState(false);
  const [isIssuing, setIsIssuing] = useState(false);
  const [passportLogs, setPassportLogs] = useState([]);

  // Episodes Player State
  const [activeEpisode, setActiveEpisode] = useState(null);
  const [epProgress, setEpProgress] = useState(0);

  // Selected Product State
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Soundscape instance ref
  const soundscapeRef = useRef(null);

  // Hero images for cinematic crossfade loop
  const heroImages = [
    '/images/hero_bg.png',
    '/images/airport_reflection.png',
    '/images/train_interior.png',
    '/images/bar_night.png',
    '/images/conveni_store.png',
  ];

  // Auto-advance hero background every 5s
  useEffect(() => {
    const timer = setInterval(() => {
      setHeroImageIdx(i => (i + 1) % heroImages.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  // Visual avatars mock lists
  const avatars = [
    { name: 'Midnight Girl', src: '/images/hero_bg.png' },
    { name: 'Terminal Solitude', src: '/images/airport_reflection.png' },
    { name: 'Empty Train Carriage', src: '/images/train_interior.png' },
    { name: 'FamilyMart shelter', src: '/images/conveni_store.png' }
  ];

  /* Boot Terminal Logs simulation */
  useEffect(() => {
    const logs = [
      'INITIALIZING TERMINAL SECURITY PROTOCOL...',
      'ESTABLISHING CONNECTION TO SECURE DEPARTURE NETWORK...',
      'SCANNING RETRO GRADE INTERFACES... [OK]',
      'VHS ANALOG GRAPHICS MODULATOR: ACTIVE',
      'WELCOME TO OVERDRINKING PASSPORT IMMIGRATION.',
      'REQUIRED ACTION: TRIGGER IMMIGRATION AUDIO CLEARANCE'
    ];

    if (bootStep < logs.length) {
      const timer = setTimeout(() => {
        setBootLogs(prev => [...prev, logs[bootStep]]);
        setBootStep(bootStep + 1);
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [bootStep]);

  // Handle generative synthesis toggle
  const toggleSoundscape = () => {
    if (!bootFinished) {
      setBootFinished(true);
    }
    if (!audioActive) {
      // Initialize synth
      soundscapeRef.current = new TravelSoundscape();
      soundscapeRef.current.init();
      setAudioActive(true);
      setBootLogs(prev => [...prev, 'CLEARANCE GRANTED. WELCOME SLEEPLESS WANDERER.', 'BOOT PROTOCOL SUCCESSFUL.']);
      
      // Satisfying board mechanical tick sound
      setTimeout(() => {
        if (soundscapeRef.current) soundscapeRef.current.playTerminalTick();
      }, 500);
    } else {
      if (soundscapeRef.current) {
        soundscapeRef.current.stop();
      }
      setAudioActive(false);
    }
  };

  const playClickSound = () => {
    if (audioActive && soundscapeRef.current) {
      soundscapeRef.current.playTerminalTick();
    }
  };

  /* Active Scroll Section detection */
  useEffect(() => {
    const handleScroll = () => {
      const sections = ['arrival', 'immigration', 'city-nights', 'last-train', 'afterparty', 'hangover', 'departure'];
      const scrollPos = window.scrollY + 200;

      for (let i = 0; i < sections.length; i++) {
        const el = document.getElementById(sections[i]);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            const code = `0${i + 1}`;
            if (activeSection !== code) {
              setActiveSection(code);
              // Play split-flap flip tick on change
              if (audioActive && soundscapeRef.current) {
                soundscapeRef.current.playTerminalTick();
              }
            }
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activeSection, audioActive]);

  /* Fictional Passport Issuing Console Sim */
  const handleIssuePassport = (e) => {
    e.preventDefault();
    setIsIssuing(true);
    setPassportLogs([]);
    playClickSound();

    const logs = [
      'INITIATING CITIZEN DATABASE LOGS...',
      `SCANNING NOMAD: ${passportForm.name.toUpperCase()} ...`,
      'CALCULATING LONELINESS VALUE... [COULD BE MET]',
      `SELECTING CLASS: ${passportForm.wandererClass.toUpperCase()}`,
      'INFUSING RETRO WATERMARK HOOD EFFECT...',
      'IMPRINTING STAMP OF APPROVED SLEEPLESS TRAVEL...',
      'GENERATING DIGITAL ID: SUCCESS'
    ];

    logs.forEach((log, idx) => {
      setTimeout(() => {
        setPassportLogs(prev => [...prev, log]);
        if (audioActive && soundscapeRef.current) {
          soundscapeRef.current.playTerminalTick();
        }
        if (idx === logs.length - 1) {
          // Complete issuance
          setTimeout(() => {
            const randomID = `OP-${Math.floor(1000 + Math.random() * 9000)}-${new Date().getFullYear()}`;
            setPassportNum(randomID);
            setPassportIssued(true);
            setIsIssuing(false);
          }, 600);
        }
      }, (idx + 1) * 600);
    });
  };

  /* Fictional Short Episodes Story Book */
  const episodes = [
    {
      id: 'EP.01',
      title: 'LAST TRAIN',
      sub: '最後の電車',
      desc: '午前12時47分、山手線の最終列車。濡れたシートに映る青いネオン、そして車窓を流れる東京の光。不眠症の旅人たちが静かに揺れている。',
      bg: '/images/train_interior.png',
      dialogs: [
        'The last train left the platform at precisely 12:47 AM.',
        'Nobody speaks. We are a collection of strangers connected only by the shared late-night silence.',
        'Outside, Tokyo flashes past—a digital blur of Shibuya neon, rainy overpasses, and distant red towers.',
        'This is the borderland. The transition between the yesterday we survived and the tomorrow we are not yet ready for.'
      ]
    },
    {
      id: 'EP.02',
      title: 'TOKYO 2AM',
      sub: '東京 午前2時',
      desc: '雨のファミリーマートの軒下。缶コーヒーの温かさ、深夜の濡れたアスファルトの匂い。言葉を交わさずとも、同じ夜に属しているという安堵感。',
      bg: '/images/conveni_store.png',
      dialogs: [
        'A warm canned coffee bought at 2 AM acts as an anchor in the dark.',
        'Standing under the convenience store awning, listening to the rain hit the pavement.',
        'A stranger stands next to me, smoking silently, looking at the same reflection on the wet asphalt.',
        'We do not know each other, yet we share this country of sleeplessness.'
      ]
    },
    {
      id: 'EP.03',
      title: 'IMMIGRATION',
      sub: '夜の入国管理',
      desc: '地下のイミグレーションオフィス。空港の薄暗いフライト案内板。国境を越え、眠らない深夜都市へと足を踏み入れるための審査。',
      bg: '/images/airport_reflection.png',
      dialogs: [
        'The border control officer looks at the faded green cover.',
        '"Purpose of travel?" he asks, without looking up.',
        '"To find the moments lost between the songs," I reply.',
        'He stamps the page with red ink. The passport is signed. The gate is open.'
      ]
    },
    {
      id: 'EP.04',
      title: 'HANGOVER LOVE',
      sub: '二日酔いの愛',
      desc: '渋谷のビルとビルの隙間から昇る朝焼け。音楽はまだ耳に残っている。空になったグラスと、朝の冷たい空気に溶けていく寂しさ。',
      bg: '/images/bar_night.png',
      dialogs: [
        'The bass from the underground club still rings softly in my ears.',
        'We sit on the concrete fire escape, watching the sun paint the skyscrapers in cold silver.',
        'A shared sip of water, a tired laugh, and a quiet promise made to a temporary night.',
        'The sunrise always comes too fast. But we saved a slice of the dark.'
      ]
    }
  ];

  /* Fictional E-commerce Boarding Pass Collection */
  const collection = [
    {
      id: 'OP-001',
      title: 'BOARDING PASS HOODIE',
      code: 'FLIGHT-001 / HEAVY WEAVE',
      weight: '500 GSM PREMIUM LOOPBACK COTTON',
      color: 'BLACK / STAGE TEXTURE',
      price: '¥24,200',
      tag: 'DEPARTURE REQUIRED',
      desc: '深夜の冷たい空港ロビーで眠るために設計された超肉厚のヘビーオンス・フーディー。背面に羽田〜ベルリンの深夜フライト便データを搭乗券スタイルでシルクスクリーン印刷。',
      img: '/images/hero_bg.png'
    },
    {
      id: 'OP-002',
      title: 'IMMIGRATION TEE',
      code: 'GATE-09 / COMPACT JERSEY',
      weight: '280 GSM PREMIUM ORGANIC COTTON',
      color: 'OFF-WHITE / RAW AMBER',
      price: '¥11,000',
      tag: 'IMMIGRATION CLEARANCE',
      desc: '入国審査時のスタンプと税関申告書をインスピレーションにデザインされたルーズフィットTシャツ。経年変化を楽しめる特殊なラバープリントを採用。',
      img: '/images/airport_reflection.png'
    },
    {
      id: 'OP-003',
      title: 'LATE-NIGHT ADVISORY CAP',
      code: 'CABIN-03 / TWILL SHIELD',
      weight: '100% ORGANIC COTTON TWILL',
      color: 'DEEP WINE RED / BRASS BUCKLE',
      price: '¥7,800',
      tag: 'NIGHT CRITERIA',
      desc: '「Sleepless Traveler（不眠の旅人）」の刺繍が施されたヴィンテージ加工ダッドキャップ。深夜のタクシー内の眩しい街灯から視線を遮るクラシック・バイザー。',
      img: '/images/train_interior.png'
    },
    {
      id: 'OP-004',
      title: 'PASSPORT HOLDER BAG',
      code: 'TERMINAL-X / MATTE LEATHER',
      weight: 'GENUINE CALFSKIN / STAINLESS ZIP',
      color: 'METALLIC SILVER / DEEP BLACK',
      price: '¥31,900',
      tag: 'PASSPORT SECURE',
      desc: '「OVERDRINKING PASSPORT」を安全に携行するためのミニマルなレザーネックポーチ。パスポート収納用クリアポケットと、深夜タクシーの領収書を収納するスリットポケット付き。',
      img: '/images/bar_night.png'
    }
  ];

  return (
    <>
      {/* VHS scanline overlay effects */}
      {vhsActive && (
        <>
          <div className="crt-overlay" />
          <div className="vhs-noise" />
        </>
      )}

      {/* --- BOOTING LOADING TERMINAL SCREEN --- */}
      <AnimatePresence>
        {!bootFinished && (
          <motion.div 
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.05, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }}
            className="fixed inset-0 bg-[#030406] z-[99999] flex flex-col items-center justify-center p-6 font-mono text-xs crt-flicker"
          >
            <div className="max-w-md w-full glass-panel-orange p-6 border border-[#ff5500]/40 shadow-[0_0_30px_rgba(255,85,0,0.15)]">
              <div className="flex items-center justify-between border-b border-[#ff5500]/20 pb-3 mb-4">
                <span className="text-[#ff5500] font-bold tracking-widest text-sm flex items-center gap-2">
                  <Database className="w-4 h-4 animate-pulse" />
                  OVERDRINKING PASSPORT // OS v1.0
                </span>
                <span className="text-gray-500">HND-SYSTEMS</span>
              </div>
              <div className="space-y-2 text-[#f8fafc] mb-6 min-h-[140px] leading-relaxed">
                {bootLogs.map((log, i) => (
                  <div key={i} className="flex gap-2">
                    <span className="text-[#ff5500]">&gt;</span>
                    <span>{log}</span>
                  </div>
                ))}
                {bootStep < 6 && (
                  <div className="flex gap-2">
                    <span className="text-[#ff5500]">&gt;</span>
                    <span className="inline-block w-2 h-4 bg-white animate-pulse" />
                  </div>
                )}
              </div>

              {bootStep === 6 && (
                <button 
                  onClick={toggleSoundscape}
                  className="w-full btn-cinema btn-cinema-orange text-center justify-center py-4 text-xs font-mono font-bold tracking-widest bg-transparent border border-[#ff5500] hover:bg-[#ff5500] hover:text-[#030406] transition-all duration-300 animate-pulse"
                >
                  COMMENCE TRAVEL SOUNDSCAPE (サウンドスケープ起動)
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- MAIN PAGE WRAPPER --- */}
      <div className={`w-full min-h-screen flex flex-col selection:bg-[#ff5500] selection:text-[#030406] ${vhsActive ? 'crt-flicker' : ''}`}>
        
        {/* --- DYNAMIC HEADER --- */}
        <header className="fixed top-0 left-0 w-full z-50 glass-panel border-b border-white/5 py-4 px-6 md:px-12 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <a 
              href="#arrival" 
              onClick={playClickSound}
              className="text-lg font-editorial font-black tracking-tighter uppercase text-white hover:text-[#ff5500] transition-colors"
            >
              OVERDRINKING PASSPORT
            </a>
            {/* Split flap section indicator */}
            <div className="hidden md:flex items-center gap-2 border-l border-white/10 pl-6 font-mono text-xs">
              <span className="text-gray-500 font-bold">STATUS:</span>
              <div className="split-flap-board py-1 px-2 text-xs flex items-center">
                <span className="text-[#ff5500] tracking-widest font-mono font-bold animate-pulse">
                  SEC_{activeSection}
                </span>
              </div>
            </div>
          </div>

          {/* Desktop Menu navigation */}
          <nav className="hidden lg:flex items-center gap-8 font-mono text-xs tracking-widest text-[#94a3b8]">
            <a href="#immigration" onClick={playClickSound} className="hover:text-white transition-colors">02 IMMIGRATION</a>
            <a href="#episodes" onClick={playClickSound} className="hover:text-white transition-colors">03 EPISODES</a>
            <a href="#collection" onClick={playClickSound} className="hover:text-white transition-colors">04 COLLECTION</a>
            <a href="#journal" onClick={playClickSound} className="hover:text-white transition-colors">05 JOURNAL</a>
            <a href="#gallery" onClick={playClickSound} className="hover:text-white transition-colors">06 GALLERY</a>
          </nav>

          {/* Controls Panel */}
          <div className="flex items-center gap-4">
            {/* VHS overlay toggle */}
            <button 
              onClick={() => { setVhsActive(!vhsActive); playClickSound(); }}
              className="p-2 border border-white/10 rounded hover:border-[#ff5500]/50 text-gray-400 hover:text-white transition-colors"
              title="Toggle Retro VHS Scanlines"
            >
              {vhsActive ? <EyeOff className="w-4 h-4 text-[#ff5500]" /> : <Eye className="w-4 h-4" />}
            </button>
            {/* Generative ambient synth sound toggle */}
            <button 
              onClick={toggleSoundscape}
              className="p-2 border border-white/10 rounded hover:border-[#ff5500]/50 text-gray-400 hover:text-white transition-colors"
              title="Toggle Generative Lofi Soundscape"
            >
              {audioActive ? <Volume2 className="w-4 h-4 text-[#00f0ff] animate-pulse" /> : <VolumeX className="w-4 h-4" />}
            </button>
            {/* Fictional digital passport link shortcut */}
            <a 
              href="#immigration" 
              onClick={playClickSound}
              className="hidden sm:inline-flex items-center gap-2 btn-cinema btn-cinema-orange py-2 px-4 text-xs font-mono"
            >
              <Ticket className="w-3.5 h-3.5" />
              ISSUE PASSPORT
            </a>

            {/* Mobile menu trigger */}
            <button 
              onClick={() => { setMobileMenuOpen(!mobileMenuOpen); playClickSound(); }}
              className="lg:hidden p-2 text-gray-400 hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </header>

        {/* Mobile Menu Slider */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 bg-[#030406]/95 z-40 flex flex-col justify-center p-8 font-mono space-y-6 text-lg border-b border-white/10">
            <a href="#arrival" onClick={() => { setMobileMenuOpen(false); playClickSound(); }} className="hover:text-[#ff5500]">01 ARRIVAL</a>
            <a href="#immigration" onClick={() => { setMobileMenuOpen(false); playClickSound(); }} className="hover:text-[#ff5500]">02 IMMIGRATION</a>
            <a href="#episodes" onClick={() => { setMobileMenuOpen(false); playClickSound(); }} className="hover:text-[#ff5500]">03 EPISODES</a>
            <a href="#collection" onClick={() => { setMobileMenuOpen(false); playClickSound(); }} className="hover:text-[#ff5500]">04 COLLECTION</a>
            <a href="#journal" onClick={() => { setMobileMenuOpen(false); playClickSound(); }} className="hover:text-[#ff5500]">05 JOURNAL</a>
            <a href="#gallery" onClick={() => { setMobileMenuOpen(false); playClickSound(); }} className="hover:text-[#ff5500]">06 GALLERY</a>
            <div className="pt-6 border-t border-white/10">
              <a 
                href="#immigration" 
                onClick={() => { setMobileMenuOpen(false); playClickSound(); }}
                className="w-full btn-cinema btn-cinema-orange justify-center py-3 text-sm"
              >
                ISSUE PASSPORT
              </a>
            </div>
          </div>
        )}

        {/* --- HERO / SECTION 01 ARRIVAL --- */}
        <section 
          id="arrival" 
          className="relative min-h-screen flex flex-col justify-between pt-36 pb-20 px-6 md:px-12 overflow-hidden"
        >
          {/* Cinematic crossfade background slideshow */}
          <div className="absolute inset-0 z-0">
            <AnimatePresence mode="sync">
              <motion.div
                key={heroImageIdx}
                initial={{ opacity: 0, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1.0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 2.0, ease: 'easeInOut' }}
                className="absolute inset-0 bg-cover bg-center"
                style={{
                  backgroundImage: `url('${heroImages[heroImageIdx]}')`,
                  filter: 'brightness(0.45) saturate(0.85)'
                }}
              />
            </AnimatePresence>
            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#030406]/20 via-transparent to-[#030406]" />
            {/* Subtle scanline grid */}
            <div className="absolute inset-0 bg-transparent bg-[radial-gradient(rgba(255,255,255,0.012)_1px,transparent_1px)] [background-size:16px_16px]" />
          </div>

          {/* Fictional flight index watermark */}
          <div className="absolute top-28 right-6 md:right-12 text-right font-mono text-xs text-white/15 select-none z-10">
            <div>TERMINAL // OVERDRINKING // DEPARTURE</div>
            <div>STATUS: FLIGHT BOARDING // ALL GATES CLEAR</div>
          </div>

          {/* Hero image dot indicators */}
          <div className="absolute bottom-24 left-1/2 -translate-x-1/2 flex gap-2 z-10">
            {heroImages.map((_, i) => (
              <button
                key={i}
                onClick={() => setHeroImageIdx(i)}
                className={`w-6 h-0.5 transition-all duration-500 ${i === heroImageIdx ? 'bg-[#ff5500]' : 'bg-white/20'}`}
              />
            ))}
          </div>

          <motion.div
            className="my-auto max-w-5xl relative z-10"
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
          >
            <motion.span
              className="font-mono text-sm tracking-widest text-[#ff5500] font-bold block mb-4 glow-text-orange"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
            >
              // SECTION 01: THE ARRIVAL TERMINAL
            </motion.span>
            <h1 className="editorial-title text-5xl sm:text-7xl md:text-9xl text-white font-black leading-none mb-6">
              WELCOME TO<br/>
              OVERDRINKING<br/>
              PASSPORT
            </h1>
            <p className="font-sans text-base sm:text-lg md:text-2xl text-slate-300 max-w-2xl font-light mb-8 leading-relaxed">
              深夜の国、眠らない駅、午前2時のコンビニ。<br className="hidden sm:block"/>
              これはお酒を祝うものではない。夜を愛し、孤独と音楽、そして共有された記憶を持つ人々のための「仮想パスポート」。
            </p>

            <div className="flex flex-wrap gap-4">
              <a 
                href="#immigration" 
                onClick={playClickSound}
                className="btn-cinema btn-cinema-orange font-bold text-xs"
              >
                ENTER IMMIGRATION
              </a>
              <a 
                href="#immigration" 
                onClick={playClickSound}
                className="btn-cinema btn-cinema-blue font-bold text-xs"
              >
                ISSUE YOUR PASSPORT
              </a>
            </div>
          </motion.div>

          {/* Section footer scrolling hints */}
          <div className="flex items-center justify-between border-t border-white/10 pt-6 font-mono text-[10px] text-[#94a3b8] tracking-widest uppercase relative z-10">
            <div className="flex items-center gap-2">
              <Compass className="w-3.5 h-3.5 text-[#00f0ff] animate-spin" />
              <span className="hidden sm:inline">COORDINATES: TOKYO 35.6762° N, 139.6503° E</span>
              <span className="sm:hidden">TOKYO 35°N</span>
            </div>
            <div>SCROLL TO DESCEND &gt;&gt;</div>
          </div>
        </section>


        {/* --- SECTION 02: IMMIGRATION & MEMBERSHIP PASSPORT --- */}
        <section id="immigration" className="py-24 px-6 md:px-12 bg-[#06090e] border-t border-white/5 relative">
          <div className="absolute inset-0 bg-transparent bg-[radial-gradient(rgba(255,93,0,0.01)_1px,transparent_1px)] [background-size:24px_24px] pointer-events:none" />
          
          <div className="max-w-7xl mx-auto">
            <ScrollReveal className="mb-16">
              <span className="section-heading-number block mb-2">// 02 IMMIGRATION PORTAL</span>
              <h2 className="editorial-title text-4xl md:text-6xl text-white">ISSUE YOUR DIGITAL PASSPORT</h2>
              <p className="font-mono text-xs text-gray-500 mt-2">夜の国へ旅立つための「身分証明書」をオンライン発行します。</p>
            </ScrollReveal>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              
              {/* Form Input fields */}
              <div className="lg:col-span-6 glass-panel p-6 sm:p-8 rounded-lg border border-white/10 shadow-[0_15px_50px_rgba(0,0,0,0.8)]">
                <div className="flex items-center gap-3 border-b border-white/10 pb-4 mb-6">
                  <Database className="w-5 h-5 text-[#ff5500]" />
                  <h3 className="font-mono text-sm tracking-wider font-bold uppercase text-[#ff5500]">IMMIGRATION SYSTEM DATA-INPUT</h3>
                </div>

                <form onSubmit={handleIssuePassport} className="space-y-6 font-mono text-xs">
                  <div>
                    <label className="block text-gray-400 uppercase tracking-widest mb-2">FULL NAME (ローマ字)</label>
                    <input 
                      type="text" 
                      value={passportForm.name}
                      onChange={(e) => setPassportForm({...passportForm, name: e.target.value})}
                      required
                      placeholder="e.g. TAKURO KANO"
                      className="w-full bg-[#030406] border border-white/15 py-3 px-4 rounded text-white focus:outline-none focus:border-[#ff5500] uppercase text-sm tracking-wider"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-gray-400 uppercase tracking-widest mb-2">NATIONALITY (国籍)</label>
                      <input 
                        type="text" 
                        value={passportForm.nationality}
                        onChange={(e) => setPassportForm({...passportForm, nationality: e.target.value})}
                        required
                        className="w-full bg-[#030406] border border-white/15 py-3 px-4 rounded text-white focus:outline-none focus:border-[#ff5500] uppercase tracking-wider"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-400 uppercase tracking-widest mb-2">DATE OF BIRTH (生年月日)</label>
                      <input 
                        type="date" 
                        value={passportForm.dob}
                        onChange={(e) => setPassportForm({...passportForm, dob: e.target.value})}
                        required
                        className="w-full bg-[#030406] border border-white/15 py-3 px-4 rounded text-white focus:outline-none focus:border-[#ff5500] tracking-wider"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-gray-400 uppercase tracking-widest mb-2">NIGHT CLASS (深夜の役割)</label>
                    <select 
                      value={passportForm.wandererClass}
                      onChange={(e) => setPassportForm({...passportForm, wandererClass: e.target.value})}
                      className="w-full bg-[#030406] border border-white/15 py-3 px-4 rounded text-white focus:outline-none focus:border-[#ff5500] text-xs font-mono uppercase tracking-wider"
                    >
                      <option value="Sleepless Traveler">Sleepless Traveler (不眠の旅人)</option>
                      <option value="2AM Philosopher">2AM Philosopher (午前2時の哲学者)</option>
                      <option value="Midnight Pilgrim">Midnight Pilgrim (深夜の巡礼者)</option>
                      <option value="Sober Dreamer">Sober Dreamer (静かな夢想家)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-400 uppercase tracking-widest mb-2">SELECT PORTRAIT AVATAR (アバター画像選択)</label>
                    <div className="grid grid-cols-4 gap-2">
                      {avatars.map((av, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => { setAvatarIdx(idx); playClickSound(); }}
                          className={`relative aspect-square border rounded overflow-hidden transition-all duration-300 ${avatarIdx === idx ? 'border-[#00f0ff] ring-2 ring-[#00f0ff]/30 scale-95' : 'border-white/10 opacity-60 hover:opacity-100'}`}
                        >
                          <img src={av.src} alt={av.name} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    disabled={isIssuing}
                    className="w-full btn-cinema btn-cinema-orange py-4 text-xs font-bold font-mono tracking-widest uppercase transition-all duration-300"
                  >
                    {isIssuing ? 'PROSECUTING DATABASE...' : 'ISSUE NEW DIGITAL PASSPORT (パスポートを発行する)'}
                  </button>
                </form>

                {/* Form Processing logs console */}
                {passportLogs.length > 0 && (
                  <div className="mt-4 p-4 bg-[#030406] rounded border border-white/10 font-mono text-[10px] text-emerald-400 leading-relaxed max-h-[120px] overflow-y-auto">
                    {passportLogs.map((log, idx) => (
                      <div key={idx} className="flex gap-2">
                        <span>[+]</span>
                        <span>{log}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Passport Output Rendering Preview */}
              <div className="lg:col-span-6 flex flex-col items-center justify-center relative">
                
                {/* Visual Glassmorphic Passport card wrapper */}
                <div className={`passport-card ${passportIssued ? 'opacity-100 scale-100' : 'opacity-40 scale-95 blur-[1px]'}`}>
                  {/* Hologram holographic circular seal */}
                  <div className="passport-holo-seal">
                    OVERDRINKING<br/>PASSPORT
                  </div>

                  {/* Red stamp overlay */}
                  {passportIssued && (
                    <div className="passport-stamp bottom-6 left-12 rotate-[-25deg]"></div>
                  )}

                  <div className="flex h-full gap-4">
                    {/* Portrait Photo column */}
                    <div className="w-[110px] h-[140px] bg-[#030406] rounded border border-white/10 overflow-hidden relative z-10 flex-shrink-0">
                      <img src={avatars[avatarIdx].src} className="w-full h-full object-cover filter grayscale contrast-125" alt="Passport Portrait" />
                      <div className="absolute inset-0 bg-gradient-to-t from-emerald-500/10 to-transparent mix-blend-color" />
                    </div>

                    {/* Metadata column */}
                    <div className="flex-grow flex flex-col justify-between font-mono text-[9px] text-[#cbd5e1] leading-relaxed relative z-10">
                      <div>
                        <div className="text-gray-500 text-[8px] uppercase tracking-wider mb-0.5">DOCUMENT SYSTEM TYPE</div>
                        <div className="text-emerald-400 font-bold uppercase text-[10px] tracking-wider mb-2">OVERDRINKING PASSPORT // REGISTED</div>
                        
                        <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-left">
                          <div>
                            <span className="text-gray-500 block uppercase text-[7px]">SURNAME / NAME</span>
                            <span className="font-bold text-white uppercase text-[9px] block tracking-wider max-w-[100px] truncate">{passportForm.name}</span>
                          </div>
                          <div>
                            <span className="text-gray-500 block uppercase text-[7px]">PASSPORT NO.</span>
                            <span className="font-bold text-white block text-[9px] tracking-wider">{passportNum}</span>
                          </div>
                          <div>
                            <span className="text-gray-500 block uppercase text-[7px]">NATIONALITY</span>
                            <span className="font-bold text-[#cbd5e1] uppercase text-[9px] block tracking-wider">{passportForm.nationality}</span>
                          </div>
                          <div>
                            <span className="text-gray-500 block uppercase text-[7px]">DATE OF BIRTH</span>
                            <span className="font-bold text-[#cbd5e1] block text-[9px] tracking-wider">{passportForm.dob}</span>
                          </div>
                          <div className="col-span-2">
                            <span className="text-gray-500 block uppercase text-[7px]">CLASS CATEGORY</span>
                            <span className="font-bold text-[#00f0ff] uppercase text-[9px] block tracking-wider">{passportForm.wandererClass}</span>
                          </div>
                        </div>
                      </div>

                      {/* Barcode bottom watermark */}
                      <div className="mt-2 pt-2 border-t border-white/5 flex items-center justify-between">
                        <div className="font-sans text-[6px] tracking-widest text-slate-500">
                          OP-&lt;&lt;SYSTEMS&lt;&lt;NOMAD&lt;&lt;TOKYO&lt;&lt;98370122
                        </div>
                        {/* Interactive barcode */}
                        <div className="w-16 h-4 bg-white/5 relative overflow-hidden flex-shrink-0 flex items-center">
                          <div className="absolute inset-0 flex justify-between gap-[1px] p-[2px]">
                            <div className="w-[2px] bg-white h-full" />
                            <div className="w-[1px] bg-white h-full" />
                            <div className="w-[3px] bg-white h-full" />
                            <div className="w-[1px] bg-white h-full" />
                            <div className="w-[2px] bg-white h-full" />
                            <div className="w-[4px] bg-white h-full" />
                            <div className="w-[1px] bg-white h-full" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {!passportIssued && !isIssuing && (
                  <div className="absolute inset-0 bg-[#06090e]/40 backdrop-filter blur-[2px] flex items-center justify-center">
                    <div className="glass-panel py-3 px-6 rounded border border-white/10 font-mono text-xs text-center flex flex-col items-center gap-2">
                      <User className="w-5 h-5 text-gray-500" />
                      <span>INPUT YOUR METADATA FOR APPROVAL</span>
                    </div>
                  </div>
                )}

                {passportIssued && (
                  <div className="mt-8 flex flex-col items-center gap-3 font-mono text-xs text-emerald-400 animate-fade-in text-center">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      <span>YOUR ENTRY TO THE NIGHT IS APPROVED</span>
                    </div>
                    <button 
                      onClick={() => { window.print(); playClickSound(); }}
                      className="inline-flex items-center gap-2 btn-cinema py-2 px-4 border-emerald-400/30 text-emerald-400 hover:bg-emerald-400 hover:text-black text-[10px]"
                    >
                      <Download className="w-3 h-3" />
                      PRINT / PRINT YOUR PASSPORT
                    </button>
                  </div>
                )}

              </div>
            </div>
          </div>
        </section>

        
        {/* --- DEPARTURE BOARD INTERMEDIATE SECTION --- */}
        <section id="departure-board" className="bg-black py-16 px-6 md:px-12 border-t border-b border-white/5">
          <div className="max-w-7xl mx-auto flex flex-col items-center justify-center text-center">
            <span className="font-mono text-xs text-gray-500 uppercase tracking-widest block mb-4">// TIME TABLE // FLIGHT TRANSITIONS</span>
            
            {/* Immersive Airport Departure Flipping board */}
            <div className="split-flap-board max-w-full flex-wrap justify-center py-4 px-6 gap-2">
              <span className="font-mono text-lg md:text-2xl font-bold tracking-widest text-[#ff5500] uppercase glow-text-orange animate-pulse">
                TOKYO-2AM // BERLIN-4AM // NEWYORK-11PM // PARIS-3AM
              </span>
            </div>
            <p className="font-mono text-[10px] text-[#94a3b8] tracking-wider uppercase mt-4">
              ALL STATIONS OPEN // SLEEPLESS WANDERERS ASSIGNED TO CURRENT GATES
            </p>
          </div>
        </section>


        {/* --- DYNAMIC STORIES: SECTIONS 03 TO 07 --- */}
        <section id="city-nights" className="py-24 px-6 md:px-12 bg-[#030406] relative">
          <div className="max-w-6xl mx-auto space-y-24">
            
            {/* SECTION 03 CITY NIGHTS */}
            <ScrollReveal className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
              <div className="section-story-card">
                <span className="section-heading-number block mb-2">03 // CITY NIGHTS</span>
                <h3 className="editorial-title text-3xl sm:text-5xl text-white mb-6">THE NEON SOUL</h3>
                <p className="font-sans text-sm text-[#cbd5e1] leading-relaxed mb-6 font-light">
                  夜は、日中の窮屈な役割から解放される時間。雨に濡れたアスファルトが街灯を反射し、まるで仮想現実のサイバーパンク・ワールドへと姿を変える。<br/>
                  東京、ソウル、バンコク、ベルリン。深夜の空気はどこか甘く、静かで、冷たい。
                </p>
                <div className="inline-flex gap-2">
                  <span className="terminal-badge terminal-badge-orange">TOKYO APARTMENT</span>
                  <span className="terminal-badge terminal-badge-muted">2:00 AM</span>
                </div>
              </div>
              <div className="rounded-lg overflow-hidden border border-white/10 aspect-video shadow-[0_15px_40px_rgba(0,0,0,0.6)]">
                <img src="/images/hero_bg.png" className="w-full h-full object-cover grayscale-[20%] contrast-110" alt="City Nights" />
              </div>
            </ScrollReveal>

            {/* SECTION 04 LAST TRAIN */}
            <ScrollReveal id="last-train" className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center pt-16">
              <div className="rounded-lg overflow-hidden border border-white/10 aspect-video shadow-[0_15px_40px_rgba(0,0,0,0.6)] md:order-2">
                <img src="/images/train_interior.png" className="w-full h-full object-cover grayscale-[20%] contrast-110" alt="Last Train" />
              </div>
              <div className="section-story-card md:order-1">
                <span className="section-heading-number block mb-2">04 // LAST TRAIN</span>
                <h3 className="editorial-title text-3xl sm:text-5xl text-white mb-6">THE FINAL EXIT</h3>
                <p className="font-sans text-sm text-[#cbd5e1] leading-relaxed mb-6 font-light">
                  最後の電車が駅を出る。それに乗り遅れること、あるいは乗ること。それは深夜の旅人たちの最初の境界線。<br/>
                  無音の車内に揺られながら、窓ガラスに映るぼやけた自身の姿と、過ぎ去る街並みを眺める。孤独が最も美しく、深く染み込んでいく瞬間。
                </p>
                <div className="inline-flex gap-2">
                  <span className="terminal-badge terminal-badge-blue">YAMANOTE LINE</span>
                  <span className="terminal-badge terminal-badge-muted">12:47 AM</span>
                </div>
              </div>
            </ScrollReveal>

            {/* SECTION 05 AFTERPARTY */}
            <ScrollReveal id="afterparty" className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center pt-16">
              <div className="section-story-card">
                <span className="section-heading-number block mb-2">05 // AFTERPARTY</span>
                <h3 className="editorial-title text-3xl sm:text-5xl text-white mb-6">THE QUIET SHELTER</h3>
                <p className="font-sans text-sm text-[#cbd5e1] leading-relaxed mb-6 font-light">
                  喧騒の後のアンダーグラウンド・バー。流れるローファイ・ジャズと、レコードのクラックル音。<br/>
                  お互いの名前も知らない隣の席の客と交わす、たわいもない会話。アルコールを飲むのではなく、ただ「時間」と「音楽」を分かち合うためのシェルター。
                </p>
                <div className="inline-flex gap-2">
                  <span className="terminal-badge terminal-badge-green">BAR ODD WORLD</span>
                  <span className="terminal-badge terminal-badge-muted">3:30 AM</span>
                </div>
              </div>
              <div className="rounded-lg overflow-hidden border border-white/10 aspect-video shadow-[0_15px_40px_rgba(0,0,0,0.6)]">
                <img src="/images/bar_night.png" className="w-full h-full object-cover grayscale-[20%] contrast-110" alt="Afterparty" />
              </div>
            </ScrollReveal>

            {/* SECTION 06 HANGOVER MEMORIES */}
            <ScrollReveal id="hangover" className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center pt-16">
              <div className="rounded-lg overflow-hidden border border-white/10 aspect-video shadow-[0_15px_40px_rgba(0,0,0,0.6)] md:order-2">
                <img src="/images/conveni_store.png" className="w-full h-full object-cover grayscale-[20%] contrast-110" alt="Hangover Memories" />
              </div>
              <div className="section-story-card md:order-1">
                <span className="section-heading-number block mb-2">06 // HANGOVER MEMORIES</span>
                <h3 className="editorial-title text-3xl sm:text-5xl text-white mb-6">CONVENI SOUL</h3>
                <p className="font-sans text-sm text-[#cbd5e1] leading-relaxed mb-6 font-light">
                  午前4時半、白んでいくビル群を背景にファミリーマートの看板が輝く。<br/>
                  冷えた体を温める温かいドリンクと、どこか懐かしく、胸が締め付けられるような朝の空気。失われた夜へのノスタルジーがそこに残っている。
                </p>
                <div className="inline-flex gap-2">
                  <span className="terminal-badge terminal-badge-orange">FAMILY MART</span>
                  <span className="terminal-badge terminal-badge-muted">4:30 AM</span>
                </div>
              </div>
            </ScrollReveal>

            {/* SECTION 07 DEPARTURE */}
            <ScrollReveal id="departure" className="pt-24 pb-12 text-center max-w-2xl mx-auto border-t border-white/5">
              <span className="section-heading-number block mb-2">// 07 DEPARTURE GATE</span>
              <h3 className="editorial-title text-4xl md:text-6xl text-white mb-6">READY TO DEPART?</h3>
              <p className="font-sans text-sm text-gray-400 mb-8 font-light">
                パスポートはスタンプされ、夜は終わりに近づきます。しかし、この記憶とコミュニティは旅を続けます。<br/>
                私たちが再び夜に身を投じる時まで、ゲートは開かれたままです。
              </p>
              <a 
                href="#collection" 
                onClick={playClickSound}
                className="btn-cinema btn-cinema-orange font-bold text-xs inline-flex items-center gap-2"
              >
                ENTER DEPARTURE GATE (ショップへ進む)
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </ScrollReveal>

          </div>
        </section>


        {/* --- EPISODES SECTION: ANIME NARRATIVES VISUAL NOVEL --- */}
        <section id="episodes" className="py-24 px-6 md:px-12 bg-[#06090e] border-t border-white/5 relative">
          <div className="max-w-7xl mx-auto">
            <ScrollReveal className="mb-16">
              <span className="section-heading-number block mb-2">// INTERACTIVE DATABASE STORIES</span>
              <h2 className="editorial-title text-4xl md:text-6xl text-white">EPISODES</h2>
              <p className="font-mono text-xs text-gray-500 mt-2">夜の国に生きる旅人たちの、4つの短いアニメーション・ストーリー。</p>
            </ScrollReveal>

            {/* Episodes List grid — stagger reveal */}
            <motion.div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
              variants={stagger}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
            >
              {episodes.map((ep, idx) => (
                <motion.div
                  key={idx}
                  variants={fadeUp}
                  onClick={() => { setActiveEpisode(ep); setEpProgress(0); playClickSound(); }}
                  className="episode-card cursor-pointer group bg-[#080d16] rounded-lg overflow-hidden border border-white/5 shadow-lg flex flex-col justify-between"
                >
                  <div className="aspect-video relative overflow-hidden">
                    <img src={ep.bg} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" alt={ep.title} />
                    <div className="absolute inset-0 bg-[#030406]/30 group-hover:bg-transparent transition-colors duration-300" />
                    <div className="absolute top-3 left-3 bg-[#030406]/75 border border-white/10 px-2 py-0.5 rounded font-mono text-[9px] text-[#ff5500]">
                      {ep.id}
                    </div>
                  </div>
                  <div className="p-5 flex-grow flex flex-col justify-between">
                    <div>
                      <div className="flex items-baseline gap-2 mb-2">
                        <h3 className="font-editorial font-black text-xl text-white tracking-wide uppercase">{ep.title}</h3>
                        <span className="font-mono text-[10px] text-gray-500">{ep.sub}</span>
                      </div>
                      <p className="font-sans text-xs text-gray-400 font-light leading-relaxed mb-6">{ep.desc}</p>
                    </div>
                    <span className="font-mono text-[9px] text-[#ff5500] uppercase tracking-widest flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      LAUCH EPISODE (ストーリー再生) &gt;
                    </span>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Immersive Episode Story Visual Novel Player Overlay Modal */}
        {activeEpisode && (
          <div className="fixed inset-0 bg-[#030406] z-[9999] flex flex-col justify-between p-6 md:p-12 crt-flicker">
            
            {/* Modal absolute background */}
            <div 
              className="absolute inset-0 bg-cover bg-center transition-all duration-700 filter saturate-[0.8] brightness-[0.4]"
              style={{ backgroundImage: `linear-gradient(rgba(3, 4, 6, 0.4), #030406), url('${activeEpisode.bg}')` }}
            />

            {/* Modal header */}
            <div className="relative z-10 flex items-center justify-between border-b border-white/10 pb-4 font-mono text-xs">
              <span className="text-[#ff5500] tracking-widest font-bold">
                PLAYING: {activeEpisode.id} // {activeEpisode.title}
              </span>
              <button 
                onClick={() => { setActiveEpisode(null); playClickSound(); }}
                className="inline-flex items-center gap-1 text-gray-400 hover:text-white border border-white/10 rounded py-1 px-3 hover:border-red-500/50"
              >
                <X className="w-3.5 h-3.5" />
                CLOSE PORTAL
              </button>
            </div>

            {/* Modal content dialog typewriter area */}
            <div className="relative z-10 my-auto max-w-4xl mx-auto text-center py-12 px-6 rounded-lg glass-panel border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.8)]">
              {/* Anime subtitle visual novel overlay style */}
              <p className="font-typewriter text-xl sm:text-2xl md:text-3xl text-white font-light leading-relaxed min-h-[140px] flex items-center justify-center">
                “{activeEpisode.dialogs[epProgress]}”
              </p>
              
              {/* Dynamic Subtitle display */}
              <div className="font-mono text-[10px] text-gray-500 tracking-wider uppercase mt-4">
                SUBTITLE // INDEX {epProgress + 1} OF {activeEpisode.dialogs.length}
              </div>
            </div>

            {/* Modal progress controls */}
            <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 font-mono text-xs">
              <div>
                {/* Visual Novel Progress indicators */}
                <div className="flex gap-2">
                  {activeEpisode.dialogs.map((_, idx) => (
                    <div 
                      key={idx} 
                      className={`w-8 h-1 transition-colors duration-300 ${epProgress >= idx ? 'bg-[#ff5500]' : 'bg-white/10'}`} 
                    />
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                {epProgress > 0 && (
                  <button 
                    onClick={() => { setEpProgress(epProgress - 1); playClickSound(); }}
                    className="btn-cinema py-2 px-4 border-white/15"
                  >
                    PREV
                  </button>
                )}
                
                {epProgress < activeEpisode.dialogs.length - 1 ? (
                  <button 
                    onClick={() => { setEpProgress(epProgress + 1); playClickSound(); }}
                    className="btn-cinema btn-cinema-orange py-2 px-5 font-bold"
                  >
                    NEXT INDEX &gt;
                  </button>
                ) : (
                  <button 
                    onClick={() => { setActiveEpisode(null); playClickSound(); }}
                    className="btn-cinema btn-cinema-blue py-2 px-5 font-bold"
                  >
                    STAMP COMPLETE & CLOSE
                  </button>
                )}
              </div>
            </div>
          </div>
        )}


        {/* --- COLLECTION SECTION: BOARDING PASS PRODUCTS --- */}
        <section id="collection" className="py-24 px-6 md:px-12 bg-[#030406] border-t border-white/5 relative">
          <div className="max-w-7xl mx-auto">
            <ScrollReveal className="mb-16">
              <span className="section-heading-number block mb-2">// HIGH-END APPAREL COLLECTION</span>
              <h2 className="editorial-title text-4xl md:text-6xl text-white">BOARDING CARD WEAR</h2>
              <p className="font-mono text-xs text-gray-500 mt-2">搭乗券や税関申告カードに見立てた、実験的なアパレル・コレクション。</p>
            </ScrollReveal>

            {/* Collection Grid — stagger */}
            <motion.div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
              variants={stagger}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
            >
              {collection.map((item, idx) => (
                <motion.div
                  key={idx}
                  variants={fadeUp}
                  onClick={() => { setSelectedProduct(item); playClickSound(); }}
                  className="glass-panel p-5 rounded-lg border border-white/5 hover:border-[#ff5500]/50 transition-all duration-300 cursor-pointer flex flex-col justify-between group shadow-md"
                >
                  <div className="aspect-[3/4] bg-[#06090e] rounded overflow-hidden mb-5 relative">
                    <img src={item.img} className="w-full h-full object-cover filter grayscale contrast-125 transition-all duration-500 group-hover:scale-102" alt={item.title} />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#030406] to-transparent opacity-70" />
                    
                    {/* Visual Stamp over product card */}
                    <div className="absolute top-4 right-4 bg-[#ff5500]/10 border border-[#ff5500]/30 text-[#ff5500] font-mono text-[8px] py-1 px-2 uppercase rounded-sm">
                      {item.tag}
                    </div>
                  </div>

                  {/* Fictional Boarding Ticket details block */}
                  <div className="font-mono text-xs text-left leading-relaxed">
                    <div className="text-gray-500 text-[8px] uppercase tracking-widest">{item.code}</div>
                    <h3 className="font-editorial text-lg text-white font-bold tracking-wide uppercase mt-1 mb-2 group-hover:text-[#ff5500] transition-colors">{item.title}</h3>
                    
                    <div className="border-t border-white/10 pt-2 flex items-center justify-between text-gray-400">
                      <span>{item.price}</span>
                      <span className="text-gray-500 text-[9px] uppercase tracking-wider">{item.weight.split(' ')[0]} G</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Immersive Product Details Ticket Modal Overlay */}
        {selectedProduct && (
          <div className="fixed inset-0 bg-[#030406]/90 z-[9999] flex items-center justify-center p-4 backdrop-filter blur-sm crt-flicker">
            <div className="max-w-2xl w-full bg-[#080d16] border border-white/10 rounded-lg overflow-hidden shadow-2xl flex flex-col md:flex-row relative">
              
              <button 
                onClick={() => { setSelectedProduct(null); playClickSound(); }}
                className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded border border-white/10 bg-[#030406]/50 z-25"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Product Visual */}
              <div className="w-full md:w-1/2 aspect-square md:aspect-auto bg-[#030406] overflow-hidden relative">
                <img src={selectedProduct.img} className="w-full h-full object-cover filter grayscale contrast-125" alt={selectedProduct.title} />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080d16] to-transparent opacity-60" />
              </div>

              {/* Product Visa ticket info */}
              <div className="w-full md:w-1/2 p-6 sm:p-8 flex flex-col justify-between font-mono text-xs text-[#cbd5e1] leading-relaxed">
                <div>
                  <span className="text-[#ff5500] text-[8px] uppercase tracking-widest block mb-1">
                    {selectedProduct.code}
                  </span>
                  <h3 className="font-editorial text-2xl font-black text-white tracking-wide uppercase mb-4">
                    {selectedProduct.title}
                  </h3>
                  
                  <div className="space-y-3 border-t border-b border-white/10 py-4 mb-4">
                    <div>
                      <span className="text-gray-500 block uppercase text-[8px]">MATERIAL / SPECIFICATION</span>
                      <span className="font-bold text-white text-[10px] uppercase tracking-wider">{selectedProduct.weight}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block uppercase text-[8px]">COLOR / FINISH</span>
                      <span className="font-bold text-white text-[10px] uppercase tracking-wider">{selectedProduct.color}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block uppercase text-[8px]">DESCRIPTION / 製作ノート</span>
                      <p className="font-sans text-[10px] text-gray-400 font-light mt-1 leading-relaxed">
                        {selectedProduct.desc}
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-baseline mb-4 text-base font-bold text-white">
                    <span>TOTAL PRICE:</span>
                    <span className="text-[#ff5500] text-lg font-mono">{selectedProduct.price}</span>
                  </div>
                  <button 
                    onClick={() => { alert('OVERDRINKING PASSPORT IMMIGRATION SYSTEM ERROR: SECURE FLIGHT GATES FULL. RETAIL SYSTEM LAUNCHED SOON.'); playClickSound(); }}
                    className="w-full btn-cinema btn-cinema-orange py-3.5 text-xs font-bold tracking-widest uppercase flex items-center justify-center gap-2"
                  >
                    <Ticket className="w-4 h-4" />
                    ISSUE APPAREL BOARDING PASS
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}


        {/* --- EDITORIAL JOURNAL SECTION --- */}
        <section id="journal" className="py-24 px-6 md:px-12 bg-[#06090e] border-t border-white/5 relative">
          <div className="max-w-7xl mx-auto">
            <ScrollReveal className="mb-16">
              <span className="section-heading-number block mb-2">// INTELLECTUAL NOSTALGIA</span>
              <h2 className="editorial-title text-4xl md:text-6xl text-white">JOURNAL ARTICLES</h2>
              <p className="font-mono text-xs text-gray-500 mt-2">深夜文化、音楽、そして寂しさの美学を解き明かすエディトリアル・ログ。</p>
            </ScrollReveal>

            {/* Articles vertical lists — stagger */}
            <motion.div
              className="space-y-12"
              variants={stagger}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
            >
              {[
                {
                  date: '2026.05.18',
                  title: 'THE LOST ART OF 3AM CONVENI COFFEE',
                  sub: '午前3時のコンビニエンスストアと、失われた時間への執着。',
                  desc: '蛍光灯の冷たい明かりの下で手にする温かい缶コーヒーは、眠らない深夜都市を放浪するすべての旅人にとっての「精神的錨」である。その一杯がもたらす孤独と連帯感の境界。'
                },
                {
                  date: '2026.04.12',
                  title: 'BERLIN & TOKYO: UNDERGROUND TECHNO ARCHIPELAGO',
                  sub: 'ベルリンと東京。二つの都市を繋ぐ深夜の重低音と、帰る場所を失った若者たちの共同体。',
                  desc: '深夜のクラブカルチャーが単なる娯楽ではなく、深夜の旅人たちのオルタナティブな「入国審査官」として機能する理由。音楽による孤独の救済。'
                },
                {
                  date: '2026.03.02',
                  title: 'EMPTY TRAIN CARRIAGE AND COWBOY BEBOP LONELINESS',
                  sub: '最終列車の無音と、深夜アニメーションに見る「美しき寂しさ」の記号論。',
                  desc: 'カウボーイビバップ、エヴァンゲリオン。90年代の日本の深夜アニメが描いた、冷たい光と空っぽのシート。なぜ私たちはそこに極限のノスタルジーと安らぎを感じるのか。'
                }
              ].map((art, idx) => (
                <motion.article 
                  key={idx}
                  variants={fadeUp}
                  className="custom-grid-editorial border-t border-white/10 pt-8 hover:border-[#ff5500]/50 transition-colors duration-300 group"
                >
                  <div className="col-span-12 md:col-span-3 font-mono text-[#ff5500] text-sm font-bold flex flex-row md:flex-col justify-between md:justify-start gap-2">
                    <span>{art.date}</span>
                    <span className="text-gray-500 text-[10px] tracking-widest uppercase">/ JOURNAL_LOG_{idx + 1}</span>
                  </div>
                  
                  <div className="col-span-12 md:col-span-9 flex flex-col justify-between">
                    <div>
                      <h3 className="font-editorial text-2xl md:text-3xl text-white font-black tracking-wide uppercase group-hover:text-[#ff5500] transition-colors mb-2">
                        {art.title}
                      </h3>
                      <p className="font-sans text-xs text-gray-400 font-bold mb-3">
                        {art.sub}
                      </p>
                      <p className="font-sans text-xs text-[#cbd5e1] font-light leading-relaxed mb-4 max-w-3xl">
                        {art.desc}
                      </p>
                    </div>
                    <div>
                      <a 
                        href="#journal"
                        onClick={playClickSound}
                        className="font-mono text-[9px] text-[#00f0ff] uppercase tracking-widest flex items-center gap-1 hover:translate-x-1 transition-transform"
                      >
                        READ EDITORIAL LOG (記事を読む) &gt;&gt;
                      </a>
                    </div>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          </div>
        </section>


        {/* --- DISPOSABLE GALLERY SECTION --- */}
        <section id="gallery" className="py-24 px-6 md:px-12 bg-[#030406] border-t border-white/5 relative">
          <div className="max-w-7xl mx-auto">
            <ScrollReveal className="mb-16">
              <span className="section-heading-number block mb-2">// Candid nightlife flash photographs</span>
              <h2 className="editorial-title text-4xl md:text-6xl text-white">THE GALLERY</h2>
              <p className="font-mono text-xs text-gray-500 mt-2">写ルンです / フラッシュ撮影による、生々しく叙情的な夜の断片。</p>
            </ScrollReveal>

            {/* Polaroid Gallery items — stagger */}
            <motion.div
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8"
              variants={stagger}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
            >
              {[
                {
                  title: 'TAXI RIDE HOME AT 3AM',
                  img: '/images/disposable_photo_1.png',
                  timestamp: '98 10 24 03:12'
                },
                {
                  title: 'CONVENI SHELTER 2AM',
                  img: '/images/disposable_photo_2.png',
                  timestamp: '98 10 24 02:40'
                },
                {
                  title: 'RAIN REFLECTIONS',
                  img: '/images/hero_bg.png',
                  timestamp: '98 10 24 01:15'
                }
              ].map((photo, idx) => (
                <motion.div key={idx} variants={fadeUp} className="polaroid-frame hover:rotate-1 hover:scale-[1.01] transition-all duration-300">
                  <div className="aspect-square bg-gray-200 overflow-hidden relative border border-black/5 mb-3">
                    <img src={photo.img} className="w-full h-full object-cover grayscale-[30%] contrast-110" alt={photo.title} />
                  </div>
                  <div className="polaroid-caption font-bold tracking-wider">{photo.title}</div>
                  <div className="polaroid-timestamp">{photo.timestamp}</div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>


        {/* --- AUDIO CONSOLE WATERMARK CASSETTE PLAYER DECK --- */}
        <footer className="audio-console fixed bottom-0 left-0 w-full z-40 py-3 px-6 md:px-12 flex flex-col sm:flex-row items-center justify-between border-t border-white/5 text-slate-400">
          
          <div className="flex items-center gap-3 font-mono text-[10px] tracking-wider mb-2 sm:mb-0">
            <Radio className={`w-3.5 h-3.5 text-[#00f0ff] ${audioActive ? 'animate-pulse' : ''}`} />
            <span className="text-gray-500 font-bold">AMBIENT SYNTH PLAYBACK:</span>
            {audioActive ? (
              <span className="text-emerald-400 font-bold uppercase animate-pulse">GENERATIVE CHORDS SWEEP & rain ACTIVE</span>
            ) : (
              <span className="text-slate-600">SOUNDSCAPE STANDBY // TRIGGER REQUIRD</span>
            )}
          </div>

          <div className="flex items-center gap-4 text-xs font-mono">
            {/* Real Web Audio controls */}
            {audioActive ? (
              <div className="flex items-center gap-3 text-[10px] text-gray-500">
                <span className="glow-text-blue text-[#00f0ff] animate-pulse">LUSH PAD CHORDS</span>
                <span>/</span>
                <span>RAIN GAIN [3%]</span>
                <span>/</span>
                <span>VINYL NOISE [1.5%]</span>
              </div>
            ) : (
              <div className="text-[10px] text-gray-500">
                ACTIVATE CLEARANCE AUDIO IN HEADER TO DECODE SOUNDS
              </div>
            )}
            <span className="text-gray-500 hidden md:inline">|</span>
            <span className="text-[9px] text-gray-600">© 2026 OVERDRINKING PASSPORT.</span>
          </div>

        </footer>

      </div>
    </>
  );
}
