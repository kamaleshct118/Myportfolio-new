import { useState, useEffect, useCallback } from 'react';
import { Project } from '@/data/portfolioData';
import { API_BASE_URL, resolveMediaUrl } from '@/config';
import { BlurFade } from '@/components/ui/blur-fade';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Github } from '@/components/ui/github-icon';
import { ArrowRight, FolderGit2, RefreshCw, FileText, LayoutTemplate, Loader2, AlertCircle, Sparkles, ExternalLink, Layers, CheckCircle2, Compass, Lightbulb } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

interface ProjectCaseStudy {
  headline?: string;
  overview: string;
  problem?: string;
  pipeline?: { step: string; detail: string }[];
  features?: { title: string; detail: string }[];
  engineering_notes?: string[];
  future_work?: string[];
}

function parseCaseStudy(raw: string): ProjectCaseStudy | null {
  const trimmed = (raw || '').trim();
  if (!trimmed.startsWith('{')) return null;
  try {
    const parsed = JSON.parse(trimmed);
    if (parsed && typeof parsed === 'object' && typeof parsed.overview === 'string' && parsed.overview.trim()) {
      return parsed as ProjectCaseStudy;
    }
  } catch {
    return null;
  }
  return null;
}

interface ProjectsSectionProps {
  onAskAI: (project: Project, customPrompt?: string) => void;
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
  const [modalTab, setModalTab] = useState<'overview' | 'readme'>('overview');
  const [readmeCache, setReadmeCache] = useState<Record<string, string>>({});
  const [readmeLoading, setReadmeLoading] = useState(false);
  const [readmeError, setReadmeError] = useState<string | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const openProjectDetails = (project: Project) => {
    setSelectedProject(project);
    setModalTab('overview');
    setReadmeError(null);
  };

