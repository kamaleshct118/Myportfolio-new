import { useState, useEffect } from 'react';
import { SKILL_CATEGORIES } from '@/data/portfolioData';
import { API_BASE_URL } from '@/config';
import { ICON_MAP } from '@/lib/icons';
import { BlurFade } from '@/components/ui/blur-fade';
import { BentoGrid, BentoCard } from '@/components/ui/bento-grid';
import { Bot, Box, Code } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function SkillsSection() {
  const defaultHighlights = [
    { id: '2', name: 'Programming', icon: 'Code', description: 'Python, Java, and C for robust algorithm design and backend logic.', cta: 'Core Languages', span: 'md:col-span-1' },
    { id: '3', name: 'Backend & Web', icon: 'Server', description: 'FastAPI and Node.js for high-throughput, scalable web architectures.', cta: 'API Development', span: 'md:col-span-1' },
    { id: '4', name: 'Databases', icon: 'Database', description: 'FAISS, ChromaDB, SQLite, and PostgreSQL for relational and semantic data.', cta: 'Data Integrity', span: 'md:col-span-1' },
  ];

  const [highlights, setHighlights] = useState(defaultHighlights);
  const [competencies, setCompetencies] = useState(
    SKILL_CATEGORIES.filter((cat) => ['AI & Frameworks', 'Tools & Infrastructure'].includes(cat.title))
  );

  useEffect(() => {
    const fetchArchitectureData = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/cms/architecture`);
        if (res.ok) {
          const data = await res.json();
          if (data.exists && data.data) {
            if (Array.isArray(data.data.highlights) && data.data.highlights.length > 0) {
              setHighlights(data.data.highlights);
            }
            if (Array.isArray(data.data.competencies) && data.data.competencies.length > 0) {
              setCompetencies(data.data.competencies);
            }
          }
        }
      } catch (e) {
        console.error('Failed to load architecture data:', e);
      }
    };
    fetchArchitectureData();
  }, []);

  return (
    <section id="skills" className="py-24 bg-transparent">
      <div className="mx-auto max-w-7xl 2xl:max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <BlurFade delay={0.1}>
          <div className="mb-8 max-w-2xl">
            <h2 className="text-3xl font-bold tracking-tight mb-4">Architecture & Expertise</h2>
            <p className="text-muted-foreground text-lg">
              Specialized in AI multi-agent orchestration, Retrieval-Augmented Generation, and scalable cloud microservices.
            </p>
          </div>
        </BlurFade>

        <BlurFade delay={0.15} className="mb-12">
          <BentoGrid>
            {highlights.map((item, idx) => {
              const IconComp = ICON_MAP[item.icon] || Bot;
              return (
                <BentoCard
                  key={item.id || `${item.name}-${idx}`}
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {competencies.map((category: any, catIdx: number) => {
            const IconComp = category.title?.includes('AI') ? Bot : Box;
            return (
              <BlurFade key={category.id || `${category.title}-${catIdx}`} delay={0.2 + catIdx * 0.1} className="group/card relative hover:z-10">
                <Card className="h-full morphism-card morphism-pop rounded-3xl relative overflow-hidden">
                  <CardHeader className="relative z-10">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl morphism-icon-well">
                          <IconComp className="size-5" />
                        </div>
                        <CardTitle className="text-xl font-semibold tracking-tight">{category.title}</CardTitle>
                      </div>
                      <span className="inline-flex items-center justify-center min-w-[116px] text-center text-xs font-mono morphism-inset text-muted-foreground px-2.5 py-1 rounded-md shrink-0 whitespace-nowrap">
                        {category.skills.length} Stack Items
                      </span>
                    </div>
                    {category.description && (
                      <p className="text-sm text-muted-foreground mt-2">{category.description}</p>
                    )}
                  </CardHeader>
                  <CardContent className="relative z-10 space-y-3.5">
                    {category.skills.map((skill: any, sIdx: number) => {
                      const IconComponent = ICON_MAP[skill.icon] || Code;
                      return (
                        <div key={`${skill.name}-${sIdx}`} className="flex items-center justify-between group/row py-0.5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg morphism-icon-well shrink-0">
                              <IconComponent className="size-4" />
                            </div>
                            <span className="text-sm font-medium text-foreground/90 transition-colors duration-200 group-hover/row:text-primary">{skill.name}</span>
                          </div>
                          <span className="inline-flex items-center justify-center min-w-[116px] text-center text-xs text-muted-foreground font-mono morphism-inset px-2.5 py-1 rounded-md shrink-0 whitespace-nowrap transition-colors duration-200 group-hover/row:text-foreground">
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
