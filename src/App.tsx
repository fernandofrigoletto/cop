import { useEffect, useState, useRef, useCallback } from 'react';
import {
  ShieldCheck,
  CreditCard,
  Truck,
  Star,
  Flame,
  Package,
  Trophy,
  ChevronDown,
  RotateCcw,
  Copy,
  Check,
  X,
  Loader2,
  AlertCircle,
} from 'lucide-react';

// --- PIX Modal types & helpers ---

type Kit = {
  id: string;
  name: string;
  price: number;
};

type PixData = {
  base64: string;
  code: string;
};

type ModalState =
  | { phase: 'loading' }
  | { phase: 'ready'; pix: PixData }
  | { phase: 'error'; message: string };

const KITS: Record<string, Kit> = {
  kit_inicial: { id: 'prod_001', name: 'Produto Kit Inicial', price: 59.9 },
  kit_campeao: { id: 'prod_001', name: 'Produto Kit Inicial', price: 79.9 },
  kit_completo: { id: 'prod_001', name: 'Produto Kit Inicial', price: 89.9 },
};

const COUNTDOWN_SECONDS = 10 * 60;

function formatTime(secs: number) {
  const m = Math.floor(secs / 60).toString().padStart(2, '0');
  const s = (secs % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

// --- PIX Modal Component ---

function PixModal({ kit, onClose }: { kit: Kit; onClose: () => void }) {
  const [state, setState] = useState<ModalState>({ phase: 'loading' });
  const [copied, setCopied] = useState(false);
  const [timeLeft, setTimeLeft] = useState(COUNTDOWN_SECONDS);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startTimer = useCallback(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current!);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  }, []);

  useEffect(() => {
    const body = {
      client: {
        name: 'Cliente',
        email: 'cliente@email.com',
        document: '52998224725',
        phone: '11999999999',
      },
      amount: kit.price,
      products: [
        {
          id: kit.id,
          name: kit.name,
          quantity: 1,
          price: kit.price,
        },
      ],
    };

    fetch('https://ofertasnavitrine.store/api/pagamento/create.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
      .then(async (res) => {
        const json = await res.json();
        if (json.success && json.pix?.base64 && json.pix?.code) {
          setState({ phase: 'ready', pix: json.pix });
          startTimer();
        } else {
          setState({
            phase: 'error',
            message: 'Não foi possível gerar o PIX. Tente novamente.',
          });
        }
      })
      .catch(() => {
        setState({
          phase: 'error',
          message: 'Erro de conexão. Verifique sua internet e tente novamente.',
        });
      });

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [kit, startTimer]);

  const copyCode = () => {
    if (state.phase !== 'ready') return;
    navigator.clipboard.writeText(state.pix.code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      style={{ background: 'rgba(3,7,18,0.88)', backdropFilter: 'blur(8px)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-sm bg-gray-900 rounded-2xl border border-gray-700/60 shadow-2xl overflow-hidden animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-green-500/15 border border-green-500/30 flex items-center justify-center">
              <span className="text-green-400 text-base font-black leading-none">₱</span>
            </div>
            <div>
              <p className="text-white font-black text-sm leading-none">Pagar com PIX</p>
              <p className="text-gray-500 text-[10px] mt-0.5">{kit.name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-gray-800"
          >
            <X size={17} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5">
          {state.phase === 'loading' && (
            <div className="flex flex-col items-center gap-5 py-12">
              <div className="relative">
                <div className="w-14 h-14 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center">
                  <Loader2 size={28} className="text-green-400 animate-spin" />
                </div>
              </div>
              <div className="text-center">
                <p className="text-white font-semibold text-sm">Gerando seu PIX...</p>
                <p className="text-gray-500 text-xs mt-1">Isso leva apenas alguns segundos</p>
              </div>
            </div>
          )}

          {state.phase === 'error' && (
            <div className="flex flex-col items-center gap-4 py-10">
              <div className="w-14 h-14 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                <AlertCircle size={28} className="text-red-400" />
              </div>
              <div className="text-center">
                <p className="text-white font-semibold text-sm mb-1">Ocorreu um erro</p>
                <p className="text-gray-400 text-xs">{state.message}</p>
              </div>
              <button
                onClick={onClose}
                className="mt-1 px-6 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-white text-sm font-semibold transition-colors border border-gray-700"
              >
                Fechar
              </button>
            </div>
          )}

          {state.phase === 'ready' && (
            <div className="flex flex-col items-center gap-4">
              {/* Price row */}
              <div className="w-full bg-gray-800/70 rounded-xl px-4 py-3 flex items-center justify-between border border-gray-700/40">
                <span className="text-gray-400 text-sm">{kit.name}</span>
                <span className="text-green-400 font-black text-base">
                  R$ {kit.price.toFixed(2).replace('.', ',')}
                </span>
              </div>

              {/* Expiry warning + countdown */}
              <div className="w-full flex items-center justify-between bg-yellow-400/8 border border-yellow-400/20 rounded-xl px-4 py-2.5">
                <span className="text-yellow-300/90 text-xs font-medium">
                  Esse código expira em poucos minutos
                </span>
                <span
                  className={`text-sm font-black tabular-nums ml-3 ${
                    timeLeft <= 60 ? 'text-red-400' : 'text-yellow-300'
                  }`}
                >
                  {formatTime(timeLeft)}
                  {timeLeft === 0 && (
                    <span className="text-red-400 text-xs font-semibold ml-1">Expirado</span>
                  )}
                </span>
              </div>

              {/* QR Code */}
              <div className="bg-white p-3 rounded-xl shadow-lg ring-1 ring-gray-200">
                <img
                  src={state.pix.base64}
                  alt="QR Code PIX"
                  className="w-48 h-48 object-contain block"
                />
              </div>

              {/* Code */}
              <div className="w-full">
                <p className="text-gray-500 text-[11px] mb-1.5 text-center uppercase tracking-wider font-medium">
                  Código PIX copia e cola
                </p>
                <div className="bg-gray-800/80 border border-gray-700/50 rounded-xl px-3 py-2.5 text-gray-300 text-[11px] break-all font-mono leading-relaxed max-h-[72px] overflow-y-auto">
                  {state.pix.code}
                </div>
              </div>

              {/* Copy button */}
              <button
                onClick={copyCode}
                disabled={timeLeft === 0}
                className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-black text-sm uppercase tracking-wide transition-all duration-200 ${
                  timeLeft === 0
                    ? 'bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700'
                    : copied
                    ? 'bg-green-600 text-white shadow-lg shadow-green-600/25 scale-[0.98]'
                    : 'bg-gradient-to-r from-green-500 to-emerald-400 text-white hover:from-green-400 hover:to-emerald-300 hover:shadow-lg hover:shadow-green-500/35 active:scale-[0.97]'
                }`}
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? 'Copiado!' : 'Copiar código PIX'}
              </button>

              <p className="text-gray-600 text-[10px] text-center leading-relaxed px-1">
                Abra o app do seu banco, escolha PIX e escaneie o QR Code ou cole o código acima.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// --- Main App ---

function App() {
  const [scrolled, setScrolled] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);
  const [showSoundHint, setShowSoundHint] = useState(true);
  const [activeKit, setActiveKit] = useState<Kit | null>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleVideoClick = () => {
    setVideoMuted(false);
    setShowSoundHint(false);
  };

  const scrollToProducts = () => {
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  };

  const openKit = (kitId: string) => {
    setActiveKit(KITS[kitId]);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white overflow-x-hidden">

      {/* PIX MODAL */}
      {activeKit && (
        <PixModal kit={activeKit} onClose={() => setActiveKit(null)} />
      )}

      {/* STICKY MOBILE CTA */}
      <div className={`fixed bottom-0 left-0 right-0 z-50 md:hidden transition-transform duration-300 ${scrolled ? 'translate-y-0' : 'translate-y-full'}`}>
        <button
          onClick={scrollToProducts}
          className="w-full bg-gradient-to-r from-green-500 to-emerald-400 text-white font-black text-lg py-4 shadow-2xl uppercase tracking-wide"
        >
          ⚽ COMEÇAR MINHA COLEÇÃO
        </button>
      </div>

      {/* HERO SECTION */}
      <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: 'url(https://i.imgur.com/EN1K260.jpeg)' }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-blue-950/90 via-blue-900/80 to-gray-950" />
        <div className="absolute inset-0 bg-gradient-to-r from-blue-950/60 via-transparent to-blue-950/60" />

        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto pt-16 pb-8">
          <div className="inline-flex items-center gap-2 bg-yellow-400/20 border border-yellow-400/40 rounded-full px-4 py-2 mb-6 text-yellow-300 text-sm font-semibold uppercase tracking-widest">
            <Flame size={14} className="text-orange-400" />
            Lançamento Oficial 2026
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-7xl font-black leading-tight mb-6 drop-shadow-2xl">
            A Febre da Copa{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400">
              2026
            </span>{' '}
            Já Começou ⚽🔥
          </h1>

          <p className="text-lg sm:text-xl md:text-2xl text-blue-100/90 mb-8 max-w-2xl mx-auto leading-relaxed">
            Abra seus primeiros pacotes, encontre jogadores raros e comece sua coleção hoje.
          </p>

          <button
            onClick={scrollToProducts}
            className="relative inline-flex items-center gap-3 bg-gradient-to-r from-green-500 to-emerald-400 hover:from-green-400 hover:to-emerald-300 text-white font-black text-xl px-10 py-5 rounded-2xl uppercase tracking-wide shadow-2xl shadow-green-500/40 transition-all duration-300 hover:scale-105 hover:shadow-green-400/60"
            style={{ boxShadow: '0 0 32px 4px rgba(34,197,94,0.35), 0 4px 32px rgba(0,0,0,0.4)' }}
          >
            <Trophy size={22} />
            COMEÇAR MINHA COLEÇÃO
          </button>

          <div className="mt-4 flex items-center justify-center gap-1 text-sm text-blue-200/70">
            <ShieldCheck size={14} />
            <span>Compra 100% segura · Envio para todo Brasil</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-black leading-tight mt-6">
            A experiência que fez parte da infância de milhões{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-400">
              ⚽
            </span>
          </h2>
        </div>

        <button
          onClick={() => document.getElementById('emotional')?.scrollIntoView({ behavior: 'smooth' })}
          className="relative z-10 animate-bounce text-white/50 mb-6"
          aria-label="Scroll down"
        >
          <ChevronDown size={32} />
        </button>
      </section>

      {/* EMOTIONAL CONNECTION SECTION */}
      <section id="emotional" className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-950 via-blue-950/30 to-gray-950" />
        <div className="relative z-10 max-w-6xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-500" />
              <img
                src="https://i.imgur.com/PjAkCBa.jpeg"
                alt="Colecionando figurinhas"
                className="relative rounded-2xl w-full object-cover shadow-2xl"
              />
            </div>
            <div className="space-y-6">
              <p className="text-xl text-gray-300 leading-relaxed">
                E que agora está voltando na Copa de 2026.
              </p>
              <p className="text-lg text-gray-400 leading-relaxed">
                A emoção de abrir pacotes, completar páginas e colecionar jogadores continua igual.
              </p>
              <div className="inline-flex items-center gap-2 text-yellow-400 font-semibold text-sm uppercase tracking-widest">
                <span className="text-red-400">❤️</span>
                Nostalgia &amp; Emoção
              </div>
              <div className="flex items-center gap-4 pt-2">
                <div className="flex -space-x-2">
                  {['A','B','C','D','E'].map((l) => (
                    <div
                      key={l}
                      className="w-9 h-9 rounded-full border-2 border-gray-950 bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-xs font-bold"
                    >
                      {l}
                    </div>
                  ))}
                </div>
                <div>
                  <div className="flex gap-0.5">
                    {[0,1,2,3,4].map((i) => (
                      <Star key={i} size={14} className="text-yellow-400 fill-yellow-400" />
                    ))}
                  </div>
                  <p className="text-sm text-gray-400 mt-0.5">+1.000 colecionadores satisfeitos</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VSL SECTION - MOBILE-FIRST VERTICAL VIDEO */}
      <section className="relative py-12 md:py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-950 via-slate-900 to-gray-950" />
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-blue-600/8 rounded-full blur-3xl" />
          <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-700/5 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 max-w-screen-xl mx-auto px-4 flex flex-col items-center">
          <div className="text-center mb-6 md:mb-10 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black leading-tight mb-2 md:mb-3">
              Veja a emoção de abrir os primeiros pacotes{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-400">
                ⚽🔥
              </span>
            </h2>
            <p className="text-gray-400 text-sm sm:text-base md:text-lg">
              A experiência que todo mundo está vivendo na Copa 2026.
            </p>
          </div>

          <div className="group relative w-full max-w-sm md:max-w-md">
            <div className="absolute -inset-2 md:-inset-3 bg-gradient-to-r from-blue-500/40 via-cyan-400/30 to-blue-600/40 rounded-3xl blur-2xl opacity-50 md:opacity-60 group-hover:opacity-80 transition-all duration-700" />
            <div className="absolute -inset-1 md:-inset-1.5 bg-gradient-to-r from-blue-500/20 to-cyan-400/20 rounded-3xl opacity-0 md:group-hover:opacity-100 transition-all duration-500" />

            <div
              className="relative rounded-2xl md:rounded-3xl overflow-hidden shadow-2xl md:shadow-none md:group-hover:shadow-blue-500/20 border border-white/5 md:border-white/10 md:group-hover:border-blue-400/30 transition-all duration-500 md:group-hover:-translate-y-2"
              style={{ aspectRatio: '9/16', width: '100%' }}
            >
              <iframe
                src={`https://player.vimeo.com/video/1189927971?h=placeholder&autoplay=1&muted=${videoMuted ? 1 : 0}&loop=1&badge=0&autopause=0&app_id=58479&playsinline=1&controls=0`}
                allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media"
                allowFullScreen
                frameBorder="0"
                className="w-full h-full"
                title="Veja a emoção de abrir os primeiros pacotes"
                style={{ border: 0, pointerEvents: 'auto' }}
              />

              {showSoundHint && videoMuted && (
                <div
                  className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 animate-pulse cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleVideoClick();
                  }}
                  style={{ animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}
                >
                  <div className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-black/70 backdrop-blur-sm border border-white/20 hover:bg-black/80 hover:border-white/30 transition-all duration-300">
                    <span className="text-sm font-semibold text-white">🔊 Toque para ouvir</span>
                  </div>
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
            </div>
          </div>

          <div className="mt-5 flex flex-col items-center gap-1 opacity-50">
            <div className="flex items-center gap-2">
              <RotateCcw size={13} className="text-blue-300/80" />
              <span className="text-xs text-gray-400 font-medium tracking-wide">Devolução gratuita em até 7 dias</span>
            </div>
            <span className="text-[10px] text-gray-500/70">Compra simples, rápida e segura.</span>
          </div>
        </div>
      </section>

      {/* URGENCY SOCIAL PROOF BANNER */}
      <div className="bg-gradient-to-r from-red-600 via-orange-500 to-red-600 py-4 overflow-hidden">
        <div className="flex items-center justify-center gap-3">
          <Flame size={18} className="text-yellow-200 flex-shrink-0" />
          <p className="text-white font-bold text-center text-sm sm:text-base">
            🔥 Mais de 1.000 pessoas já começaram sua coleção &nbsp;·&nbsp; Estoque limitado — alta demanda durante a Copa
          </p>
          <Flame size={18} className="text-yellow-200 flex-shrink-0" />
        </div>
      </div>

      {/* PRODUCTS SECTION */}
      <section id="products" className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-gray-950 via-blue-950/20 to-gray-950" />
        <div className="relative z-10 max-w-6xl mx-auto px-4">
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 text-green-400 font-semibold text-sm uppercase tracking-widest mb-4">
              <Package size={16} />
              Escolha seu kit
            </div>
            <h2 className="text-4xl md:text-5xl font-black mb-4">
              Monte sua{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-300">
                Coleção
              </span>
            </h2>
            <p className="text-gray-400 text-lg max-w-xl mx-auto">
              Escolha o kit ideal e comece a sua jornada rumo ao álbum completo.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 items-start">

            {/* CARD 1 */}
            <div className="relative rounded-2xl overflow-hidden bg-gray-900 border border-gray-800 hover:border-blue-500/50 transition-all duration-300 hover:-translate-y-1 shadow-xl group">
              <div className="relative overflow-hidden h-52">
                <img
                  src="https://i.imgur.com/qc60IyJ.jpeg"
                  alt="Kit Inicial"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent" />
              </div>
              <div className="p-6">
                <h3 className="text-2xl font-black mb-4 text-white">Kit Inicial</h3>
                <ul className="space-y-2 mb-6">
                  {['1 Álbum Oficial', '5 Packs de Figurinhas', 'Total: 35 Figurinhas'].map((item) => (
                    <li key={item} className="flex items-center gap-2 text-gray-300 text-sm">
                      <div className="w-5 h-5 rounded-full bg-blue-500/20 border border-blue-500/40 flex items-center justify-center flex-shrink-0">
                        <div className="w-2 h-2 rounded-full bg-blue-400" />
                      </div>
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mb-5">
                  <p className="text-gray-500 text-sm">por apenas</p>
                  <p className="text-3xl font-black text-white">R$59,90</p>
                </div>
                <button
                  onClick={() => openKit('kit_inicial')}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-black py-3 rounded-xl uppercase tracking-wide transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/30"
                >
                  COMPRAR AGORA
                </button>
              </div>
            </div>

            {/* CARD 2 - FEATURED */}
            <div className="relative rounded-2xl overflow-hidden border-2 border-yellow-400 shadow-2xl shadow-yellow-400/20 md:scale-105 z-10 bg-gray-900 transition-all duration-300 hover:-translate-y-2 group">
              <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-yellow-500 to-orange-400 text-gray-950 text-center text-xs font-black py-2 uppercase tracking-widest z-20">
                🏆 MAIS VENDIDO
              </div>
              <div className="relative overflow-hidden h-52 mt-8">
                <img
                  src="https://i.imgur.com/OunFt9j.jpeg"
                  alt="Kit Campeão"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent" />
              </div>
              <div className="p-6">
                <div className="flex items-center gap-2 mb-1">
                  <Flame size={16} className="text-orange-400" />
                  <span className="text-orange-400 text-xs font-semibold uppercase tracking-widest">MAIS ESCOLHIDO</span>
                </div>
                <h3 className="text-2xl font-black mb-4 text-white">Kit Campeão</h3>
                <ul className="space-y-2 mb-3">
                  {['1 Álbum Oficial', '10 Packs de Figurinhas', 'Total: 70 Figurinhas'].map((item) => (
                    <li key={item} className="flex items-center gap-2 text-gray-300 text-sm">
                      <div className="w-5 h-5 rounded-full bg-yellow-500/20 border border-yellow-500/40 flex items-center justify-center flex-shrink-0">
                        <div className="w-2 h-2 rounded-full bg-yellow-400" />
                      </div>
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="inline-flex items-center gap-1 bg-green-500/15 border border-green-500/30 rounded-full px-3 py-1 text-green-400 text-xs font-semibold mb-5">
                  ✓ Melhor custo-benefício
                </div>
                <div className="mb-5">
                  <p className="text-gray-500 text-sm">por apenas</p>
                  <p className="text-4xl font-black text-yellow-400">R$79,90</p>
                </div>
                <button
                  onClick={() => openKit('kit_campeao')}
                  className="w-full bg-gradient-to-r from-yellow-500 to-orange-400 hover:from-yellow-400 hover:to-orange-300 text-gray-950 font-black py-4 rounded-xl uppercase tracking-wide transition-all duration-300 hover:shadow-xl hover:shadow-yellow-400/40 text-base"
                >
                  COMPRAR AGORA
                </button>
              </div>
            </div>

            {/* CARD 3 */}
            <div className="relative rounded-2xl overflow-hidden bg-gray-900 border border-gray-800 hover:border-green-500/50 transition-all duration-300 hover:-translate-y-1 shadow-xl group">
              <div className="relative overflow-hidden h-52">
                <img
                  src="https://i.imgur.com/XhhL3hy.jpeg"
                  alt="Kit Completo"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent" />
              </div>
              <div className="p-6">
                <h3 className="text-2xl font-black mb-4 text-white">Kit Completo</h3>
                <ul className="space-y-2 mb-6">
                  {['1 Álbum Oficial', '15 Packs de Figurinhas', 'Total: 105 Figurinhas'].map((item) => (
                    <li key={item} className="flex items-center gap-2 text-gray-300 text-sm">
                      <div className="w-5 h-5 rounded-full bg-green-500/20 border border-green-500/40 flex items-center justify-center flex-shrink-0">
                        <div className="w-2 h-2 rounded-full bg-green-400" />
                      </div>
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mb-5">
                  <p className="text-gray-500 text-sm">por apenas</p>
                  <p className="text-3xl font-black text-white">R$89,90</p>
                </div>
                <button
                  onClick={() => openKit('kit_completo')}
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-500 hover:to-emerald-400 text-white font-black py-3 rounded-xl uppercase tracking-wide transition-all duration-300 hover:shadow-lg hover:shadow-green-500/30"
                >
                  COMPRAR AGORA
                </button>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* EXTRA VISUAL SECTION */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-gray-950 to-blue-950/30" />
        <div className="relative z-10 max-w-6xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 order-1">
              <h2 className="text-3xl md:text-4xl font-black leading-tight">
                Receba seu álbum + packs{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">
                  lacrados
                </span>{' '}
                com total segurança
              </h2>
              <p className="text-gray-400 text-lg leading-relaxed">
                Embalagem segura, produto original. Chegando em perfeito estado na sua casa.
              </p>
              <div className="space-y-3">
                {['Embalagem reforçada', 'Rastreamento incluído', 'Produto original garantido'].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-500/20 border border-blue-500/50 flex items-center justify-center flex-shrink-0">
                      <div className="w-2 h-2 rounded-full bg-blue-400" />
                    </div>
                    <span className="text-gray-300 text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative group order-2">
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-500" />
              <img
                src="https://i.imgur.com/vUeNK1C.jpeg"
                alt="Álbum e packs lacrados"
                className="relative rounded-2xl w-full object-cover shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA SECTION */}
      <section className="py-24 relative overflow-hidden" style={{ backgroundImage: 'url(https://i.imgur.com/afnFpea.jpeg)', backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div className="absolute inset-0 bg-gradient-to-b from-gray-950/90 via-gray-950/80 to-gray-950/95" />
        <div className="relative z-10 max-w-3xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-yellow-400/20 border border-yellow-400/40 rounded-full px-4 py-2 mb-6 text-yellow-300 text-sm font-semibold uppercase tracking-widest">
            <Flame size={14} className="text-orange-400 animate-pulse" />
            Oferta por tempo limitado
          </div>
          <h2 className="text-4xl md:text-6xl font-black mb-4 leading-tight">
            Garanta o seu{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-400">
              antes que acabe!
            </span>
          </h2>
          <p className="text-xl text-blue-200 mb-10">
            Comece sua coleção hoje mesmo.
          </p>
          <button
            onClick={scrollToProducts}
            className="relative inline-flex items-center gap-3 bg-gradient-to-r from-yellow-400 to-orange-400 hover:from-yellow-300 hover:to-orange-300 text-gray-950 font-black text-xl px-12 py-6 rounded-2xl uppercase tracking-wide transition-all duration-300 hover:scale-105"
            style={{ boxShadow: '0 0 40px 6px rgba(250,204,21,0.4), 0 4px 32px rgba(0,0,0,0.4)' }}
          >
            <Trophy size={24} />
            GARANTIR MEU KIT AGORA
          </button>
          <div className="mt-6 flex items-center justify-center gap-6 text-blue-300/60 text-xs">
            <span className="flex items-center gap-1"><ShieldCheck size={12} /> Pagamento seguro</span>
            <span className="flex items-center gap-1"><Truck size={12} /> Envio rápido</span>
            <span className="flex items-center gap-1"><CreditCard size={12} /> Pix ou Cartão</span>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-gray-950 border-t border-gray-900 py-8 text-center">
        <p className="text-gray-600 text-xs">
          © 2026 Copa 2026 Álbum Oficial. Todos os direitos reservados.
        </p>
      </footer>

    </div>
  );
}

export default App;
