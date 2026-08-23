import { useState, useEffect } from 'react';
import { SKILL_CATEGORIES } from '@/data/portfolioData';
import { BlurFade } from '@/components/ui/blur-fade';
import { BentoGrid, BentoCard } from '@/components/ui/bento-grid';
import { Code, Bot, Zap, Cpu, ShieldCheck, Database, Server, HardDrive, Layers, FileText, Terminal, Globe, Lock, Box, Shield, Layout, Palette, Sparkles, Activity, Component } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const ICON_MAP: Record<string, any> = {
  Code, Bot, Zap, Cpu, ShieldCheck, Database, Server, HardDrive, Layers, FileText, Terminal, Globe, Lock, Box, Shield, Layout, Palette, Sparkles, Activity, Component
};

export function SkillsSection() {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://qweedsdcbb-myportfolio-backend.hf.space";

  const defaultHighlights = [
    { id: '2', name: "Programming", icon: "Code", description: "Python, Java, and C for robust algorithm design and backend logic.", cta: "Core Languages", span: "md:col-span-1" },
    { id: '3', name: "Backend & Web", icon: "Server", description: "FastAPI and Node.js for high-throughput, scalable web architectures.", cta: "API Development", span: "md:col-span-1" },
    { id: '4', name: "Databases", icon: "Database", description: "FAISS, ChromaDB, SQLite, and PostgreSQL for relational and semantic data.", cta: "Data Integrity", span: "md:col-span-1" }
  ];

  const [highlights, setHighlights] = useState(defaultHighlights);
  const [competencies, setCompetencies] = useState(SKILL_CATEGORIES.filter(cat => ["AI & Frameworks", "Tools & Infrastructure"].includes(cat.title)));

  useEffect(() => {
    const fetchArchitectureData = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/cms/architecture`);
        if (res.ok) {
          const data = await res.json();
          if (data.exists && data.data) {
            if (data.data.highlights && data.data.highlights.length > 0) setHighlights(data.data.highlights);
            if (data.data.competencies && data.data.competencies.length > 0) setCompetencies(data.data.competencies);
          }
        }
      } catch (e) {
        console.error("Failed to load architecture data:", e);
      }
    };
    fetchArchitectureData();
  }, [API_BASE_URL]);

  return (
    <section id="skills" className="py-24 bg-background">
      <div className="mx-auto max-w-7xl 2xl:max-w-[1400px] px-4 sm:px-6 lg:px-8">

        <BlurFade delay={0.1}>
          <div className="mb-8 max-w-2xl">
            <h2 className="text-3xl font-bold tracking-tight mb-4">Architecture & Expertise</h2>
            <p className="text-muted-foreground text-lg">
              Specialized in AI multi-agent orchestration, Retrieval-Augmented Generation, and scalable cloud microservices.
            </p>
          </div>
        </BlurFade>

        {/* Core Architecture Highlights (Small Info) */}
        <BlurFade delay={0.15} className="mb-12">
          <BentoGrid>
            {highlights.map((item) => {
              const IconComp = ICON_MAP[item.icon] || Bot;
              return (
                <BentoCard
                  key={item.id}
                  name={item.name}
                  className={item.span}
                  Icon={IconComp}
                  description={item.description}
                  cta={item.cta}
                />
              );
            })}
          </BentoGrid>
        </BlurFade>

        {/* Detailed Competencies Grid (Large Info) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {competencies.map((category, catIdx) => {
              const IconComp = category.title.includes("AI") ? Bot : Box;
              return (
                <BlurFade key={category.title} delay={0.2 + catIdx * 0.1}>
                  <Card className="h-full border border-white/60 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur-3xl shadow-[0_8px_30px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,1)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] rounded-3xl transition-all duration-500 hover:-translate-y-1 hover:bg-white/90 dark:hover:bg-white/10 hover:shadow-[0_20px_60px_-15px_rgba(var(--primary),0.3)] dark:hover:shadow-[0_0_40px_-10px_rgba(var(--primary),0.4)] hover:border-primary/50 relative overflow-hidden">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-foreground">
                            <IconComp className="size-5" />
                          </div>
                          <CardTitle className="text-xl font-semibold tracking-tight">{category.title}</CardTitle>
                        </div>
                        <span className="text-xs font-mono bg-primary/10 text-primary border border-primary/20 px-2 py-1 rounded">
                          {category.skills.length} Stack Items
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-2">{category.description}</p>
                    </CardHeader>
                <CardContent className="space-y-4">
                  {category.skills.map((skill) => {
                    const IconComponent = ICON_MAP[skill.icon] || Code;
                    return (
                      <div key={skill.name} className="flex items-center justify-between group">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted text-foreground group-hover:bg-primary group-hover:text-primary-foreground group-hover:shadow-[0_0_10px_rgba(var(--primary),0.5)] transition-all duration-300">
                            <IconComponent className="size-4" />
                          </div>
                          <span className="text-sm font-medium transition-colors group-hover:text-primary">{skill.name}</span>
                        </div>
                        <span className="text-xs text-muted-foreground font-mono bg-muted/50 px-2 py-1 rounded border border-border/50 group-hover:border-primary/30 transition-colors">
                          {skill.tag}
                        </span>
                      </div>
                    );
                  })}
                </CardContent>
                </Card>
            </BlurFade>
            );
          })}
        </div>

      </div>
    </section>
  );
}
