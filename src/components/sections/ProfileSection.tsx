import { useState, useEffect } from 'react';
import { DEVELOPER_INFO } from '@/data/portfolioData';
import { API_BASE_URL, resolveMediaUrl } from '@/config';
import { BlurFade } from '@/components/ui/blur-fade';
import { Button } from '@/components/ui/button';
import { Download, CheckCircle2, ShieldCheck } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import confetti from 'canvas-confetti';

export function ProfileSection() {
  const [downloaded, setDownloaded] = useState(false);
  const [summary, setSummary] = useState(DEVELOPER_INFO.summary);
  const [interests, setInterests] = useState<{ title: string; description: string }[]>([]);
  const [downloadUrl, setDownloadUrl] = useState<string>('');
  const [resumeAvailable, setResumeAvailable] = useState(false);

  const currentFallbackDate = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const [updatedAt, setUpdatedAt] = useState(currentFallbackDate);

  useEffect(() => {
    const fetchResumeData = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/resume`);
        if (res.ok) {
          const data = await res.json();
          if (data.exists) {
            setResumeAvailable(true);
            if (data.summary) setSummary(data.summary);
            if (Array.isArray(data.interests)) setInterests(data.interests);
            if (data.download_url) setDownloadUrl(resolveMediaUrl(data.download_url));
            if (data.updated_at) {
              const date = new Date(data.updated_at);
              if (!isNaN(date.getTime())) {
                setUpdatedAt(date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }));
              }
            }
          }
        }
      } catch (e) {
        console.error('Failed to fetch resume data:', e);
      }
    };
    fetchResumeData();
  }, []);

  const handleDownloadCV = () => {
    if (!downloadUrl) return;
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#000000', '#ffffff', '#888888'],
    });
    setDownloaded(true);

    const link = document.createElement('a');
    link.href = downloadUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.download = 'Kamalesh_Resume.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => setDownloaded(false), 4000);
  };

  return (
    <section id="profile" className="py-24 bg-black/[0.022] dark:bg-white/[0.012] border-t border-border/60 dark:border-white/[0.06]">
      <div className="mx-auto max-w-7xl 2xl:max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <BlurFade delay={0.1}>
          <div className="mb-12 max-w-2xl">
            <h2 className="text-3xl font-bold tracking-tight mb-4">Credentials & Profile</h2>
            <p className="text-muted-foreground text-lg">
              Factual developer overview verified through indexed document embedding pipelines.
            </p>
          </div>
        </BlurFade>

        <div className="grid lg:grid-cols-3 gap-6 items-stretch">
          <BlurFade delay={0.2} className="lg:col-span-2 group/card relative hover:z-10 h-full">
            <Card className="h-full flex flex-col rounded-3xl morphism-card morphism-pop">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl">Executive Summary</CardTitle>
                  <div className="flex items-center gap-2 morphism-inset px-2.5 py-1 rounded-md text-xs font-medium text-foreground">
                    <ShieldCheck className="size-3.5" />
                    Verified
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col justify-between gap-6">
                <div className="morphism-inset p-5 rounded-xl flex-1 flex items-center">
                  <p className="text-muted-foreground text-sm leading-relaxed">{summary}</p>
                </div>

                {interests.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="text-sm font-semibold text-foreground">Professional Interests</h4>
                    <div className="grid sm:grid-cols-2 gap-4">
                      {interests.map((interest, idx) => (
                        <div key={idx} className="flex gap-3">
                          <CheckCircle2 className="size-5 text-foreground shrink-0" />
                          <div>
                            <h5 className="text-sm font-medium">{interest.title}</h5>
                            <p className="text-xs text-muted-foreground mt-1">{interest.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </BlurFade>

          <BlurFade delay={0.3} className="h-full">
            <div className="flex flex-col gap-6 h-full">
              <div className="group/card relative hover:z-10">
                <Card className="rounded-3xl morphism-card morphism-pop">
                  <CardHeader>
                    <CardTitle className="text-lg">Resume Document</CardTitle>
                    <CardDescription>
                      Download the complete resume for detailed experience and education.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button onClick={handleDownloadCV} disabled={!resumeAvailable || !downloadUrl} className="w-full">
                      <Download className="size-4 mr-2" />
                      {!resumeAvailable ? 'Resume Unavailable' : downloaded ? 'Download Initiated' : 'Download CV'}
                    </Button>
                  </CardContent>
                </Card>
              </div>

              <div className="group/card relative hover:z-10 flex-1 flex flex-col">
                <Card className="rounded-3xl morphism-card morphism-pop h-full flex flex-col justify-between">
                <CardHeader>
                  <CardTitle className="text-sm">Document Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center text-sm py-2 border-b border-border">
                    <span className="text-muted-foreground">Last Updated</span>
                    <span className="font-mono">{updatedAt}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm py-2 border-b border-border">
                    <span className="text-muted-foreground">Format</span>
                    <span className="font-mono text-muted-foreground">PDF (ATS Optimized)</span>
                  </div>
                  <div className="flex justify-between items-center text-sm py-2">
                    <span className="text-muted-foreground">Availability</span>
                    <span className="font-mono text-primary flex items-center gap-1">
                      <CheckCircle2 className="size-3" /> Ready for hire
                    </span>
                  </div>
                </CardContent>
              </Card>
              </div>
            </div>
          </BlurFade>
        </div>
      </div>
    </section>
  );
}
