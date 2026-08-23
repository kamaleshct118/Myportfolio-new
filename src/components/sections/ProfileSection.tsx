import { useState, useEffect } from 'react';
import { DEVELOPER_INFO } from '@/data/portfolioData';
import { BlurFade } from '@/components/ui/blur-fade';
import { Button } from '@/components/ui/button';
import { Download, FileText, CheckCircle2, ShieldCheck } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import confetti from 'canvas-confetti';

export function ProfileSection() {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://qweedsdcbb-myportfolio-backend.hf.space";
  const [downloaded, setDownloaded] = useState(false);
  const [summary, setSummary] = useState(DEVELOPER_INFO.summary);
  const [interests, setInterests] = useState<{ title: string, description: string }[]>([]);
  const [downloadUrl, setDownloadUrl] = useState('/kamalesh_resume.pdf');

  // Calculate current month and year as a fallback before the API loads
  const currentFallbackDate = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const [updatedAt, setUpdatedAt] = useState(currentFallbackDate);

  useEffect(() => {
    const fetchResumeData = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/resume`);
        if (res.ok) {
          const data = await res.json();
          if (data.exists) {
            if (data.summary) setSummary(data.summary);
            if (data.interests && Array.isArray(data.interests)) setInterests(data.interests);
            if (data.download_url) setDownloadUrl(data.download_url);
            if (data.updated_at) {
              const date = new Date(data.updated_at);
              setUpdatedAt(date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }));
            }
          }
        }
      } catch (e) {
        console.error("Failed to fetch resume data:", e);
      }
    };
    fetchResumeData();
  }, [API_BASE_URL]);

  const handleDownloadCV = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#000000', '#ffffff', '#888888']
    });
    setDownloaded(true);

    // Trigger the actual file download
    const link = document.createElement('a');
    link.href = downloadUrl.startsWith('http') ? downloadUrl : `${API_BASE_URL}${downloadUrl}`;
    link.download = 'Kamalesh_Resume.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => setDownloaded(false), 4000);
  };

  return (
    <section id="profile" className="py-24 bg-muted/30 border-t border-border">
      <div className="mx-auto max-w-7xl 2xl:max-w-[1400px] px-4 sm:px-6 lg:px-8">

        <BlurFade delay={0.1}>
          <div className="mb-12 max-w-2xl">
            <h2 className="text-3xl font-bold tracking-tight mb-4">Credentials & Profile</h2>
            <p className="text-muted-foreground text-lg">
              Factual developer overview verified through indexed document embedding pipelines.
            </p>
          </div>
        </BlurFade>

        <div className="grid lg:grid-cols-3 gap-6 items-start">
          <BlurFade delay={0.2} className="lg:col-span-2">
            <Card className="h-full bg-background transition-all duration-500 hover:scale-[0.98] hover:border-primary/50">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl">Executive Summary</CardTitle>
                  <div className="flex items-center gap-2 bg-muted px-2.5 py-1 rounded text-xs font-medium text-foreground">
                    <ShieldCheck className="size-3.5" />
                    Verified
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="bg-muted/50 p-5 rounded-lg border border-border">
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {summary}
                  </p>
                </div>

                {interests && interests.length > 0 && (
                  <div className="space-y-4 pt-2">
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

          <BlurFade delay={0.3}>
            <div className="space-y-6">
              <Card className="bg-background transition-all duration-500 hover:scale-[0.98] hover:border-primary/50">
                <CardHeader>
                  <CardTitle className="text-lg">Resume Document</CardTitle>
                  <CardDescription>
                    Download the complete resume for detailed experience and education.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button onClick={handleDownloadCV} className="w-full">
                    <Download className="size-4 mr-2" />
                    {downloaded ? 'Download Initiated' : 'Download CV'}
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-background transition-all duration-500 hover:scale-[0.98] hover:border-primary/50">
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
          </BlurFade>
        </div>

      </div>
    </section>
  );
}
