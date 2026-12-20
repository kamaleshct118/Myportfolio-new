import { useState, useEffect, useCallback } from 'react';
import { Project } from '@/data/portfolioData';
import { API_BASE_URL, resolveMediaUrl } from '@/config';
import { BlurFade } from '@/components/ui/blur-fade';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Github } from '@/components/ui/github-icon';
import { ArrowRight, FolderGit2, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

interface ProjectsSectionProps {
  onAskAI: (project: Project) => void;
}

function ProjectImage({
  src,
  alt,
  category,
  priority = false,
}: {
  src: string;
  alt: string;
  category: string;
  priority?: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  return (
    <div className="relative aspect-[21/10] overflow-hidden bg-muted/60 dark:bg-white/[0.03] border-b border-border/60 dark:border-white/[0.07]">
      {!loaded && !errored && src && (
        <div className="absolute inset-0 z-0 animate-pulse bg-muted/80 dark:bg-white/[0.04]" />
      )}

      {src && !errored ? (
        <img
          src={src}
          alt={alt}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          onLoad={() => setLoaded(true)}
          onError={() => setErrored(true)}
          className="relative z-10 object-cover w-full h-full"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground/60 gap-2">
          <FolderGit2 className="size-9" />
          <span className="text-xs font-mono">{alt}</span>
        </div>
      )}

      <div className="absolute top-3 left-3 z-30 glassmorphism text-[11px] font-bold px-2.5 py-1 rounded-full text-foreground">
        {category}
      </div>
    </div>
  );
}

export function ProjectsSection({ onAskAI }: ProjectsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const fetchProjects = useCallback(async () => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/projects`);
      if (!res.ok) {
        if (res.status === 503) {
          setFetchError('Database is temporarily unavailable. Please try again in a moment.');
        } else {
          setFetchError('Unable to load projects right now. Please try again.');
        }
        return;
      }

      const data = await res.json();
      const transformed: Project[] = (data.projects || []).map((p: any) => {
        const rawSummary: string = p.summary || '';
        const shortDesc =
          rawSummary.length > 160 ? `${rawSummary.substring(0, 160).trimEnd()}...` : rawSummary;

        return {
          id: p.id.toString(),
          title: p.title,
          category:
            p.tags && p.tags.length > 0
              ? ['rag', 'ffn', 'llm', 'api'].includes(p.tags[0].toLowerCase())
                ? p.tags[0].toUpperCase()
                : p.tags[0].charAt(0).toUpperCase() + p.tags[0].slice(1).toLowerCase()
              : 'Engineering',
          description: shortDesc,
          longDescription: rawSummary,
          imageUrl: resolveMediaUrl(p.image_path),
          tags: p.tags || [],
          githubUrl: p.links?.github || '',
          demoUrl: p.links?.demo || '',
          highlights:
            p.tags && p.tags.length > 0
              ? p.tags.slice(0, 3).map((t: string, i: number) => {
                  const prefixes = ['Primary Architecture:', 'Core Infrastructure:', 'Key Integration:'];
                  return `${prefixes[i % prefixes.length]} ${t}`;
                })
              : ['Full-Stack Implementation', 'High Performance UI', 'Scalable Architecture'],
          architectureNotes: `Designed as a production-grade system, ${p.title} utilizes ${
            p.tags && p.tags.length > 0 ? p.tags.join(', ') : 'a modern technology stack'
          } to ensure scalable, high-fidelity performance and reliable data orchestration.`,
          featured: true,
        };
      });

      const savedOrder = localStorage.getItem('portfolio_project_order');
      if (savedOrder) {
        try {
          const orderIds: string[] = JSON.parse(savedOrder);
          transformed.sort((a, b) => {
            const posA = orderIds.indexOf(a.id);
            const posB = orderIds.indexOf(b.id);
            if (posA === -1 && posB === -1) return 0;
            if (posA === -1) return 1;
            if (posB === -1) return -1;
            return posA - posB;
          });
        } catch (e) {
          console.error('Failed to parse project order', e);
        }
      }

      setProjects(transformed);
    } catch (err) {
      console.error('Failed to fetch dynamic projects from backend:', err);
      setFetchError('Could not connect to the backend server. Please try again shortly.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const categories = ['All', ...Array.from(new Set(projects.map((p) => p.category)))];
  const filteredProjects =
    selectedCategory === 'All' ? projects : projects.filter((p) => p.category === selectedCategory);

  return (
    <section id="projects" className="py-24 bg-black/[0.022] dark:bg-white/[0.012] border-t border-border/60 dark:border-white/[0.06]">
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="h-full flex flex-col rounded-2xl overflow-hidden morphism-card">
                <div className="aspect-[21/10] bg-muted/60 dark:bg-white/[0.04] animate-pulse" />
                <div className="p-5 space-y-3">
                  <div className="h-5 bg-muted/80 dark:bg-white/[0.08] rounded-md w-1/3 animate-pulse" />
                  <div className="space-y-2">
                    <div className="h-3.5 bg-muted/60 dark:bg-white/[0.05] rounded w-full animate-pulse" />
                    <div className="h-3.5 bg-muted/60 dark:bg-white/[0.05] rounded w-5/6 animate-pulse" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : fetchError ? (
          <div className="py-16 px-6 text-center border-2 border-dashed border-destructive/30 rounded-2xl bg-destructive/5 text-foreground space-y-4">
            <p className="text-base font-medium">{fetchError}</p>
            <Button variant="outline" onClick={fetchProjects}>
              <RefreshCw className="size-4 mr-2" />
              Retry
            </Button>
          </div>
        ) : (
          <>
            <BlurFade delay={0.15}>
              <div className="flex overflow-x-auto pb-4 -mx-4 px-4 sm:mx-0 sm:px-0 sm:overflow-visible sm:pb-0 sm:flex-wrap gap-2 sm:gap-1.5 mb-8 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`whitespace-nowrap px-4 py-2 sm:px-3 sm:py-1.5 text-sm sm:text-[13px] font-medium rounded-full transition-colors shrink-0 ${
                      selectedCategory === cat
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
                {filteredProjects.map((project, idx) => (
                  <BlurFade
                    key={project.id}
                    delay={Math.min(idx * 0.04, 0.16)}
                    duration={0.25}
                    yOffset={12}
                    variant={{
                      hidden: { y: 12, opacity: 0 },
                      visible: { y: 0, opacity: 1 },
                    }}
                    className="group/card relative hover:z-10"
                  >
                    <Card className="group h-full flex flex-col rounded-2xl overflow-hidden morphism-card morphism-pop">
                      <ProjectImage
                        src={project.imageUrl}
                        alt={project.title}
                        category={project.category}
                        priority={idx < 2}
                      />

                      <CardHeader className="pt-4 pb-2 px-5 relative z-10">
                        <CardTitle className="text-lg font-heading leading-tight">{project.title}</CardTitle>
                        <CardDescription className="line-clamp-2 text-sm mt-1 leading-relaxed">
                          {project.description}
                        </CardDescription>
                      </CardHeader>

                      <CardContent className="flex-1 px-5 pb-3">
                        <div className="flex flex-wrap gap-1.5">
                          {project.tags.slice(0, 4).map((tag) => (
                            <span key={tag} className="text-[11px] font-semibold morphism-inset text-foreground/85 px-2.5 py-0.5 rounded-full">
                              {tag}
                            </span>
                          ))}
                          {project.tags.length > 4 && (
                            <span className="text-[11px] font-semibold morphism-inset text-muted-foreground px-2.5 py-0.5 rounded-full">
                              +{project.tags.length - 4}
                            </span>
                          )}
                        </div>
                      </CardContent>

                      <CardFooter className="flex items-center justify-between gap-3 pt-1 pb-4 px-5 relative z-10">
                        <button onClick={() => setSelectedProject(project)} className="text-sm font-semibold text-foreground hover:text-primary transition-colors flex items-center gap-1 group/btn">
                          View Details <ArrowRight className="size-3.5 group-hover/btn:translate-x-1 transition-transform" />
                        </button>
                        <div className="flex gap-2.5">
                          <Button onClick={() => onAskAI(project)} variant="ghost" size="icon" className="rounded-full morphism-icon-well morphism-icon-well-interactive size-8 p-0 overflow-hidden" aria-label={`Ask AI about ${project.title}`}>
                            <img src="/ask-ai-icon.png?v=6" alt="AI" className="w-full h-full object-cover rounded-full" />
                          </Button>
                          {project.githubUrl && project.githubUrl !== '#' && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`${project.title} GitHub repository`}
                              className="flex h-8 w-8 items-center justify-center rounded-full morphism-icon-well morphism-icon-well-interactive"
                            >
                              <Github className="size-3.5" />
                            </a>
                          )}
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
                <img
                  src={selectedProject.imageUrl}
                  alt={selectedProject.title}
                  className="w-full h-full object-cover"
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

            <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-border">
              {selectedProject.githubUrl && selectedProject.githubUrl !== '#' && (
                <a href={selectedProject.githubUrl} target="_blank" rel="noopener noreferrer">
                  <Button>
                    <Github className="size-4 mr-2" />
                    View Repository
                  </Button>
                </a>
              )}
              {selectedProject.demoUrl && (
                <a href={selectedProject.demoUrl} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline">Live Demo</Button>
                </a>
              )}
              <Button
                variant="secondary"
                onClick={() => {
                  const proj = selectedProject;
                  setSelectedProject(null);
                  onAskAI(proj);
                }}
                className="pl-2"
              >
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
