import { useState } from 'react';
import { DEVELOPER_INFO } from '@/data/portfolioData';
import { BlurFade } from '@/components/ui/blur-fade';
import { Button } from '@/components/ui/button';
import { Github } from '@/components/ui/github-icon';
import { Mail, MapPin, Send, CheckCircle2, Linkedin } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export function ContactSection() {
  const [formState, setFormState] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name || !formState.email || !formState.message) return;

    setLoading(true);
    const subject = encodeURIComponent(`Portfolio Inquiry from ${formState.name}`);
    const body = encodeURIComponent(
      `Name: ${formState.name}\nEmail: ${formState.email}\n\n${formState.message}`
    );
    window.location.href = `mailto:${DEVELOPER_INFO.email}?subject=${subject}&body=${body}`;
    setLoading(false);
    setSubmitted(true);
    setFormState({ name: '', email: '', message: '' });
    setTimeout(() => setSubmitted(false), 6000);
  };

  return (
    <section id="contact" className="py-24 bg-transparent border-t border-border">
      <div className="mx-auto max-w-7xl 2xl:max-w-[1400px] px-4 sm:px-6 lg:px-8">

        <BlurFade delay={0.1}>
          <div className="mb-12 max-w-2xl">
            <h2 className="text-3xl font-bold tracking-tight mb-4">Get In Touch</h2>
            <p className="text-muted-foreground text-lg">
              Have an AI project, RAG pipeline, or engineering opportunity? Let's connect.
            </p>
          </div>
        </BlurFade>

        <div className="grid lg:grid-cols-2 gap-6 items-start">

          <BlurFade delay={0.2} className="group/card relative hover:z-10">
            <Card className="rounded-3xl morphism-card morphism-pop">
              <CardHeader>
                <CardTitle>Direct Communication</CardTitle>
                <CardDescription>
                  Open for full-time engineering roles and technical collaborations.
                </CardDescription>
              </CardHeader>
              <CardContent className="relative z-10 space-y-4">
                <a
                  href={`mailto:${DEVELOPER_INFO.email}`}
                  className="group/row flex items-center gap-4 p-4 rounded-xl morphism-row"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg morphism-icon-well shrink-0">
                    <Mail className="size-4" />
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground font-mono uppercase">Email Address</div>
                    <div className="font-medium text-foreground">
                      {DEVELOPER_INFO.email}
                    </div>
                  </div>
                </a>

                <a
                  href={DEVELOPER_INFO.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/row flex items-center gap-4 p-4 rounded-xl morphism-row"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg morphism-icon-well shrink-0">
                    <Github className="size-4" />
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground font-mono uppercase">GitHub Profile</div>
                    <div className="font-medium text-foreground">
                      github.com/kamaleshct118
                    </div>
                  </div>
                </a>

                <a
                  href={DEVELOPER_INFO.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/row flex items-center gap-4 p-4 rounded-xl morphism-row"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg morphism-icon-well shrink-0">
                    <Linkedin className="size-4" />
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground font-mono uppercase">LinkedIn Profile</div>
                    <div className="font-medium text-foreground">
                      Connect on LinkedIn
                    </div>
                  </div>
                </a>

                <div className="flex items-center gap-4 p-4 rounded-xl morphism-inset">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg morphism-icon-well shrink-0">
                    <MapPin className="size-4" />
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground font-mono uppercase">Location</div>
                    <div className="font-medium text-foreground">
                      {DEVELOPER_INFO.location}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </BlurFade>

          <BlurFade delay={0.3} className="group/card relative hover:z-10">
            <Card className="rounded-3xl morphism-card morphism-pop">
              <CardHeader>
                <CardTitle>Send a Message</CardTitle>
                <CardDescription>
                  Fill out the form below to reach me directly.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  {submitted && (
                    <div className="rounded-lg border border-border bg-muted p-4 flex items-center gap-3 text-sm text-foreground">
                      <CheckCircle2 className="size-4" />
                      <span>Opening your email client to send this message to Kamalesh.</span>
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                      Name
                    </label>
                    <input
                      type="text"
                      required
                      value={formState.name}
                      onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                      className="flex h-10 w-full rounded-xl morphism-inset px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/25 dark:focus-visible:ring-white/25 disabled:cursor-not-allowed disabled:opacity-50"
                      placeholder="e.g. Sarah Jenkins"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                      Email
                    </label>
                    <input
                      type="email"
                      required
                      value={formState.email}
                      onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                      className="flex h-10 w-full rounded-xl morphism-inset px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/25 dark:focus-visible:ring-white/25 disabled:cursor-not-allowed disabled:opacity-50"
                      placeholder="sarah@company.com"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                      Message
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={formState.message}
                      onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                      className="flex min-h-[104px] w-full rounded-xl morphism-inset px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/25 dark:focus-visible:ring-white/25 disabled:cursor-not-allowed disabled:opacity-50"
                      placeholder="Describe your inquiry..."
                    />
                  </div>

                  <Button type="submit" disabled={loading} className="w-full">
                    <Send className="size-4 mr-2" />
                    Send Message
                  </Button>
                </form>
              </CardContent>
            </Card>
          </BlurFade>

        </div>
      </div>
    </section>
  );
}