  const loadReadmeForProject = useCallback(async (project: Project) => {
    if (readmeCache[project.id]) {
      setReadmeError(null);
      return;
    }
    if (!project.readmeUrl) {
      setReadmeError('No README document is attached to this project.');
      return;
    }
    setReadmeLoading(true);
    setReadmeError(null);
    try {
      const res = await fetch(project.readmeUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      setReadmeCache((prev) => ({ ...prev, [project.id]: text }));
    } catch {
      setReadmeError('Could not load the project README right now. Please try again.');
    } finally {
      setReadmeLoading(false);
    }
  }, [readmeCache]);

  const handleSelectTab = (tab: 'overview' | 'readme') => {
    setModalTab(tab);
    if (tab === 'readme' && selectedProject) {
      loadReadmeForProject(selectedProject);
    }
  };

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
        const caseStudy = parseCaseStudy(rawSummary);
        const cardSource = caseStudy ? caseStudy.headline || caseStudy.overview : rawSummary;
        const shortDesc =
          cardSource.length > 165 ? `${cardSource.substring(0, 165).trimEnd()}...` : cardSource;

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
          readmeUrl: resolveMediaUrl(p.readme_url),
          highlights: [],
          architectureNotes: '',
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
                        <button onClick={() => openProjectDetails(project)} className="text-sm font-semibold text-foreground hover:text-primary transition-colors flex items-center gap-1 group/btn">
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

      {selectedProject && (() => {
        const caseStudy = parseCaseStudy(selectedProject.longDescription);
        return (
        <Dialog
          isOpen={!!selectedProject}
          onClose={() => setSelectedProject(null)}
          title={selectedProject.title}
          description={selectedProject.category}
          className="max-w-4xl"
        >
          <div className="flex flex-col max-h-[78vh]">
            <div className="flex items-center gap-2 pb-3 mb-4 border-b border-border/70 shrink-0">
              <button
                type="button"
                onClick={() => handleSelectTab('overview')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  modalTab === 'overview'
                    ? 'bg-primary/12 text-primary border border-primary/25'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/60 border border-transparent'
                }`}
              >
                <LayoutTemplate className="size-3.5" />
                Case Study
              </button>
              <button
                type="button"
                onClick={() => handleSelectTab('readme')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  modalTab === 'readme'
                    ? 'bg-primary/12 text-primary border border-primary/25'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/60 border border-transparent'
                }`}
              >
                <FileText className="size-3.5" />
                Raw README
              </button>
            </div>

            <div className="flex-1 overflow-y-auto pr-1.5 space-y-6">
              {modalTab === 'overview' ? (
                <>
                  {selectedProject.imageUrl && (
                    <div className="relative aspect-[21/9] rounded-xl overflow-hidden border border-border shadow-sm bg-muted">
                      <img
                        src={selectedProject.imageUrl}
                        alt={selectedProject.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  {caseStudy ? (
                    <div className="space-y-6">
                      <div>
                        <h4 className="font-semibold text-foreground mb-2 font-heading text-base">Overview</h4>
                        <p className="text-muted-foreground text-sm leading-relaxed">
                          {caseStudy.overview}
                        </p>
                      </div>

                      {caseStudy.problem && (
                        <div className="p-4 rounded-xl border border-primary/20 bg-primary/[0.04]">
                          <h4 className="font-semibold text-foreground mb-1.5 font-heading text-sm flex items-center gap-2">
                            <Compass className="size-4 text-primary shrink-0" />
                            The Problem It Solves
                          </h4>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            {caseStudy.problem}
                          </p>
                        </div>
                      )}

                      {caseStudy.pipeline && caseStudy.pipeline.length > 0 && (
                        <div>
                          <h4 className="font-semibold text-foreground mb-3 font-heading text-base flex items-center gap-2">
                            <Layers className="size-4 text-primary shrink-0" />
                            How It Works
                          </h4>
                          <div className="space-y-2.5">
                            {caseStudy.pipeline.map((stage, idx) => (
                              <div
                                key={idx}
                                className="flex gap-3.5 p-3.5 rounded-xl border border-border/70 bg-muted/25"
                              >
                                <div className="size-7 rounded-lg bg-primary/12 border border-primary/25 text-primary font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                                  {String(idx + 1).padStart(2, '0')}
                                </div>
                                <div className="min-w-0">
                                  <div className="font-semibold text-sm text-foreground mb-0.5">
                                    {stage.step}
                                  </div>
                                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                                    {stage.detail}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {caseStudy.features && caseStudy.features.length > 0 && (
                        <div>
                          <h4 className="font-semibold text-foreground mb-3 font-heading text-base flex items-center gap-2">
                            <CheckCircle2 className="size-4 text-primary shrink-0" />
                            Key Capabilities
                          </h4>
                          <div className="grid sm:grid-cols-2 gap-3">
                            {caseStudy.features.map((feat, idx) => (
                              <div
                                key={idx}
                                className="p-3.5 rounded-xl border border-border/70 bg-background/60 space-y-1"
                              >
                                <div className="font-semibold text-sm text-foreground">{feat.title}</div>
                                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                                  {feat.detail}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {caseStudy.engineering_notes && caseStudy.engineering_notes.length > 0 && (
                        <div>
                          <h4 className="font-semibold text-foreground mb-2.5 font-heading text-base flex items-center gap-2">
                            <Lightbulb className="size-4 text-primary shrink-0" />
                            Key Engineering Decisions
                          </h4>
                          <ul className="space-y-2 text-sm text-muted-foreground">
                            {caseStudy.engineering_notes.map((note, idx) => (
                              <li key={idx} className="flex gap-2.5 leading-relaxed">
                                <span className="text-primary font-bold mt-0.5 shrink-0">•</span>
                                <span>{note}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {caseStudy.future_work && caseStudy.future_work.length > 0 && (
                        <div className="pt-1">
                          <h4 className="font-semibold text-foreground mb-2 font-heading text-sm">
                            Planned Next Steps
                          </h4>
                          <ul className="space-y-1.5 text-xs sm:text-sm text-muted-foreground">
                            {caseStudy.future_work.map((item, idx) => (
                              <li key={idx} className="flex gap-2 leading-relaxed">
                                <span className="text-muted-foreground/70 shrink-0">→</span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div>
                      <h4 className="font-semibold text-foreground mb-2 font-heading">Overview</h4>
                      <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-wrap">
                        {selectedProject.longDescription || 'No summary available yet. Open the Raw README tab for complete details.'}
                      </p>
                    </div>
                  )}

                  {selectedProject.tags.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-foreground mb-2.5 font-heading text-sm">Core Stack</h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedProject.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-xs font-medium morphism-inset text-foreground/85 px-3 py-1 rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="pt-1">
                    <h4 className="font-semibold text-foreground mb-2.5 font-heading text-sm flex items-center gap-1.5">
                      <Sparkles className="size-4 text-primary" />
                      Explore with AI
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {[
                        {
                          label: 'How does it work?',
                          prompt: `Explain in plain English what ${selectedProject.title} does and how it works conceptually.`,
                        },
                        {
                          label: 'Architecture flow',
                          prompt: `Walk me through the high-level architecture flow of ${selectedProject.title} and why each stage exists.`,
                        },
                        {
                          label: 'Problem it solves',
                          prompt: `What real problem does ${selectedProject.title} solve and how is it useful in practice?`,
                        },
                      ].map((q) => (
                        <button
                          key={q.label}
                          type="button"
                          onClick={() => {
                            const proj = selectedProject;
                            setSelectedProject(null);
                            onAskAI(proj, q.prompt);
                          }}
                          className="text-xs bg-muted/50 border border-border hover:border-primary/40 hover:bg-primary/10 text-muted-foreground hover:text-primary rounded-full px-3.5 py-1.5 transition-colors"
                        >
                          {q.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : readmeLoading ? (
                <div className="py-16 flex flex-col items-center justify-center gap-3 text-muted-foreground">
                  <Loader2 className="size-7 animate-spin text-primary" />
                  <span className="text-sm">Loading README…</span>
                </div>
              ) : readmeError ? (
                <div className="py-10 px-6 rounded-xl border border-destructive/30 bg-destructive/5 text-center space-y-3">
                  <AlertCircle className="size-7 text-destructive mx-auto" />
                  <p className="text-sm text-destructive">{readmeError}</p>
                  {selectedProject.readmeUrl && (
                    <Button variant="outline" size="sm" onClick={() => loadReadmeForProject(selectedProject)}>
                      <RefreshCw className="size-3.5 mr-1.5" />
                      Retry
                    </Button>
                  )}
                </div>
              ) : (
                <div className="rounded-xl border border-border/70 bg-muted/20 p-5 text-sm leading-relaxed text-foreground/90 whitespace-pre-line">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      h1: ({ node, ...props }) => <h1 className="text-xl font-bold font-heading text-foreground mt-2 mb-3 pb-2 border-b border-border/60" {...props} />,
                      h2: ({ node, ...props }) => <h2 className="text-lg font-bold font-heading text-foreground mt-5 mb-2 pb-1 border-b border-border/40" {...props} />,
                      h3: ({ node, ...props }) => <h3 className="text-base font-semibold text-foreground mt-4 mb-1.5" {...props} />,
                      p: ({ node, ...props }) => <p className="mb-3 last:mb-0 text-muted-foreground leading-relaxed" {...props} />,
                      ul: ({ node, ...props }) => <ul className="list-disc pl-5 mb-3 space-y-1 text-muted-foreground" {...props} />,
                      ol: ({ node, ...props }) => <ol className="list-decimal pl-5 mb-3 space-y-1 text-muted-foreground" {...props} />,
                      li: ({ node, ...props }) => <li className="leading-relaxed" {...props} />,
                      blockquote: ({ node, ...props }) => <blockquote className="border-l-2 border-primary/50 pl-3 italic text-muted-foreground my-3" {...props} />,
                      a: ({ node, ...props }) => <a className="text-primary underline underline-offset-2 hover:text-primary/80" target="_blank" rel="noopener noreferrer" {...props} />,
                      table: ({ node, ...props }) => (
                        <div className="my-3 w-full overflow-x-auto rounded-xl border border-border/80 bg-background/60 shadow-sm">
                          <table className="w-full min-w-[520px] border-collapse text-left text-xs" {...props} />
                        </div>
                      ),
                      thead: ({ node, ...props }) => <thead className="bg-muted/80 text-foreground border-b border-border" {...props} />,
                      tbody: ({ node, ...props }) => <tbody className="divide-y divide-border/60" {...props} />,
                      tr: ({ node, ...props }) => <tr className="even:bg-muted/25" {...props} />,
                      th: ({ node, ...props }) => <th className="px-3 py-2 font-semibold text-foreground whitespace-nowrap border-r border-border/50 last:border-r-0" {...props} />,
                      td: ({ node, ...props }) => <td className="px-3 py-2 align-top text-muted-foreground whitespace-pre-line border-r border-border/40 last:border-r-0" {...props} />,
                      pre: ({ node, ...props }) => <pre className="bg-background border border-border rounded-lg p-3.5 overflow-x-auto text-xs font-mono my-3" {...props} />,
                      code: ({ node, className, ...props }) =>
                        className ? (
                          <code className={`font-mono text-xs ${className}`} {...props} />
                        ) : (
                          <code className="bg-muted px-1.5 py-0.5 rounded font-mono text-[11px] text-foreground" {...props} />
                        ),
                    }}
                  >
                    {(readmeCache[selectedProject.id] || '').replace(/<br\s*\/?>/gi, '\n')}
                  </ReactMarkdown>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4 mt-4 border-t border-border shrink-0">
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
                  <Button variant="outline">
                    <ExternalLink className="size-4 mr-2" />
                    Live Demo
                  </Button>
                </a>
              )}
              <Button
                variant="secondary"
                onClick={() => {
                  const proj = selectedProject;
                  setSelectedProject(null);
                  onAskAI(proj);
                }}
                className="pl-2 ml-auto"
              >
                <div className="size-5 rounded-full overflow-hidden mr-2 shrink-0 border border-primary/20">
                  <img src="/ask-ai-icon.png?v=6" alt="AI" className="w-full h-full object-cover" />
                </div>
                Ask AI About Project
              </Button>
            </div>
          </div>
        </Dialog>
        );
      })()}
    </section>
  );
}
