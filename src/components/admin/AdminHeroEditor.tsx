import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Save, LayoutTemplate, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { API_BASE_URL } from '@/config';

interface HeroStat {
  id?: string;
  value: string;
  label: string;
  lockedValue?: boolean;
}

const isProjectCountStat = (stat: HeroStat) =>
  stat.id === 'projects' || stat.label?.toLowerCase().includes('engineering project');

export function AdminHeroEditor({ onUnauthorized }: { onUnauthorized?: () => void }) {
  const [stats, setStats] = useState<HeroStat[]>([
    { id: 'projects', value: '0', label: 'Engineering Projects', lockedValue: true },
    { id: 'architecture', value: 'RAG & Multi-Agent Systems', label: 'AI Architecture', lockedValue: false },
    { id: 'vector', value: 'FAISS & ChromaDB', label: 'Vector Search', lockedValue: false },
    { id: 'backend', value: 'FastAPI & Node.js', label: 'Backend Engineering', lockedValue: false },
  ]);

  const [summary, setSummary] = useState(
    'My journey into Artificial Intelligence is driven by an endless curiosity to explore how machines can learn, reason, and create. I am deeply passionate about diving into the frontiers of AI, constantly learning and experimenting to build more intelligent systems. Every project is a new chapter in my continuous journey to turn complex concepts into accessible, real-world applications. If your team is building the future, I invite you to help this curious mind start a new journey with you.'
  );
  const [quote, setQuote] = useState('Love what you do. Live the way you want.');
  const [heading, setHeading] = useState('Crafting AI Architectures &');
  const [rotatingWords, setRotatingWords] = useState(
    'RAG Systems, Autonomous Agents, Voice AI, Agentic Workflows'
  );

  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const readErrorDetail = async (res: Response, fallback: string) => {
    try {
      const body = await res.json();
      if (body?.detail) return String(body.detail);
    } catch {
      // Ignore non-JSON bodies
    }
    return fallback;
  };

  const fetchHeroData = useCallback(async () => {
    setIsLoading(true);
    setLoadFailed(false);
    setNotice(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/cms/hero_section`);
      if (!res.ok) {
        setLoadFailed(true);
        setNotice({
          type: 'err',
          text: await readErrorDetail(res, `Failed to load hero section (HTTP ${res.status}).`),
        });
        return;
      }
      const data = await res.json();
      if (data.exists && data.data) {
        if (data.data.summary) setSummary(data.data.summary);
        if (data.data.quote) setQuote(data.data.quote);
        if (data.data.heading) setHeading(data.data.heading);
        if (data.data.rotatingWords) {
          setRotatingWords(
            Array.isArray(data.data.rotatingWords)
              ? data.data.rotatingWords.filter(Boolean).join(', ')
              : data.data.rotatingWords
          );
        }
        if (Array.isArray(data.data.stats)) {
          const liveCount =
            typeof data.data.project_count === 'number' ? data.data.project_count : null;
          setStats(
            data.data.stats.map((s: HeroStat, idx: number) => {
              const locked = isProjectCountStat(s);
              return {
                ...s,
                id: s.id || (locked ? 'projects' : `stat-${idx}`),
                value: locked && liveCount !== null ? String(liveCount) : String(s.value ?? ''),
                lockedValue: locked,
              };
            })
          );
        }
      }
    } catch (e) {
      console.error('Failed to load hero data:', e);
      setLoadFailed(true);
      setNotice({ type: 'err', text: 'Failed to load hero data from database.' });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHeroData();
  }, [fetchHeroData]);

  const updateStat = (index: number, field: 'value' | 'label', newValue: string) => {
    setStats((prev) =>
      prev.map((s, i) => (i === index ? { ...s, [field]: newValue } : s))
    );
  };

  const handleSave = async () => {
    setIsSaving(true);
    setNotice(null);
    try {
      const token = sessionStorage.getItem('admin_token');
      const response = await fetch(`${API_BASE_URL}/api/cms/hero_section`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          data: {
            summary,
            stats: stats.map(({ id, label, value }) => ({ id, label, value })),
            quote,
            heading,
            rotatingWords: rotatingWords
              .split(',')
              .map((w) => w.trim())
              .filter(Boolean),
          },
        }),
      });
      if (response.status === 401) {
        onUnauthorized?.();
        return;
      }
      if (response.ok) {
        setNotice({ type: 'ok', text: 'Hero section saved to database!' });
      } else {
        setNotice({
          type: 'err',
          text: await readErrorDetail(response, `Failed to save (HTTP ${response.status}).`),
        });
      }
    } catch {
      setNotice({ type: 'err', text: 'Network error while saving to database.' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
            <LayoutTemplate className="size-8 text-primary" />
            Hero Section Editor
          </h2>
          <p className="text-muted-foreground mt-2">
            Edit inline below. Engineering Projects count is always calculated live from the database.
          </p>
        </div>
        <Button onClick={handleSave} disabled={isSaving || isLoading || loadFailed} className="rounded-xl shadow-md transition-all active:scale-95">
          {isSaving ? <Loader2 size={16} className="mr-2 animate-spin" /> : <Save size={16} className="mr-2" />}
          {isSaving ? 'Saving...' : 'Save to Database'}
        </Button>
      </div>

      {notice && (
        <div
          className={`p-3 rounded-xl border text-sm flex items-center justify-between gap-2 ${
            notice.type === 'ok'
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-500'
              : 'border-destructive/40 bg-destructive/10 text-destructive'
          }`}
        >
          <div className="flex items-center gap-2">
            {notice.type === 'ok' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span>{notice.text}</span>
          </div>
          {loadFailed && (
            <Button variant="outline" size="sm" onClick={fetchHeroData}>
              Retry
            </Button>
          )}
        </div>
      )}

      {isLoading ? (
        <div className="p-16 text-center text-muted-foreground flex flex-col items-center gap-3">
          <Loader2 className="animate-spin size-8 text-primary" />
          <span className="text-sm">Loading hero content…</span>
        </div>
      ) : (
      <Card className="skeuomorphism-card border-border shadow-md">
        <CardHeader className="border-b border-border/30 bg-muted/20">
          <CardTitle className="text-sm uppercase tracking-widest text-muted-foreground">
            Live Preview Interactive Editor
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-12 pb-12 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] flex flex-col items-center">
          <div className="w-full max-w-3xl mx-auto mb-8 relative group">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] font-bold tracking-widest uppercase text-muted-foreground bg-background px-3 py-1 rounded-full border border-border/50 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
              Hero Quote
            </div>
            <input
              type="text"
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              className="w-full bg-background/40 backdrop-blur-sm border border-border/30 outline-none text-center text-xl md:text-2xl font-serif italic text-primary leading-relaxed focus:ring-2 focus:ring-primary/50 rounded-2xl p-4 hover:bg-primary/5 transition-all shadow-inner"
            />
          </div>

          <div className="w-full max-w-5xl mx-auto mb-8 relative group flex flex-col items-center">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] font-bold tracking-widest uppercase text-muted-foreground bg-background px-3 py-1 rounded-full border border-border/50 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
              Main Headline
            </div>
            <input
              type="text"
              value={heading}
              onChange={(e) => setHeading(e.target.value)}
              className="w-full bg-background/40 backdrop-blur-sm border border-border/30 outline-none text-center text-2xl sm:text-3xl font-bold text-foreground leading-[1.1] focus:ring-2 focus:ring-primary/50 rounded-2xl p-4 hover:bg-primary/5 transition-all shadow-inner mb-2"
            />
            <input
              type="text"
              value={rotatingWords}
              onChange={(e) => setRotatingWords(e.target.value)}
              className="w-full max-w-3xl bg-background/40 backdrop-blur-sm border border-border/30 outline-none text-center text-lg md:text-xl font-bold text-muted-foreground focus:ring-2 focus:ring-primary/50 rounded-xl p-3 hover:bg-primary/5 transition-all shadow-inner"
              placeholder="E.g. Agentic Workflows, Retrieval Augmented Generation"
            />
            <span className="text-[10px] text-muted-foreground mt-2 uppercase tracking-wider">
              Comma separated words for the rotating text effect
            </span>
          </div>

          <div className="w-full max-w-5xl mx-auto mb-12 relative group">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] font-bold tracking-widest uppercase text-muted-foreground bg-background px-3 py-1 rounded-full border border-border/50 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
              Executive Summary (About Me)
            </div>
            <textarea
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full bg-background/40 backdrop-blur-sm border border-border/30 outline-none resize-none text-center text-lg md:text-xl text-foreground leading-relaxed focus:ring-2 focus:ring-primary/50 rounded-2xl p-6 hover:bg-primary/5 transition-all shadow-inner"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 w-full max-w-5xl mx-auto p-6 rounded-2xl bg-background/50 backdrop-blur-sm border border-border/30 shadow-sm">
            {stats.map((stat, i) => {
              const locked = Boolean(stat.lockedValue || isProjectCountStat(stat));
              return (
                <div
                  key={stat.id || i}
                  className="flex flex-col items-center group p-4 rounded-xl hover:bg-primary/5 transition-colors border border-transparent hover:border-primary/20 relative"
                >
                  <input
                    type="text"
                    value={stat.value}
                    disabled={locked}
                    onChange={(e) => updateStat(i, 'value', e.target.value)}
                    className={`text-lg md:text-xl lg:text-2xl font-bold font-heading text-center bg-transparent border-none outline-none w-full focus:ring-2 focus:ring-primary/50 rounded transition-all whitespace-nowrap ${
                      locked ? 'opacity-60 cursor-not-allowed' : 'hover:bg-primary/10 cursor-text'
                    }`}
                    title={
                      locked
                        ? 'Live uploaded project count calculated from database. Cannot be edited.'
                        : 'Click to edit value'
                    }
                  />
                  <input
                    type="text"
                    value={stat.label}
                    onChange={(e) => updateStat(i, 'label', e.target.value)}
                    className="text-[9px] md:text-[10px] lg:text-[11px] text-muted-foreground mt-1 uppercase tracking-wider font-semibold text-center bg-transparent border-none outline-none w-full hover:bg-primary/10 focus:ring-2 focus:ring-primary/50 rounded cursor-text transition-all whitespace-nowrap"
                  />
                  {locked && (
                    <div className="absolute -top-2 right-2 text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded-full font-mono font-bold">
                      LIVE
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
      )}
    </div>
  );
}
