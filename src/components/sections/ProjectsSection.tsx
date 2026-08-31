import { useState, useEffect } from 'react';
import { Project } from '@/data/portfolioData';
import { BlurFade } from '@/components/ui/blur-fade';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Github } from '@/components/ui/github-icon';
import { Bot, Loader2, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
interface ProjectsSectionProps {
  onAskAI: (project: Project) => void;
}

export function ProjectsSection({ onAskAI }: ProjectsSectionProps) {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://qweedsdcbb-myportfolio-backend.hf.space";
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/projects`);
        if (res.ok) {
          const data = await res.json();
          const transformed = (data.projects || []).map((p: any) => ({
            id: p.id.toString(),
            title: p.title,
            category: p.tags && p.tags.length > 0 ? (
              ['rag', 'ffn', 'llm', 'api'].includes(p.tags[0].toLowerCase())
                ? p.tags[0].toUpperCase()
                : p.tags[0].charAt(0).toUpperCase() + p.tags[0].slice(1).toLowerCase()
            ) : 'Engineering',
            description: p.summary ? p.summary.substring(0, 160) + '...' : '',
            longDescription: p.summary || '',
            imageUrl: p.image_path ? (p.image_path.startsWith('http') || p.image_path.startsWith('data:') ? p.image_path : `${API_BASE_URL}${p.image_path}`) : '',
            tags: p.tags || [],
            githubUrl: p.links?.github || '#',
            demoUrl: p.links?.demo || '',
            highlights: p.tags && p.tags.length > 0
              ? p.tags.slice(0, 3).map((t: string, i: number) => {
                const prefixes = ['Primary Architecture:', 'Core Infrastructure:', 'Key Integration:'];
                return `${prefixes[i % prefixes.length]} ${t}`;
              })
              : ['Full-Stack Implementation', 'High Performance UI', 'Scalable Architecture'],
            architectureNotes: `Designed as a production-grade system, ${p.title} utilizes ${p.tags && p.tags.length > 0 ? p.tags.join(', ') : 'a modern technology stack'} to ensure scalable, high-fidelity performance and reliable data orchestration.`,
            featured: true,
          }));

          // Apply custom order from Admin Dashboard if it exists
          const savedOrder = localStorage.getItem('portfolio_project_order');
          if (savedOrder) {
            try {
              const orderIds = JSON.parse(savedOrder);
              transformed.sort((a: any, b: any) => {
                const posA = orderIds.indexOf(a.id);
                const posB = orderIds.indexOf(b.id);
                if (posA === -1 && posB === -1) return 0;
                if (posA === -1) return 1; // Push new/unordered projects to the end
                if (posB === -1) return -1;
                return posA - posB;
              });
            } catch (e) {
              console.error("Failed to parse project order", e);
            }
          }

          setProjects(transformed);
        }
      } catch (err) {
        console.error("Failed to fetch dynamic projects from backend:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProjects();
  }, [API_BASE_URL]);

  const categories = ['All', ...Array.from(new Set(projects.map(p => p.category)))];

  const filteredProjects =
    selectedCategory === 'All'
      ? projects
      : projects.filter((p) => p.category === selectedCategory);

  return (
    <section id="projects" className="py-24 bg-muted/30 border-t border-border">
      <div className="mx-auto max-w-7xl 2xl:max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <BlurFade delay={0.1}>
          <div className="mb-8">
            <h2 className="text-3xl font-bold tracking-tight mb-4">Selected Work</h2>
            <p className="text-muted-foreground max-w-2xl text-lg">
              Production-grade systems, microservices, and RAG architectures built for scale and reliability.
            </p>
          </div>
        </BlurFade>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="h-full flex flex-col rounded-3xl overflow-hidden border-none bg-background/5 dark:bg-background/20 backdrop-blur-2xl shadow-none">
                <div className="aspect-[16/9] bg-muted/20 relative overflow-hidden flex items-center justify-center">
                  {/* Butter-Smooth GSAP-style Exploding Liquid Loader */}
                  <motion.div
                    className="absolute w-12 h-12 bg-primary/40 rounded-full blur-xl"
                    animate={{ scale: [1, 3, 1], opacity: [0.8, 0, 0.8] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  />
                  <motion.div
                    className="absolute w-8 h-8 bg-foreground/20 rounded-full blur-md"
                    animate={{ scale: [0.5, 1.5, 0.5], opacity: [0.5, 0.1, 0.5] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "circInOut" }}
                  />
                  <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-background/10 to-transparent z-10" />
                </div>
                <div className="p-6 space-y-4 bg-muted/10 relative z-20">
                  <div className="h-6 bg-muted/40 rounded-md w-1/3 animate-pulse" />
                  <div className="space-y-2">
                    <div className="h-4 bg-muted/30 rounded w-full animate-pulse" />
                    <div className="h-4 bg-muted/30 rounded w-5/6 animate-pulse" />
                  </div>
                  <div className="flex gap-2 pt-2">
                    <div className="h-6 bg-muted/40 rounded-full w-16 animate-pulse" />
                    <div className="h-6 bg-muted/40 rounded-full w-20 animate-pulse" />
                    <div className="h-6 bg-muted/40 rounded-full w-14 animate-pulse" />
                  </div>
                  <div className="flex justify-between items-center pt-4">
                    <div className="h-4 bg-muted/40 rounded w-24 animate-pulse" />
                    <div className="flex gap-2">
                      <div className="h-9 w-9 rounded-full bg-muted/40 animate-pulse" />
                      <div className="h-9 w-9 rounded-full bg-muted/40 animate-pulse" />
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <>
            <BlurFade delay={0.15}>
              <div className="flex overflow-x-auto pb-4 -mx-4 px-4 sm:mx-0 sm:px-0 sm:overflow-visible sm:pb-0 sm:flex-wrap gap-2 sm:gap-1.5 mb-8 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`whitespace-nowrap px-4 py-2 sm:px-3 sm:py-1.5 text-sm sm:text-[13px] font-medium rounded-full transition-colors shrink-0 ${selectedCategory === cat
                      ? 'bg-foreground text-background shadow-md'
                      : 'bg-background border border-border text-muted-foreground hover:text-foreground'
                      }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </BlurFade>

            {filteredProjects.length === 0 ? (
              <div className="py-20 text-center border-2 border-dashed border-border rounded-xl text-muted-foreground">
                <p>No projects available in the database yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredProjects.map((project, idx) => (
                  <BlurFade key={project.id} delay={0.2 + idx * 0.1}>
                    <Card className="group h-full flex flex-col rounded-3xl overflow-hidden border border-white/60 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur-3xl transition-all duration-500 hover:-translate-y-1 hover:bg-white/90 dark:hover:bg-white/10 hover:shadow-[0_20px_60px_-15px_rgba(var(--primary),0.3)] dark:hover:shadow-[0_0_40px_-10px_rgba(var(--primary),0.4)] shadow-[0_8px_30px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,1)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] hover:border-primary/40">
                      <div className="relative aspect-[16/9] overflow-hidden bg-black/5 dark:bg-white/5">
                        
                        {/* Butter-Smooth Exploding Preloader */}
                        <div className="absolute inset-0 z-0 flex items-center justify-center overflow-hidden">
                          <motion.div
                            className="absolute w-16 h-16 bg-primary/40 rounded-full blur-2xl"
                            animate={{ scale: [1, 3.5, 1], opacity: [0.8, 0, 0.8] }}
                            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                          />
                        </div>

                        {/* Liquid Glassmorphism Overlay */}
                        <div className="hidden md:block absolute inset-0 z-20 bg-gradient-to-tr from-white/10 via-white/0 to-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none mix-blend-overlay"></div>
                        
                        <img
                          src={project.imageUrl}
                          alt={project.title}
                          className="relative z-10 object-cover w-full h-full md:grayscale-[15%] md:hover:grayscale-0 transition-all duration-[1200ms] opacity-0"
                          style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)', transform: 'scale(0.95)' }}
                          onLoad={(e) => {
                            e.currentTarget.style.opacity = '1';
                            e.currentTarget.style.transform = 'scale(1)';
                            const preloader = e.currentTarget.previousElementSibling?.previousElementSibling;
                            if (preloader) preloader.classList.add('hidden');
                          }}
                        />
                        <div className="absolute top-4 left-4 z-30 bg-background/95 md:bg-background/80 border border-white/10 text-xs font-bold px-3 py-1.5 rounded-full shadow-lg text-foreground md:transition-transform md:duration-500 md:hover:scale-105">
                          {project.category}
                        </div>
                      </div>

                      <CardHeader className="pt-2 pb-3 px-6 relative z-10">
                        <CardTitle className="text-xl font-heading leading-tight">{project.title}</CardTitle>
                        <CardDescription className="line-clamp-2 text-sm mt-1 leading-relaxed">
                          {project.description}
                        </CardDescription>
                      </CardHeader>

                      <CardContent className="flex-1 px-6 pb-2">
                        <div className="flex flex-wrap gap-2">
                          {project.tags.slice(0, 4).map((tag) => (
                            <span key={tag} className="text-[11px] font-bold bg-primary/10 text-primary px-3 py-1 rounded-full">
                              {tag}
                            </span>
                          ))}
                          {project.tags.length > 4 && (
                            <span className="text-[11px] font-bold bg-muted text-muted-foreground px-3 py-1 rounded-full">
                              +{project.tags.length - 4}
                            </span>
                          )}
                        </div>
                      </CardContent>

                      <CardFooter className="flex items-center justify-between gap-3 pt-2 pb-6 px-6 relative z-10">
                        <button onClick={() => setSelectedProject(project)} className="text-sm font-bold text-foreground hover:text-primary transition-colors flex items-center gap-1 group">
                          View Details <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
                        </button>
                        <div className="flex gap-4">
                          <Button onClick={() => onAskAI(project)} variant="ghost" size="icon" className="rounded-full bg-muted hover:bg-primary/20 hover:text-primary transition-colors size-9 p-0 overflow-hidden">
                            <img src="/ask-ai-icon.png?v=6" alt="AI" className="w-full h-full object-cover rounded-full" />
                          </Button>
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex h-9 w-9 items-center justify-center rounded-full bg-muted hover:bg-primary/20 hover:text-primary hover:-translate-y-0.5 active:scale-95 transition-all duration-300"
                          >
                            <Github className="size-4" />
                          </a>
                        </div>
                      </CardFooter>
                    </Card>
                  </BlurFade>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {selectedProject && (
        <Dialog
          isOpen={!!selectedProject}
          onClose={() => setSelectedProject(null)}
          title={selectedProject.title}
          description={selectedProject.category}
          className="max-w-3xl"
        >
          <div className="space-y-6">
            {selectedProject.imageUrl && (
              <div className="relative aspect-[21/9] rounded-lg overflow-hidden border border-border shadow-sm bg-muted">
                <div className="absolute inset-0 animate-pulse bg-primary/10" />
                <img
                  src={selectedProject.imageUrl}
                  alt={selectedProject.title}
                  className="relative z-10 w-full h-full object-cover transition-opacity duration-500 opacity-0"
                  onLoad={(e) => {
                    e.currentTarget.classList.remove('opacity-0');
                    e.currentTarget.classList.add('opacity-100');
                  }}
                />
              </div>
            )}

            <div>
              <h4 className="font-semibold text-foreground mb-2 font-heading">Overview</h4>
              <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-wrap">{selectedProject.longDescription}</p>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-foreground mb-3 font-heading">Technical Highlights</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {selectedProject.highlights.map((h, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-primary mt-0.5">•</span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-3 font-heading">Architecture Notes</h4>
                <div className="bg-muted/50 rounded-lg p-4 text-sm text-muted-foreground font-mono shadow-sm border border-border/50">
                  {selectedProject.architectureNotes}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 pt-4 border-t border-border">
              {selectedProject.githubUrl && selectedProject.githubUrl !== '#' && (
                <a href={selectedProject.githubUrl} target="_blank" rel="noreferrer">
                  <Button>
                    <Github className="size-4 mr-2" />
                    View Repository
                  </Button>
                </a>
              )}
              {selectedProject.demoUrl && (
                <a href={selectedProject.demoUrl} target="_blank" rel="noreferrer">
                  <Button variant="outline">
                    Live Demo
                  </Button>
                </a>
              )}
              <Button variant="secondary" onClick={() => {
                const proj = selectedProject;
                setSelectedProject(null);
                onAskAI(proj);
              }} className="pl-2">
                <div className="size-5 rounded-full overflow-hidden mr-2 shrink-0 border border-primary/20">
                  <img src="/ask-ai-icon.png?v=6" alt="AI" className="w-full h-full object-cover" />
                </div>
                Ask AI About Architecture
              </Button>
            </div>
          </div>
        </Dialog>
      )}
    </section>
  );
}
