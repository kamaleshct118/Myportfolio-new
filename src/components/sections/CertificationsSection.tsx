import { useState, useEffect } from 'react';
import { BlurFade } from '@/components/ui/blur-fade';
import { Card } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { ExternalLink, Award, Calendar, Building2, Maximize2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { DEVELOPER_INFO } from '@/data/portfolioData';
import { API_BASE_URL, resolveMediaUrl } from '@/config';

interface Certification {
  id: string;
  title: string;
  issuer: string;
  date: string;
  imageUrl: string;
  credentialUrl: string;
  context: string;
}

export function CertificationsSection() {
  const [certifications, setCertifications] = useState<Certification[]>(DEVELOPER_INFO.certifications || []);
  const [expandedCert, setExpandedCert] = useState<{ isOpen: boolean; url: string; title: string }>({
    isOpen: false,
    url: '',
    title: '',
  });

  useEffect(() => {
    const fetchCertifications = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/cms/certifications`);
        if (res.ok) {
          const data = await res.json();
          // Respect an intentionally empty array saved in DB instead of resurrecting static defaults
          if (data.exists && Array.isArray(data.data?.certifications)) {
            setCertifications(data.data.certifications);
          }
        }
      } catch (err) {
        console.error('Failed to fetch certifications:', err);
      }
    };
    fetchCertifications();
  }, []);

  const sortedCertifications = [...certifications].sort((a, b) => {
    const dateA = Date.parse(`1 ${a.date}`);
    const dateB = Date.parse(`1 ${b.date}`);
    const fallA = isNaN(dateA) ? new Date(a.date).getTime() : dateA;
    const fallB = isNaN(dateB) ? new Date(b.date).getTime() : dateB;
    if (isNaN(fallA) || isNaN(fallB)) return 0;
    return fallA - fallB;
  });

  return (
    <section id="certifications" className="py-24 bg-transparent border-t border-border/50">
      <div className="mx-auto max-w-7xl 2xl:max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <BlurFade delay={0.1}>
          <div className="mb-8 max-w-2xl">
            <h2 className="text-3xl font-bold tracking-tight mb-4 flex items-center gap-3">
              <Award className="size-8 text-primary" />
              Certifications & Training
            </h2>
            <p className="text-muted-foreground text-lg">
              Continuous learning and formal achievements in AI engineering and backend architecture.
            </p>
          </div>
        </BlurFade>

        <div className="space-y-7">
          {sortedCertifications.map((cert, index) => {
            const imgSrc = resolveMediaUrl(cert.imageUrl);
            return (
              <BlurFade key={cert.id} delay={0.15 + index * 0.1} className="group/card relative hover:z-10">
                <Card className="group overflow-hidden rounded-2xl morphism-card morphism-pop">
                  <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] md:gap-0">
                    <div className="relative aspect-video md:aspect-auto md:h-full bg-muted/40 dark:bg-white/[0.02] border-b md:border-b-0 md:border-r border-border/60 dark:border-white/[0.07] overflow-hidden group/media cursor-pointer">
                      {imgSrc ? (
                        <div
                          className="w-full h-full p-4 flex items-center justify-center relative z-10"
                          onClick={() => setExpandedCert({ isOpen: true, url: imgSrc, title: cert.title })}
                        >
                          <img
                            src={imgSrc}
                            alt={cert.title}
                            className="w-full h-full object-contain rounded-md shadow-sm transition-transform duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover/media:scale-105"
                          />
                          <div className="absolute inset-0 bg-background/55 backdrop-blur-[2px] opacity-0 group-hover/media:opacity-100 transition-opacity duration-250 flex flex-col items-center justify-center gap-2">
                            <div className="bg-primary text-primary-foreground p-2.5 rounded-full shadow-md">
                              <Maximize2 size={18} />
                            </div>
                            <span className="font-medium text-xs text-foreground morphism-inset px-2.5 py-1 rounded-full">
                              Click to View
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground opacity-50 p-4">
                          <Award className="size-12 mb-3" />
                          <span className="font-mono text-xs">No Image Provided</span>
                        </div>
                      )}
                    </div>

                    <div className="p-5 md:p-6 flex flex-col justify-center">
                      <div className="mb-3 space-y-2">
                        <h3 className="text-xl font-bold font-heading text-foreground">
                          {cert.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-muted-foreground">
                          <span className="flex items-center gap-1.5 morphism-inset px-2 py-0.5 rounded-md">
                            <Building2 size={13} className="text-foreground/75" /> {cert.issuer}
                          </span>
                          <span className="flex items-center gap-1.5 morphism-inset px-2 py-0.5 rounded-md">
                            <Calendar className="size-3.5 opacity-70" />
                            <span>Pursued: {cert.date}</span>
                          </span>
                        </div>
                      </div>

                      <div className="prose prose-sm dark:prose-invert prose-p:leading-relaxed prose-a:text-primary max-w-none text-muted-foreground">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{cert.context}</ReactMarkdown>
                      </div>

                      {cert.credentialUrl && (
                        <div className="mt-4 pt-4 border-t border-border/50">
                          <a
                            href={cert.credentialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary/80 transition-colors"
                          >
                            View Official Credential <ExternalLink size={14} />
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              </BlurFade>
            );
          })}
          {certifications.length === 0 && (
            <BlurFade delay={0.15}>
              <div className="p-10 text-center border-2 border-dashed border-border rounded-xl text-muted-foreground bg-muted/20">
                <Award className="size-10 mx-auto mb-3 opacity-20" />
                <p className="font-medium">No certifications added yet.</p>
              </div>
            </BlurFade>
          )}
        </div>
      </div>

      <Dialog
        isOpen={expandedCert.isOpen}
        onClose={() => setExpandedCert({ ...expandedCert, isOpen: false })}
        title={expandedCert.title}
        className="max-w-5xl"
      >
        <div className="flex items-center justify-center p-2 mt-4 bg-muted/20 rounded-xl">
          <img
            src={expandedCert.url}
            alt={expandedCert.title}
            className="w-full max-h-[75vh] object-contain rounded-lg drop-shadow-2xl"
          />
        </div>
      </Dialog>
    </section>
  );
}
