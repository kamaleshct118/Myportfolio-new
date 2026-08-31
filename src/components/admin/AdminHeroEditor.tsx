import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Save, LayoutTemplate } from 'lucide-react';

export function AdminHeroEditor() {
  // Use local state to mock CMS functionality for Phase 1
  const [stats, setStats] = useState([
    { id: 'projects', value: '4+', label: 'Engineering Projects', lockedValue: true },
    { id: 'architecture', value: 'RAG & Multi-Agent Systems', label: 'AI Architecture', lockedValue: false },
    { id: 'vector', value: 'FAISS & ChromaDB', label: 'Vector Search', lockedValue: false },
    { id: 'backend', value: 'FastAPI & Node.js', label: 'Backend Engineering', lockedValue: false },
  ]);

  const [summary, setSummary] = useState(
    "My journey into Artificial Intelligence is driven by an endless curiosity to explore how machines can learn, reason, and create. I am deeply passionate about diving into the frontiers of AI, constantly learning and experimenting to build more intelligent systems. Every project is a new chapter in my continuous journey to turn complex concepts into accessible, real-world applications. If your team is building the future, I invite you to help this curious mind start a new journey with you."
  );
  
  const [quote, setQuote] = useState("Love what you do. Live the way you want.");
  const [heading, setHeading] = useState("Crafting AI Architectures &");
  const [rotatingWords, setRotatingWords] = useState("RAG Systems, Autonomous Agents, Voice AI, Agentic Workflows");

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://qweedsdcbb-myportfolio-backend.hf.space";
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchHeroData = async () => {
      try {
        let loadedStats = stats;
        const res = await fetch(`${API_BASE_URL}/api/cms/hero_section`);
        if (res.ok) {
          const data = await res.json();
          if (data.exists && data.data) {
            if (data.data.summary) setSummary(data.data.summary);
            if (data.data.stats) loadedStats = data.data.stats;
            if (data.data.quote) setQuote(data.data.quote);
            if (data.data.heading) setHeading(data.data.heading);
            if (data.data.rotatingWords) {
              setRotatingWords(Array.isArray(data.data.rotatingWords) ? data.data.rotatingWords.join(", ") : data.data.rotatingWords);
            }
          }
        }

        // Dynamically calculate project count from database
        const projRes = await fetch(`${API_BASE_URL}/api/projects`);
        if (projRes.ok) {
          const projData = await projRes.json();
          const count = projData.projects?.length || 0;
          if (count > 0) {
            loadedStats = loadedStats.map((s: any) => {
              if (s.label?.toLowerCase().includes('engineering project') || s.id === 'projects') {
                return { ...s, value: `${count}+` };
              }
              return s;
            });
          }
        }

        setStats(loadedStats);
      } catch (e) {
        console.error("Failed to load hero data:", e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchHeroData();
  }, [API_BASE_URL]);

  const updateStat = (index: number, field: 'value' | 'label', newValue: string) => {
    const newStats = [...stats];
    newStats[index][field] = newValue;
    setStats(newStats);
  };



  const handleSave = async () => {
    setIsSaving(true);
    try {
      const token = sessionStorage.getItem("admin_token");
      const response = await fetch(`${API_BASE_URL}/api/cms/hero_section`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          data: {
            summary,
            stats,
            quote,
            heading,
            rotatingWords: rotatingWords.split(",").map(w => w.trim())
          }
        })
      });
      if (response.ok) {
        alert("Hero Section saved to Supabase successfully!");
      } else {
        alert("Failed to save to database. Check authentication.");
      }
    } catch (e) {
      alert("Error saving to database.");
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
          <p className="text-muted-foreground mt-2">Click any text to edit inline. Changes simulate a live WYSIWYG experience.</p>
        </div>
        <Button onClick={handleSave} disabled={isSaving} className="rounded-xl shadow-md transition-all active:scale-95">
          <Save size={16} className="mr-2" /> {isSaving ? "Saving..." : "Save to Database"}
        </Button>
      </div>

      <Card className="skeuomorphism-card border-border shadow-md">
        <CardHeader className="border-b border-border/30 bg-muted/20">
          <CardTitle className="text-sm uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            Live Preview Interactive Editor
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-12 pb-12 bg-[url('/grid.svg')] bg-center bg-cover flex flex-col items-center">
          
          {/* Quote Editor */}
          <div className="w-full max-w-3xl mx-auto mb-8 relative group">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] font-bold tracking-widest uppercase text-muted-foreground bg-background px-3 py-1 rounded-full border border-border/50 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
              Hero Quote
            </div>
            <input
              type="text"
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              className="w-full bg-background/40 backdrop-blur-sm border border-border/30 outline-none text-center text-xl md:text-2xl font-serif italic text-primary leading-relaxed focus:ring-2 focus:ring-primary/50 rounded-2xl p-4 hover:bg-primary/5 transition-all shadow-inner"
              title="Click to edit quote"
            />
          </div>

          {/* Headline Editor */}
          <div className="w-full max-w-5xl mx-auto mb-8 relative group flex flex-col items-center">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] font-bold tracking-widest uppercase text-muted-foreground bg-background px-3 py-1 rounded-full border border-border/50 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
              Main Headline
            </div>
            <input
              type="text"
              value={heading}
              onChange={(e) => setHeading(e.target.value)}
              className="w-full bg-background/40 backdrop-blur-sm border border-border/30 outline-none text-center text-2xl sm:text-3xl font-bold text-foreground leading-[1.1] focus:ring-2 focus:ring-primary/50 rounded-2xl p-4 hover:bg-primary/5 transition-all shadow-inner mb-2"
              title="Click to edit main heading"
            />
            <input
              type="text"
              value={rotatingWords}
              onChange={(e) => setRotatingWords(e.target.value)}
              className="w-full max-w-3xl bg-background/40 backdrop-blur-sm border border-border/30 outline-none text-center text-lg md:text-xl font-bold text-muted-foreground focus:ring-2 focus:ring-primary/50 rounded-xl p-3 hover:bg-primary/5 transition-all shadow-inner"
              title="Comma separated words to rotate"
              placeholder="E.g. Agentic Workflows, Retrieval Augmented Generation"
            />
            <span className="text-[10px] text-muted-foreground mt-2 uppercase tracking-wider">Comma separated words for the rotating text effect</span>
          </div>

          {/* Executive Summary Editor */}
          <div className="w-full max-w-5xl mx-auto mb-12 relative group">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] font-bold tracking-widest uppercase text-muted-foreground bg-background px-3 py-1 rounded-full border border-border/50 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
              Executive Summary (About Me)
            </div>
            <textarea
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full bg-background/40 backdrop-blur-sm border border-border/30 outline-none resize-none text-center text-lg md:text-xl text-foreground leading-relaxed focus:ring-2 focus:ring-primary/50 rounded-2xl p-6 hover:bg-primary/5 transition-all shadow-inner"
              rows={3}
              title="Click to edit executive summary"
            />
          </div>

          {/* Stats Editor */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 w-full max-w-5xl mx-auto p-6 rounded-2xl bg-background/50 backdrop-blur-sm border border-border/30 shadow-sm">
            {stats.map((stat, i) => (
              <div key={stat.id} className="flex flex-col items-center group p-4 rounded-xl hover:bg-primary/5 transition-colors border border-transparent hover:border-primary/20 relative">
                <input 
                  type="text" 
                  value={stat.value}
                  disabled={stat.lockedValue}
                  onChange={(e) => updateStat(i, 'value', e.target.value)}
                  className={`text-lg md:text-xl lg:text-2xl font-bold font-heading text-center bg-transparent border-none outline-none w-full focus:ring-2 focus:ring-primary/50 rounded transition-all whitespace-nowrap ${stat.lockedValue ? 'opacity-50 cursor-not-allowed' : 'hover:bg-primary/10 cursor-text'}`}
                  title={stat.lockedValue ? "Dynamically calculated from live projects count. Cannot be edited." : "Click to edit value"}
                />
                <input 
                  type="text" 
                  value={stat.label}
                  onChange={(e) => updateStat(i, 'label', e.target.value)}
                  className="text-[9px] md:text-[10px] lg:text-[11px] text-muted-foreground mt-1 uppercase tracking-wider font-semibold text-center bg-transparent border-none outline-none w-full hover:bg-primary/10 focus:ring-2 focus:ring-primary/50 rounded cursor-text transition-all whitespace-nowrap"
                  title="Click to edit label"
                />
                
                {stat.lockedValue && (
                  <div className="absolute -top-2 right-2 text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded-full font-mono font-bold">LOCKED</div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
