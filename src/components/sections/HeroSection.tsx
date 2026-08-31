import { useState, useEffect } from 'react';
import { ArrowRight, FileText, Bot, Linkedin, Github, Mail } from 'lucide-react';
import { BlurFade } from '@/components/ui/blur-fade';
import { WordRotate } from '@/components/ui/word-rotate';
import { Button } from '@/components/ui/button';
import { DEVELOPER_INFO } from '@/data/portfolioData';
import { motion, useSpring, useTransform, useMotionValue } from 'framer-motion';

interface HeroSectionProps {
  onOpenChat: () => void;
  onExploreProjects: () => void;
}

export function HeroSection({ onOpenChat, onExploreProjects }: HeroSectionProps) {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://qweedsdcbb-myportfolio-backend.hf.space";
  const [summary, setSummary] = useState(DEVELOPER_INFO.summary);
  const [stats, setStats] = useState(DEVELOPER_INFO.stats);
  const [quote, setQuote] = useState("Love what you do. Live the way you want.");
  const [heading, setHeading] = useState("Crafting AI Architectures &");
  const [rotatingWords, setRotatingWords] = useState([
    "RAG Systems",
    "Autonomous Agents",
    "Voice AI",
    "Agentic Workflows"
  ]);
  useEffect(() => {
    const fetchHeroData = async () => {
      try {
        let currentStats = DEVELOPER_INFO.stats;

        const res = await fetch(`${API_BASE_URL}/api/cms/hero_section`);
        if (res.ok) {
          const data = await res.json();
          if (data.exists && data.data) {
            if (data.data.summary) setSummary(data.data.summary);
            if (data.data.stats) currentStats = data.data.stats;
            if (data.data.quote) setQuote(data.data.quote);
            if (data.data.heading) setHeading(data.data.heading);
            if (data.data.rotatingWords) setRotatingWords(data.data.rotatingWords);
          }
        }

        // Dynamically compute real project count from vector database
        const projRes = await fetch(`${API_BASE_URL}/api/projects`);
        if (projRes.ok) {
          const projData = await projRes.json();
          const count = projData.projects?.length || 0;
          if (count > 0) {
            currentStats = currentStats.map((s: any) => {
              if (s.label?.toLowerCase().includes('engineering project') || s.id === 'projects') {
                return { ...s, value: `${count}+` };
              }
              return s;
            });
          }
        }

        setStats(currentStats);
      } catch (e) {
        console.error("Failed to load hero CMS data, falling back to static config.", e);
      }
    };
    fetchHeroData();
  }, [API_BASE_URL]);

  // Spring-based mouse tracking for fluid 3D tilt
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 100, damping: 20 });
  const mouseYSpring = useSpring(y, { stiffness: 100, damping: 20 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["10deg", "-10deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-10deg", "10deg"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();

    // Normalize mouse position between -0.5 and 0.5
    const width = rect.width;
    const height = rect.height;

    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;

    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <section id="overview" className="relative min-h-screen pt-24 pb-20 flex flex-col justify-center bg-background">
      {/* Subtle grid background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>

      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 w-full flex flex-col items-center text-center">
        <div className="relative mb-4 mt-2">
          {/* Framer Motion handles ONLY the initial entrance load (runs once) */}
          <motion.div
            initial={{ scale: 0.5, opacity: 0, y: -300 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{
              type: "spring",
              bounce: 0.65, // High bounce for playful ball effect
              duration: 1.2,
              delay: 0.1
            }}
          >
            {/* Pure CSS handling on the GPU Compositor thread (Zero JS Lag, Low-End Optimized) */}
            <div className="w-36 h-36 md:w-44 md:h-44 mx-auto cursor-pointer relative group">
              {/* Hardware-accelerated Glow Ring (Animating opacity is completely free on GPUs) */}
              <div
                className="absolute inset-0 rounded-full shadow-[0_0_50px_rgba(var(--primary),0.8)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{ backfaceVisibility: 'hidden', willChange: 'opacity' }}
              />

              {/* Hardware-accelerated Scale Container with Spring Tilt */}
              <motion.div
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                whileHover={{
                  scale: 1.05,
                  rotateZ: [0, -3, 3, -3, 3, 0],
                  transition: { duration: 0.5, type: "spring", bounce: 0.6 }
                }}
                className="w-full h-full rounded-full border-4 border-primary/90 shadow-[0_0_30px_rgba(var(--primary),0.4)] ring-4 ring-primary/20 relative transition-shadow duration-300 ease-out active:scale-[0.96] overflow-hidden bg-background"
                style={{
                  rotateX,
                  rotateY,
                  transformStyle: "preserve-3d",
                  outline: '1px solid transparent',
                  backfaceVisibility: 'hidden',
                  willChange: 'transform'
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
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 backdrop-blur-sm px-3 py-1.5 md:px-4 md:py-1.5 text-xs md:text-sm font-medium tracking-tight text-primary mb-6 shadow-sm hover:scale-[0.98] transition-transform cursor-default">
            <div className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </div>
            <span>Available for Engineering Opportunities</span>
          </div>
        </BlurFade>

        <BlurFade delay={0.2}>
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight text-foreground mb-4 md:mb-6 max-w-5xl leading-[1.1] md:leading-[1.1] flex flex-col items-center text-center px-2">
            <span className="block pb-2 sm:pb-3">{heading}</span>
            <span className="text-muted-foreground block h-[1.5em] w-full text-center overflow-visible">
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

            {/* Social Links */}
            <div className="flex items-center justify-center gap-6 mt-2">
              <a href={DEVELOPER_INFO.github} target="_blank" rel="noopener noreferrer" className="p-2 text-muted-foreground/80 hover:text-foreground hover:scale-110 hover:-translate-y-0.5 active:scale-95 transition-all duration-300" aria-label="GitHub Profile">
                <Github className="size-5" />
              </a>
              <a href={DEVELOPER_INFO.linkedin} target="_blank" rel="noopener noreferrer" className="p-2 text-muted-foreground/80 hover:text-[#0a66c2] hover:scale-110 hover:-translate-y-0.5 active:scale-95 transition-all duration-300" aria-label="LinkedIn Profile">
                <Linkedin className="size-5" />
              </a>
              <a href={`mailto:${DEVELOPER_INFO.email}`} className="p-2 text-muted-foreground/80 hover:text-foreground hover:scale-110 hover:-translate-y-0.5 active:scale-95 transition-all duration-300" aria-label="Email Me">
                <Mail className="size-5" />
              </a>
            </div>
          </div>
        </BlurFade>

        <BlurFade delay={0.5} className="w-full max-w-7xl 2xl:max-w-[1400px] mx-auto mt-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 md:p-8 rounded-3xl border border-white/60 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur-3xl shadow-[0_8px_30px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,1)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] w-full relative overflow-hidden transition-all duration-500 hover:shadow-[0_20px_60px_-15px_rgba(var(--primary),0.2)] hover:border-primary/30">
            {stats.map((stat: any, idx: number) => (
              <div key={idx} className="flex flex-col gap-2 md:gap-3 items-center justify-center p-2 relative group text-center">
                {/* Vertical Divider for desktop */}
                {idx !== 0 && (
                  <div className="hidden md:block absolute left-0 top-1/2 -translate-y-1/2 w-px h-12 bg-border/50"></div>
                )}
                <div className={`w-full overflow-hidden flex items-center ${stat.value.length > 7 ? 'justify-start [mask-image:linear-gradient(to_right,rgba(0,0,0,0),rgba(0,0,0,1)_5%,rgba(0,0,0,1)_95%,rgba(0,0,0,0))] [-webkit-mask-image:linear-gradient(to_right,rgba(0,0,0,0),rgba(0,0,0,1)_5%,rgba(0,0,0,1)_95%,rgba(0,0,0,0))]' : 'justify-center'}`}>
                  <div className={`font-heading text-lg md:text-xl lg:text-2xl font-bold tracking-tight text-foreground transition-colors group-hover:text-primary whitespace-nowrap ${stat.value.length > 7 ? 'animate-[marquee_15s_linear_infinite]' : ''}`}>
                    <span className={stat.value.length > 7 ? 'pr-12' : ''}>{stat.value}</span>
                    {stat.value.length > 7 && <span className="pr-12">{stat.value}</span>}
                  </div>
                </div>
                <span className="text-[10px] md:text-xs font-bold text-muted-foreground uppercase tracking-widest text-center">{stat.label}</span>
              </div>
            ))}
          </div>
        </BlurFade>
      </div>
    </section>
  );
}
