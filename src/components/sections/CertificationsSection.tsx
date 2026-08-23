import { useState, useEffect } from 'react';
import { BlurFade } from '@/components/ui/blur-fade';
import { Card } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { ExternalLink, Award, Calendar, Building2, Maximize2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface Certification {
  id: string;
  title: string;
  issuer: string;
  date: string;
  imageUrl: string;
  credentialUrl: string;
  context: string;
}

import { DEVELOPER_INFO } from '@/data/portfolioData';

export function CertificationsSection() {
  const [certifications, setCertifications] = useState<Certification[]>(DEVELOPER_INFO.certifications || []);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [expandedCert, setExpandedCert] = useState<{ isOpen: boolean; url: string; title: string }>({ isOpen: false, url: "", title: "" });
  const [isLoading, setIsLoading] = useState(true);
  
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://qweedsdcbb-myportfolio-backend.hf.space";

  useEffect(() => {
    const fetchCertifications = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/cms/certifications`);
        if (res.ok) {
          const data = await res.json();
          if (data.exists && data.data && data.data.certifications && data.data.certifications.length > 0) {
            setCertifications(data.data.certifications);
          }
        }
      } catch (err) {
        console.error("Failed to fetch certifications:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCertifications();
  }, [API_BASE_URL]);

  if (isLoading) {
    return null; // Don't show the section if it's still loading
  }

  // Sort certifications by date in ascending order (oldest to newest)
  const sortedCertifications = [...certifications].sort((a, b) => {
    const dateA = new Date(a.date).getTime();
    const dateB = new Date(b.date).getTime();
    // If the dates are invalid (NaN), treat them as equal to avoid crashing
    if (isNaN(dateA) || isNaN(dateB)) return 0;
    return dateA - dateB;
  });

  return (
    <section id="certifications" className="py-24 bg-background border-t border-border/50">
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

        <div className="space-y-12">
          {sortedCertifications.map((cert, index) => (
            <BlurFade key={cert.id} delay={0.15 + index * 0.1}>
              <Card className="group overflow-hidden rounded-3xl border border-white/60 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur-3xl shadow-[0_8px_30px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,1)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] transition-all duration-500 hover:-translate-y-1 hover:border-primary/50 hover:bg-white/90 dark:hover:bg-white/10 hover:shadow-[0_20px_60px_-15px_rgba(var(--primary),0.3)] dark:hover:shadow-[0_0_40px_-10px_rgba(var(--primary),0.4)]">
                <div className="grid grid-cols-1 md:grid-cols-[300px_1fr] md:gap-0">
                  
                  {/* Left Side: Media */}
                  <div className="relative aspect-video md:aspect-auto md:h-full bg-muted/20 border-b md:border-b-0 md:border-r border-border/50 overflow-hidden group/media cursor-pointer">
                    {/* Fluid Glassmorphism Overlay */}
                    <div className="absolute inset-0 z-20 bg-gradient-to-tr from-white/5 via-white/0 to-white/10 opacity-0 group-hover/media:opacity-100 transition-opacity duration-700 pointer-events-none mix-blend-overlay"></div>
                    
                    {cert.imageUrl ? (
                      <>
                        <div 
                          className="w-full h-full p-6 flex items-center justify-center relative z-10"
                          onClick={() => setExpandedCert({ isOpen: true, url: cert.imageUrl!, title: cert.title })}
                        >
                          <img 
                            src={cert.imageUrl} 
                            alt={cert.title} 
                            className="w-full h-full object-contain rounded-md shadow-sm transform transition-all duration-[1200ms] ease-[cubic-bezier(0.25,1,0.5,1)] group-hover/media:scale-110"
                          />
                          {/* Hover Overlay for expanding */}
                          <div className="absolute inset-0 bg-background/40 backdrop-blur-[2px] opacity-0 group-hover/media:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-3">
                             <div className="bg-primary text-primary-foreground p-3 rounded-full shadow-xl transform translate-y-4 group-hover/media:translate-y-0 transition-all duration-300">
                               <Maximize2 size={24} />
                             </div>
                             <span className="font-medium text-sm text-foreground bg-background/80 px-3 py-1 rounded-full transform translate-y-4 group-hover/media:translate-y-0 transition-all duration-300 delay-75">Click to View</span>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground opacity-50 p-6">
                        <Award className="size-16 mb-4" />
                        <span className="font-mono text-sm">No Image Provided</span>
                      </div>
                    )}
                  </div>

                  {/* Right Side: Context */}
                  <div className="p-6 md:p-8 flex flex-col justify-center">
                    <div className="mb-4 space-y-2">
                      <h3 className="text-2xl font-bold font-heading text-foreground group-hover:text-primary transition-colors">
                        {cert.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-muted-foreground">
                        <span className="flex items-center gap-1.5 bg-muted px-2.5 py-1 rounded-md">
                          <Building2 size={14} className="text-primary" /> {cert.issuer}
                        </span>
                        <span className="flex items-center gap-1.5 bg-muted px-2.5 py-1 rounded-md">
                          <Calendar className="size-4 opacity-70" />
                          <span>Pursued: {cert.date}</span>
                        </span>
                      </div>
                    </div>
                    
                    <div className="prose prose-sm dark:prose-invert prose-p:leading-relaxed prose-a:text-primary max-w-none text-muted-foreground">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {cert.context}
                      </ReactMarkdown>
                    </div>

                    {cert.credentialUrl && (
                      <div className="mt-6 pt-6 border-t border-border/50">
                        <a 
                          href={cert.credentialUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:text-primary/80 transition-colors"
                        >
                          View Official Credential <ExternalLink size={14} />
                        </a>
                      </div>
                    )}
                  </div>
                  
                </div>
              </Card>
            </BlurFade>
          ))}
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
            className="w-full max-h-[70vh] object-contain rounded-lg drop-shadow-2xl"
          />
        </div>
      </Dialog>
    </section>
  );
}
