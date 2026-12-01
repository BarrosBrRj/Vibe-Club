import React from 'react';
import { 
  Sparkles, Compass, Heart, Gamepad2, 
  ArrowRight, CheckCircle2, Eye
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { GoogleIcon } from '../modals/GoogleAuthModal';
import { Vibe3DBackdrop } from '../three/Vibe3DBackdrop';
import { Vibe3DSocialStage } from '../three/Vibe3DSocialStage';
import { TEXTURE_THEME_CONFIGS } from '../three/proceduralTextures';
import { TextureStudioTheme } from '../../types';

export const LandingPage: React.FC = () => {
  const {
    setIsAuthModalOpen,
    setAuthModalMode,
    openGoogleAuthModal,
    loginAsGuest,
    textureTheme,
    setTextureTheme,
  } = useApp();

  const handleOpenSignup = () => {
    setAuthModalMode('signup');
    setIsAuthModalOpen(true);
  };

  const handleOpenLogin = () => {
    setAuthModalMode('login');
    setIsAuthModalOpen(true);
  };

  return (
    <div className="min-h-screen text-slate-100 w-full max-w-full overflow-x-hidden selection:bg-purple-500 selection:text-white m-0 p-0 relative">
      {/* 0. Motor Gráfico 3D WebGL em Tempo Real */}
      <Vibe3DBackdrop theme={textureTheme} />

      <div className="relative z-10">
        {/* 1. Header Navigation (solid textured dark header, zero backdrop-blur over WebGL) */}
        <header
          className="sticky top-0 z-50 border-b border-amber-500/30 w-full max-w-full shadow-lg"
          style={{
            backgroundColor: 'rgba(16, 10, 28, 0.94)',
            backgroundImage: 'var(--vibe-grain)',
          }}
        >
          <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
            
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-black flex items-center justify-center p-1 border border-amber-400/50 shadow-lg shadow-purple-500/30 overflow-hidden shrink-0">
                <img src="/icon.svg" alt="Vibe Clube Logo" className="w-full h-full object-contain rounded-xl" />
              </div>
              <div>
                <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-purple-300 via-pink-300 to-amber-300 bg-clip-text text-transparent">
                  VIBE CLUBE
                </span>
                <span className="hidden sm:inline-block text-[10px] font-semibold text-amber-200 ml-2 px-2 py-0.5 rounded-full bg-white/5 border border-amber-400/30">
                  Brasil 3D 🇧🇷
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {/* Live 3D Texture Switcher */}
              <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-black/50 border border-amber-400/30" title="Material & Textura 3D">
                {(Object.keys(TEXTURE_THEME_CONFIGS) as TextureStudioTheme[]).map((key) => {
                  const cfg = TEXTURE_THEME_CONFIGS[key];
                  const isSelected = textureTheme === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setTextureTheme(key)}
                      title={`Textura 3D: ${cfg.label}`}
                      aria-label={`Textura 3D ${cfg.label}`}
                      style={{ background: cfg.swatchGradient }}
                      className={`w-4 h-4 rounded-full cursor-pointer transition-transform border ${
                        isSelected
                          ? 'scale-115 border-white ring-2 ring-amber-400'
                          : 'border-white/50 opacity-75 hover:opacity-100'
                      }`}
                    />
                  );
                })}
              </div>

              <button
                onClick={handleOpenLogin}
                className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                Já tenho conta
              </button>
              <button
                onClick={handleOpenSignup}
                className="vibe-btn text-xs sm:text-sm"
              >
                Criar Conta Grátis
              </button>
            </div>

          </div>
        </header>

        {/* 2. Hero Section + Interactive 3D Social Galaxy */}
        <section className="relative pt-10 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
          
          <div className="text-center max-w-3xl mx-auto space-y-5">
            
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/60 border border-amber-400/40 text-amber-200 text-xs font-bold shadow-lg">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>REDE SOCIAL BRASILEIRA EM MOTOR GRÁFICO 3D</span>
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.08] drop-shadow-lg">
              Conecte-se. Faça amigos.{' '}
              <span className="bg-gradient-to-r from-purple-300 via-pink-400 to-amber-300 bg-clip-text text-transparent">
                Viva a sua vibe em 3D.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-200 max-w-2xl mx-auto leading-relaxed">
              Texturas táteis, relevos artesanais e uma galáxia social interativa em WebGL 3D com a alma nostálgica das grandes comunidades.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                onClick={() => openGoogleAuthModal('signup')}
                className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-white hover:bg-amber-50 text-slate-900 font-extrabold text-sm sm:text-base border border-amber-200 shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <GoogleIcon className="w-5 h-5" />
                <span>Criar Conta com o Google</span>
              </button>

              <button
                onClick={handleOpenSignup}
                className="w-full sm:w-auto px-7 py-4 rounded-2xl vibe-btn text-sm sm:text-base"
              >
                <span>Cadastro com E-mail</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              <button
                onClick={loginAsGuest}
                className="w-full sm:w-auto px-5 py-4 rounded-2xl bg-slate-900/95 hover:bg-slate-800 text-slate-100 border border-amber-400/35 font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Eye className="w-4 h-4 text-amber-300" />
                <span>Entrar como Visitante</span>
              </button>
            </div>

            <div className="flex items-center justify-center flex-wrap gap-6 pt-2 text-xs text-slate-300">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Motor Gráfico 3D WebGL</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> 4 Texturas & Materiais Tátes</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Comunidades Reais</span>
            </div>

          </div>

          {/* Interactive 3D Stage Showcase directly on Landing */}
          <div className="mt-10 max-w-5xl mx-auto">
            <Vibe3DSocialStage mode="embedded" />
          </div>

          {/* 3. Tactile Textured Interactive Preview Deck */}
          <div className="mt-10 max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Card 1: Perfil & Depoimentos */}
            <div
              className="p-5 rounded-3xl border border-amber-400/35 shadow-2xl space-y-3"
              style={{ backgroundColor: 'rgba(20, 14, 34, 0.92)', backgroundImage: 'var(--vibe-grain)' }}
            >
              <div className="flex items-center gap-3">
                <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80" alt="Avatar" className="w-12 h-12 rounded-2xl object-cover border-2 border-amber-400/70" />
                <div>
                  <div className="font-extrabold text-sm text-white">Camila Rocha</div>
                  <div className="text-xs text-amber-200">@camilavibe • São Paulo</div>
                </div>
              </div>
              <div className="p-3 bg-black/50 rounded-2xl border border-amber-500/20 text-xs text-slate-200 italic">
                "💌 Depoimento: Amiga de infância incrível! O Vibe Clube 3D ficou único!"
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                <span>Nível 8 • 1.250 XP</span>
                <span className="text-amber-300 font-bold">Textura: Veludo & Ouro</span>
              </div>
            </div>

            {/* Card 2: Comunidades & Fóruns */}
            <div
              className="p-5 rounded-3xl border border-amber-400/35 shadow-2xl space-y-3"
              style={{ backgroundColor: 'rgba(20, 14, 34, 0.92)', backgroundImage: 'var(--vibe-grain)' }}
            >
              <div className="flex items-center gap-2 text-xs font-bold text-amber-300 uppercase">
                <Compass className="w-4 h-4" />
                <span>Comunidade em Alta</span>
              </div>
              <h3 className="font-extrabold text-base text-white">🎸 Rock Nacional Anos 80, 90 & 2000</h3>
              <p className="text-xs text-slate-300">
                Fórum ativo com mais de 12.800 membros discutindo clássicos, vinis e shows inesquecíveis.
              </p>
              <div className="p-2.5 bg-black/50 rounded-xl text-xs text-purple-200 border border-purple-500/25">
                📌 Tópico fixado: Qual o melhor álbum nacional de todos os tempos?
              </div>
            </div>

            {/* Card 3: Arcade & Encontros */}
            <div
              className="p-5 rounded-3xl border border-amber-400/35 shadow-2xl space-y-3"
              style={{ backgroundColor: 'rgba(20, 14, 34, 0.92)', backgroundImage: 'var(--vibe-grain)' }}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-pink-300 uppercase flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 fill-pink-400" /> Vibe Encontros
                </span>
                <span className="text-[10px] bg-pink-600 text-white font-bold px-2 py-0.5 rounded-full">
                  18+
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Conecte-se com pessoas com os mesmos gostos musicais e vibrações na sua cidade.
              </p>
              <div className="p-3 bg-indigo-950/70 rounded-2xl border border-indigo-400/30 flex items-center justify-between text-xs font-bold">
                <span className="text-indigo-200 flex items-center gap-1.5">
                  <Gamepad2 className="w-4 h-4 text-amber-400" /> Vibe Arcade
                </span>
                <span className="text-amber-300">🐍 Cobrinha & Jogos</span>
              </div>
            </div>

          </div>

        </section>

        {/* 4. Pillars / Features Section */}
        <section
          className="py-20 border-t border-amber-500/25 px-4 sm:px-6 lg:px-8"
          style={{ backgroundColor: 'rgba(10, 7, 20, 0.92)', backgroundImage: 'var(--vibe-grain)' }}
        >
        <div className="max-w-7xl mx-auto space-y-16">
          
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="text-xs font-extrabold tracking-widest text-purple-400 uppercase">
              RECURSOS INCRÍVEIS
            </h2>
            <h3 className="text-3xl sm:text-4xl font-black text-white">
              Tudo o que você sempre amou em uma rede social
            </h3>
            <p className="text-slate-400 text-sm sm:text-base">
              Desenvolvido com foco no afeto, nas conversas de verdade e na liberdade de ser você mesmo.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            <div
              className="p-6 rounded-3xl border border-amber-400/25 hover:border-amber-400/60 transition-all space-y-3 shadow-xl"
              style={{ backgroundColor: 'rgba(20, 14, 34, 0.92)', backgroundImage: 'var(--vibe-grain)' }}
            >
              <div className="w-12 h-12 rounded-2xl bg-purple-900/50 text-purple-300 border border-purple-400/30 flex items-center justify-center text-xl">
                💌
              </div>
              <h4 className="font-extrabold text-lg text-white">Depoimentos & Mural</h4>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Deixe recados cheios de emojis no mural dos seus amigos e escreva depoimentos sinceros que só aparecem após aprovação.
              </p>
            </div>

            <div
              className="p-6 rounded-3xl border border-amber-400/25 hover:border-amber-400/60 transition-all space-y-3 shadow-xl"
              style={{ backgroundColor: 'rgba(20, 14, 34, 0.92)', backgroundImage: 'var(--vibe-grain)' }}
            >
              <div className="w-12 h-12 rounded-2xl bg-pink-900/50 text-pink-300 border border-pink-400/30 flex items-center justify-center text-xl">
                🏘️
              </div>
              <h4 className="font-extrabold text-lg text-white">Comunidades & Fóruns</h4>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Debates organizados por categorias como música, filmes, games e humor com tópicos, enquetes e respostas sem limite de caracteres.
              </p>
            </div>

            <div
              className="p-6 rounded-3xl border border-amber-400/25 hover:border-amber-400/60 transition-all space-y-3 shadow-xl"
              style={{ backgroundColor: 'rgba(20, 14, 34, 0.92)', backgroundImage: 'var(--vibe-grain)' }}
            >
              <div className="w-12 h-12 rounded-2xl bg-amber-900/50 text-amber-300 border border-amber-400/30 flex items-center justify-center text-xl">
                🎨
              </div>
              <h4 className="font-extrabold text-lg text-white">Estúdio de Texturas 3D</h4>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Alterne em tempo real entre Veludo & Ouro, Pedra & Cobre, Carbono & Aurora e Cristal & Jade com relevo tátil.
              </p>
            </div>

            <div
              className="p-6 rounded-3xl border border-amber-400/25 hover:border-amber-400/60 transition-all space-y-3 shadow-xl"
              style={{ backgroundColor: 'rgba(20, 14, 34, 0.92)', backgroundImage: 'var(--vibe-grain)' }}
            >
              <div className="w-12 h-12 rounded-2xl bg-rose-900/50 text-rose-300 border border-rose-400/30 flex items-center justify-center text-xl">
                💘
              </div>
              <h4 className="font-extrabold text-lg text-white">Vibe Encontros (18+)</h4>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Descubra pessoas interessantes com filtros por cidade, gostos e afinidades com respeito mútuo e segurança.
              </p>
            </div>

            <div
              className="p-6 rounded-3xl border border-amber-400/25 hover:border-amber-400/60 transition-all space-y-3 shadow-xl"
              style={{ backgroundColor: 'rgba(20, 14, 34, 0.92)', backgroundImage: 'var(--vibe-grain)' }}
            >
              <div className="w-12 h-12 rounded-2xl bg-indigo-900/50 text-indigo-300 border border-indigo-400/30 flex items-center justify-center text-xl">
                🕹️
              </div>
              <h4 className="font-extrabold text-lg text-white">Vibe Arcade</h4>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Jogue Cobrinha clássica, Jogo da Memória e desafie seus amigos no ranking nacional do clube.
              </p>
            </div>

            <div
              className="p-6 rounded-3xl border border-amber-400/25 hover:border-amber-400/60 transition-all space-y-3 shadow-xl"
              style={{ backgroundColor: 'rgba(20, 14, 34, 0.92)', backgroundImage: 'var(--vibe-grain)' }}
            >
              <div className="w-12 h-12 rounded-2xl bg-emerald-900/50 text-emerald-300 border border-emerald-400/30 flex items-center justify-center text-xl">
                🏆
              </div>
              <h4 className="font-extrabold text-lg text-white">Gamificação & Moeda Vibes</h4>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Ganhe XP a cada interação, suba de nível, ganhe medalhas raras e envie presentes virtuais com a moeda Vibes.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* 5. Call To Action Footer */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center space-y-6">
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-purple-800 via-pink-700 to-amber-600 text-white shadow-2xl border border-amber-300/40 space-y-6">
          <h2 className="text-3xl sm:text-5xl font-black">
            Pronto para encontrar a sua turma?
          </h2>
          <p className="text-sm sm:text-base text-purple-100 max-w-xl mx-auto leading-relaxed">
            Crie sua conta em menos de 1 minuto e comece a participar das maiores comunidades e amizades do Brasil.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => openGoogleAuthModal('signup')}
              className="w-full sm:w-auto px-7 py-4 bg-white text-slate-900 hover:bg-slate-100 rounded-2xl font-black text-sm sm:text-base shadow-xl active:scale-95 transition-transform flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <GoogleIcon className="w-5 h-5" />
              <span>Cadastrar com o Google</span>
            </button>
            <button
              onClick={handleOpenSignup}
              className="w-full sm:w-auto px-7 py-4 bg-purple-950/90 hover:bg-purple-950 text-white border border-purple-400/40 rounded-2xl font-bold text-sm sm:text-base active:scale-95 transition-transform cursor-pointer"
            >
              Criar Conta com E-mail 🚀
            </button>
          </div>
        </div>

        <div className="text-xs text-slate-400 space-y-2 pt-6">
          <p>© 2026 Vibe Clube • A Nova Rede Social Brasileira 🇧🇷 • Em conformidade com a LGPD</p>
          <p>Conecte-se. Faça amigos. Viva a sua vibe.</p>
        </div>
      </section>
      </div>
    </div>
  );
};
