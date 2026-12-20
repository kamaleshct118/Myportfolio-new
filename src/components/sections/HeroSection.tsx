import { useState, useEffect } from 'react';
import { ArrowRight, Linkedin, Mail } from 'lucide-react';
import { Github } from '@/components/ui/github-icon';
import { BlurFade } from '@/components/ui/blur-fade';
import { WordRotate } from '@/components/ui/word-rotate';
import { Button } from '@/components/ui/button';
import { DEVELOPER_INFO } from '@/data/portfolioData';
import { API_BASE_URL } from '@/config';
import { motion, useSpring, useTransform, useMotionValue } from 'framer-motion';

interface HeroSectionProps {
  onOpenChat: () => void;
  onExploreProjects: () => void;
}

export function HeroSection({ onOpenChat, onExploreProjects }: HeroSectionProps) {
  const [summary, setSummary] = useState(DEVELOPER_INFO.summary);
  const [stats, setStats] = useState(DEVELOPER_INFO.stats);
  const [quote, setQuote] = useState('Love what you do. Live the way you want.');
  const [heading, setHeading] = useState('Crafting AI Architectures &');
  const [rotatingWords, setRotatingWords] = useState([
    'RAG Systems',
    'Autonomous Agents',
    'Voice AI',
    'Agentic Workflows',
  ]);

  useEffect(() => {
    const fetchHeroData = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/cms/hero_section`);
        if (!res.ok) return;
        const data = await res.json();

        let currentStats = DEVELOPER_INFO.stats;
        if (data.exists && data.data) {
          if (data.data.summary) setSummary(data.data.summary);
          if (Array.isArray(data.data.stats)) currentStats = data.data.stats;
          if (data.data.quote) setQuote(data.data.quote);
          if (data.data.heading) setHeading(data.data.heading);
          if (Array.isArray(data.data.rotatingWords)) {
            const cleaned = data.data.rotatingWords
              .map((w: unknown) => String(w || '').trim())
              .filter(Boolean);
            if (cleaned.length > 0) setRotatingWords(cleaned);
          }
        }

        // Prefer live exact project_count injected by backend (no duplicate /api/projects fetch)
        const liveCount =
          typeof data.data?.project_count === 'number'
            ? data.data.project_count
            : typeof data.project_count === 'number'
            ? data.project_count
            : null;

        if (liveCount !== null) {
          currentStats = currentStats.map((s: any) => {
            if (
              s.label?.toLowerCase().includes('engineering project') ||
              s.id === 'projects'
            ) {
              return { ...s, value: String(liveCount) };
            }
            return s;
          });
        }

        setStats(currentStats);
      } catch (e) {
        console.error('Failed to load hero CMS data, falling back to static config.', e);
      }
    };
    fetchHeroData();
  }, []);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mouseXSpring = useSpring(x, { stiffness: 100, damping: 20 });
  const mouseYSpring = useSpring(y, { stiffness: 100, damping: 20 });
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ['10deg', '-10deg']);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ['-10deg', '10deg']);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <section id="overview" className="relative min-h-screen pt-24 pb-20 flex flex-col justify-center bg-transparent">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>

      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 w-full flex flex-col items-center text-center">
        <div className="relative mb-4 mt-2">
          <motion.div
            initial={{ scale: 0.5, opacity: 0, y: -300 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{
              type: 'spring',
              bounce: 0.65,
              duration: 1.2,
              delay: 0.1,
            }}
          >
            <div className="w-36 h-36 md:w-44 md:h-44 mx-auto cursor-pointer relative group">
              <motion.div
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                whileHover={{
                  scale: 1.03,
                  transition: { duration: 0.25, ease: 'easeOut' },
                }}
                className="w-full h-full rounded-full border-4 border-primary shadow-[0_12px_28px_-10px_rgba(40,32,24,0.28)] dark:shadow-[0_16px_36px_-12px_rgba(0,0,0,0.7)] relative transition-[border-color,box-shadow] duration-300 ease-out active:scale-[0.98] overflow-hidden bg-secondary"
                style={{
                  rotateX,
                  rotateY,
                  transformStyle: 'preserve-3d',
                  outline: '1px solid transparent',
                  backfaceVisibility: 'hidden',
                  willChange: 'transform',
                }}
              >
                <motion.img
                  src="/profile.jpg"
                  alt="Kamalesh V"
                  className="w-full h-full rounded-full object-cover"
                  style={{ objectPosition: '55% 5%' }}
                />
              </motion.div>
            </div>
          </motion.div>
        </div>

        <BlurFade delay={0.1}>
          <div className="inline-flex items-center gap-2 rounded-full morphism-inset px-3 py-1.5 md:px-4 md:py-1.5 text-xs md:text-sm font-medium tracking-tight text-foreground mb-6 cursor-default">
            <span className="inline-flex rounded-full h-2 w-2 bg-primary"></span>
            <span>Available for Engineering Opportunities</span>
          </div>
        </BlurFade>

        <BlurFade delay={0.2}>
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight text-foreground mb-4 md:mb-6 max-w-5xl leading-[1.1] md:leading-[1.1] flex flex-col items-center text-center px-2">
            <span className="block pb-2 sm:pb-3">{heading}</span>
            <span className="text-muted-foreground block min-h-[1.5em] w-full text-center overflow-visible">
              <WordRotate
                words={rotatingWords}
                duration={3000}
                className="inline-block"
              />
            </span>
          </h1>
        </BlurFade>

        <BlurFade delay={0.3}>
          <p className="text-lg md:text-xl text-muted-foreground max-w-4xl mx-auto mb-8 leading-relaxed">
            {summary}
          </p>
        </BlurFade>

        <BlurFade delay={0.35}>
          <div className="mb-10 text-xl md:text-2xl font-serif italic text-primary/90 max-w-3xl mx-auto font-medium leading-relaxed">
            "{quote}"
          </div>
        </BlurFade>

        <BlurFade delay={0.4}>
          <div className="flex flex-col items-center justify-center gap-6">
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-center gap-4 w-full px-4 md:px-0 md:w-auto">
              <Button onClick={onOpenChat} size="lg" className="w-full md:w-auto rounded-xl pl-2 pr-8 font-medium h-12 md:h-11">
                <div className="size-7 rounded-full overflow-hidden border border-primary-foreground/20 mr-3 shrink-0">
                  <img src="/ask-ai-icon.png?v=6" alt="AI" className="w-full h-full object-cover" />
                </div>
                Ask AI Assistant
              </Button>
              <Button onClick={onExploreProjects} variant="outline" size="lg" className="w-full md:w-auto rounded-xl px-8 font-medium h-12 md:h-11">
                Explore Work
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>

            <div className="flex items-center justify-center gap-6 mt-2">
              <a href={DEVELOPER_INFO.github} target="_blank" rel="noopener noreferrer" className="p-2 text-muted-foreground hover:text-foreground transition-colors duration-200" aria-label="GitHub Profile">
                <Github className="size-5" />
              </a>
              <a href={DEVELOPER_INFO.linkedin} target="_blank" rel="noopener noreferrer" className="p-2 text-muted-foreground hover:text-[#0a66c2] transition-colors duration-200" aria-label="LinkedIn Profile">
                <Linkedin className="size-5" />
              </a>
              <a href={`mailto:${DEVELOPER_INFO.email}`} className="p-2 text-muted-foreground hover:text-foreground transition-colors duration-200" aria-label="Email Me">
                <Mail className="size-5" />
              </a>
            </div>
          </div>
        </BlurFade>
      </div>

      {/* Full-width stats bar outside max-w-5xl so values fit cleanly without clipping */}
      <div className="relative z-10 mx-auto max-w-7xl 2xl:max-w-[1400px] px-4 sm:px-6 lg:px-8 w-full mt-10">
        <BlurFade delay={0.5} className="group/card relative hover:z-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-2 px-5 py-6 md:px-8 md:py-7 rounded-3xl morphism-card morphism-pop w-full">
            {stats.map((stat: any, idx: number) => {
              const displayValue = String(stat.value ?? '');
              return (
                <div key={stat.id || stat.label || idx} className="flex flex-col gap-1.5 md:gap-2 items-center justify-center px-3 py-2 relative group text-center">
                  {idx !== 0 && (
                    <div className="hidden lg:block absolute left-0 top-1/2 -translate-y-1/2 w-px h-12 bg-border"></div>
                  )}
                  <div className="font-heading text-lg sm:text-xl md:text-[22px] font-bold tracking-tight text-foreground transition-colors duration-200 group-hover:text-primary leading-snug text-balance">
                    {displayValue}
                  </div>
                  <span className="text-[10px] md:text-[11px] font-bold text-muted-foreground uppercase tracking-[0.14em] text-center">
                    {stat.label}
                  </span>
                </div>
              );
            })}
          </div>
        </BlurFade>
      </div>
    </section>
  );
}
