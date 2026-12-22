import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Save, Plus, Edit3, X, Layout, Trash2, LayoutGrid, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { SKILL_CATEGORIES } from '@/data/portfolioData';
import { API_BASE_URL } from '@/config';
import { ICON_MAP } from '@/lib/icons';

function withStableIds(items: any[], prefix: string) {
  return items.map((item, idx) => ({
    ...item,
    id: item.id || `${prefix}-${(item.title || item.name || idx).toString().toLowerCase().replace(/\s+/g, '-')}-${idx}`,
  }));
}

export function AdminArchitectureEditor({ onUnauthorized }: { onUnauthorized?: () => void }) {
  const [highlights, setHighlights] = useState<any[]>([
    { id: '2', name: 'Programming', icon: 'Code', description: 'Python, Java, and C for robust algorithm design and backend logic.', cta: 'Core Languages', span: 'md:col-span-1' },
    { id: '3', name: 'Backend & Web', icon: 'Server', description: 'FastAPI and Node.js for high-throughput, scalable web architectures.', cta: 'API Development', span: 'md:col-span-1' },
    { id: '4', name: 'Databases', icon: 'Database', description: 'FAISS, ChromaDB, SQLite, and PostgreSQL for relational and semantic data.', cta: 'Data Integrity', span: 'md:col-span-1' },
  ]);

  const [competencies, setCompetencies] = useState<any[]>(
    withStableIds(
      SKILL_CATEGORIES.filter((cat) => ['AI & Frameworks', 'Tools & Infrastructure'].includes(cat.title)),
      'comp'
    )
  );

  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [editingHighlight, setEditingHighlight] = useState<any | null>(null);
  const [editingCompetency, setEditingCompetency] = useState<any | null>(null);

  const readErrorDetail = async (res: Response, fallback: string) => {
    try {
      const body = await res.json();
      if (body?.detail) return String(body.detail);
    } catch {
      // Ignore non-JSON bodies
    }
    return fallback;
  };

  const fetchArchitectureData = useCallback(async () => {
    setIsLoading(true);
    setLoadFailed(false);
    setNotice(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/cms/architecture`);
      if (!res.ok) {
        setLoadFailed(true);
        setNotice({
          type: 'err',
          text: await readErrorDetail(res, `Failed to load architecture data (HTTP ${res.status}).`),
        });
        return;
      }
      const data = await res.json();
      if (data.exists && data.data) {
        if (Array.isArray(data.data.highlights)) {
          setHighlights(withStableIds(data.data.highlights, 'hl'));
        }
        if (Array.isArray(data.data.competencies)) {
          setCompetencies(withStableIds(data.data.competencies, 'comp'));
        }
      }
      setHasUnsavedChanges(false);
    } catch (e) {
      console.error('Failed to load architecture data:', e);
      setLoadFailed(true);
      setNotice({ type: 'err', text: 'Failed to load architecture data from database.' });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchArchitectureData();
  }, [fetchArchitectureData]);

  const handleSave = async () => {
    setIsSaving(true);
    setNotice(null);
    try {
      const token = sessionStorage.getItem('admin_token');
      const response = await fetch(`${API_BASE_URL}/api/cms/architecture`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ data: { highlights, competencies } }),
      });
      if (response.status === 401) {
        onUnauthorized?.();
        return;
      }
      if (response.ok) {
        setHasUnsavedChanges(false);
        setNotice({ type: 'ok', text: 'Architecture data saved to database!' });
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

  const saveHighlight = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingHighlight.isNew) {
      const { isNew, ...rest } = editingHighlight;
      setHighlights((prev) => [...prev, { ...rest, id: `hl-${Date.now()}` }]);
    } else {
      setHighlights((prev) => prev.map((h) => (h.id === editingHighlight.id ? editingHighlight : h)));
    }
    setHasUnsavedChanges(true);
    setNotice(null);
    setEditingHighlight(null);
  };

  const saveCompetency = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCompetency.isNew) {
      const { isNew, ...rest } = editingCompetency;
      setCompetencies((prev) => [...prev, { ...rest, id: `comp-${Date.now()}` }]);
    } else {
      setCompetencies((prev) => prev.map((c) => (c.id === editingCompetency.id ? editingCompetency : c)));
    }
    setHasUnsavedChanges(true);
    setNotice(null);
    setEditingCompetency(null);
  };

  const deleteHighlight = (id: string) => {
    setHighlights((prev) => prev.filter((h) => h.id !== id));
    setHasUnsavedChanges(true);
    setNotice(null);
    setEditingHighlight(null);
  };

  const deleteCompetency = (id: string) => {
    setCompetencies((prev) => prev.filter((c) => c.id !== id));
    setHasUnsavedChanges(true);
    setNotice(null);
    setEditingCompetency(null);
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-500 pb-10">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
            <LayoutGrid className="size-8 text-primary" />
            Architecture CMS
          </h2>
          <p className="text-muted-foreground mt-2">Click any component card to visually edit its content and arrays.</p>
        </div>
        <Button
          onClick={handleSave}
          disabled={isSaving || isLoading || loadFailed}
          className={`rounded-xl shadow-md transition-all active:scale-95 ${hasUnsavedChanges ? 'ring-2 ring-amber-500/60' : ''}`}
        >
          {isSaving ? <Loader2 size={16} className="mr-2 animate-spin" /> : <Save size={16} className="mr-2" />}
          {isSaving ? 'Saving...' : hasUnsavedChanges ? 'Save Unsaved Changes' : 'Save to Database'}
        </Button>
      </div>

      {hasUnsavedChanges && !notice && (
        <div className="p-3 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400 text-sm flex items-center gap-2">
          <AlertCircle size={16} className="shrink-0" />
          <span>You have unsaved local changes — click <strong>Save Unsaved Changes</strong> to publish them to the database.</span>
        </div>
      )}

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
            <Button variant="outline" size="sm" onClick={fetchArchitectureData}>
              Retry
            </Button>
          )}
        </div>
      )}

      {isLoading ? (
        <div className="p-16 text-center text-muted-foreground flex flex-col items-center gap-3">
          <Loader2 className="animate-spin size-8 text-primary" />
          <span className="text-sm">Loading architecture content…</span>
        </div>
      ) : (
      <>
      <div className="space-y-4">
        <h3 className="font-heading font-bold text-xl uppercase tracking-wider text-muted-foreground border-b border-border/50 pb-2">
          Core Highlights (Bento Grid)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {highlights.map((item) => {
            const Icon = ICON_MAP[item.icon] || Layout;
            return (
              <div
                key={item.id}
                onClick={() => setEditingHighlight(item)}
                className={`p-6 rounded-2xl skeuomorphism-card hover:border-primary/50 transition-all cursor-pointer group relative overflow-hidden flex flex-col ${
                  item.span === 'md:col-span-2' ? 'md:col-span-2' : 'md:col-span-1'
                }`}
              >
                <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 z-10 backdrop-blur-[1px]">
                  <Button variant="secondary" className="rounded-full shadow-lg pointer-events-none">
                    <Edit3 size={16} className="mr-2" /> Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="icon"
                    className="rounded-full shadow-lg"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteHighlight(item.id);
                    }}
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
                <Icon className="size-6 text-muted-foreground mb-4" />
                <h4 className="font-bold text-lg">{item.name}</h4>
                <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{item.description}</p>
                <div className="mt-auto pt-4 text-xs font-mono text-primary flex items-center gap-1">
                  {item.cta} &rarr;
                </div>
              </div>
            );
          })}

          <div
            onClick={() =>
              setEditingHighlight({ name: '', description: '', icon: 'Database', cta: '', span: 'md:col-span-1', isNew: true })
            }
            className="p-6 rounded-2xl border-2 border-dashed border-border/50 hover:border-primary/50 bg-background/20 hover:bg-primary/5 transition-all cursor-pointer flex flex-col items-center justify-center min-h-[160px] text-muted-foreground hover:text-primary"
          >
            <Plus className="size-8 mb-2" />
            <span className="font-medium">Add Bento Card</span>
          </div>
        </div>
      </div>

      <div className="space-y-4 pt-8">
        <h3 className="font-heading font-bold text-xl uppercase tracking-wider text-muted-foreground border-b border-border/50 pb-2">
          Detailed Competencies (Lists)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {competencies.map((cat) => (
            <Card
              key={cat.id}
              onClick={() => setEditingCompetency(cat)}
              className="skeuomorphism-card cursor-pointer hover:border-primary/50 hover:shadow-lg transition-all group relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 z-10 backdrop-blur-[1px]">
                <Button variant="secondary" className="rounded-full shadow-lg pointer-events-none">
                  <Edit3 size={16} className="mr-2" /> Edit
                </Button>
                <Button
                  variant="destructive"
                  size="icon"
                  className="rounded-full shadow-lg"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteCompetency(cat.id);
                  }}
                >
                  <Trash2 size={16} />
                </Button>
              </div>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-heading">{cat.title}</CardTitle>
                  <span className="text-xs font-mono bg-primary/10 text-primary px-2 py-1 rounded">
                    {cat.skills.length} Items
                  </span>
                </div>
                {cat.description && <p className="text-sm text-muted-foreground">{cat.description}</p>}
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {cat.skills.slice(0, 3).map((skill: any, sIdx: number) => (
                    <div key={`${skill.name}-${sIdx}`} className="flex justify-between items-center bg-muted/20 p-2 rounded border border-border/30">
                      <span className="text-sm">{skill.name}</span>
                      <span className="text-xs font-mono text-muted-foreground">{skill.tag}</span>
                    </div>
                  ))}
                  {cat.skills.length > 3 && (
                    <div className="text-center text-xs text-muted-foreground pt-2 italic">
                      + {cat.skills.length - 3} more items...
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}

          <Card
            onClick={() => setEditingCompetency({ title: '', description: '', skills: [], isNew: true })}
            className="border-2 border-dashed border-border/50 hover:border-primary/50 bg-transparent hover:bg-primary/5 transition-all cursor-pointer flex flex-col items-center justify-center min-h-[250px] text-muted-foreground hover:text-primary"
          >
            <Plus className="size-10 mb-3 opacity-50" />
            <span className="font-medium text-lg">Add List Component</span>
          </Card>
        </div>
      </div>
      </>
      )}

      {editingHighlight && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md p-4 overflow-y-auto">
          <Card className="w-full max-w-4xl skeuomorphism-card shadow-2xl relative my-auto animate-in fade-in zoom-in-95 duration-200">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border/50 pb-4">
              <CardTitle className="text-xl font-bold">{editingHighlight.isNew ? 'New Bento Card' : 'Edit Bento Card'}</CardTitle>
              <Button variant="ghost" size="icon" onClick={() => setEditingHighlight(null)} className="rounded-full">
                <X size={20} />
              </Button>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={saveHighlight} className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-foreground">Title</label>
                    <input type="text" required value={editingHighlight.name} onChange={(e) => setEditingHighlight({ ...editingHighlight, name: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-background border border-border/50 shadow-inner text-foreground outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-foreground">Icon Name (Lucide)</label>
                    <input type="text" required value={editingHighlight.icon} onChange={(e) => setEditingHighlight({ ...editingHighlight, icon: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-background border border-border/50 shadow-inner text-foreground outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-foreground">Description</label>
                  <textarea required value={editingHighlight.description} onChange={(e) => setEditingHighlight({ ...editingHighlight, description: e.target.value })} className="w-full h-32 px-4 py-3 rounded-xl bg-background border border-border/50 shadow-inner text-foreground outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all leading-relaxed resize-y" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-foreground">Link/CTA Text</label>
                    <input type="text" required value={editingHighlight.cta} onChange={(e) => setEditingHighlight({ ...editingHighlight, cta: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-background border border-border/50 shadow-inner text-foreground outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-foreground">Grid Span Size</label>
                    <select value={editingHighlight.span} onChange={(e) => setEditingHighlight({ ...editingHighlight, span: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-background border border-border/50 shadow-inner text-foreground outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all appearance-none">
                      <option value="md:col-span-1">Small (1 Column)</option>
                      <option value="md:col-span-2">Wide (2 Columns)</option>
                    </select>
                  </div>
                </div>

                <div className="pt-4 flex gap-3">
                  <Button type="submit" className="flex-1 py-6 rounded-xl font-bold">Save Component</Button>
                  {!editingHighlight.isNew && (
                    <Button type="button" variant="destructive" onClick={() => deleteHighlight(editingHighlight.id)} className="px-6 py-6 rounded-xl">
                      <Trash2 size={18} />
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {editingCompetency && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md p-4 overflow-y-auto">
          <Card className="w-full max-w-4xl skeuomorphism-card shadow-2xl relative my-auto animate-in fade-in zoom-in-95 duration-200">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border/50 pb-4">
              <CardTitle className="text-xl font-bold">{editingCompetency.isNew ? 'New Competency List' : 'Edit Competency List'}</CardTitle>
              <Button variant="ghost" size="icon" onClick={() => setEditingCompetency(null)} className="rounded-full">
                <X size={20} />
              </Button>
            </CardHeader>
            <CardContent className="pt-6 max-h-[70vh] overflow-y-auto">
              <form onSubmit={saveCompetency} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-foreground">Category Title</label>
                  <input type="text" required value={editingCompetency.title} onChange={(e) => setEditingCompetency({ ...editingCompetency, title: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-background border border-border/50 shadow-inner text-foreground outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all" />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-foreground">Description</label>
                  <textarea value={editingCompetency.description} onChange={(e) => setEditingCompetency({ ...editingCompetency, description: e.target.value })} className="w-full h-24 px-4 py-3 rounded-xl bg-background border border-border/50 shadow-inner text-foreground outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all" />
                </div>

                <div className="pt-4 border-t border-border/50 space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-bold text-foreground">Stack Items ({editingCompetency.skills.length})</label>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setEditingCompetency({
                          ...editingCompetency,
                          skills: [...editingCompetency.skills, { name: 'New Skill', icon: 'Code', tag: 'Tag', level: 85 }],
                        })
                      }
                    >
                      <Plus size={14} className="mr-1" /> Add Item
                    </Button>
                  </div>

                  <div className="space-y-3">
                    {editingCompetency.skills.map((skill: any, index: number) => (
                      <div key={index} className="flex flex-wrap sm:flex-nowrap items-center gap-3 bg-muted/20 p-3 rounded-xl border border-border/30">
                        <input
                          type="text"
                          value={skill.name}
                          onChange={(e) => {
                            const newSkills = [...editingCompetency.skills];
                            newSkills[index] = { ...newSkills[index], name: e.target.value };
                            setEditingCompetency({ ...editingCompetency, skills: newSkills });
                          }}
                          className="flex-1 px-3 py-2 rounded-lg bg-background border border-border/50 text-sm outline-none focus:border-primary"
                          placeholder="Name"
                        />

                        <input
                          type="text"
                          value={skill.tag}
                          onChange={(e) => {
                            const newSkills = [...editingCompetency.skills];
                            newSkills[index] = { ...newSkills[index], tag: e.target.value };
                            setEditingCompetency({ ...editingCompetency, skills: newSkills });
                          }}
                          className="w-32 px-3 py-2 rounded-lg bg-background border border-border/50 text-sm outline-none focus:border-primary font-mono"
                          placeholder="Tag"
                        />

                        <input
                          type="text"
                          value={skill.icon}
                          onChange={(e) => {
                            const newSkills = [...editingCompetency.skills];
                            newSkills[index] = { ...newSkills[index], icon: e.target.value };
                            setEditingCompetency({ ...editingCompetency, skills: newSkills });
                          }}
                          className="w-32 px-3 py-2 rounded-lg bg-background border border-border/50 text-sm outline-none focus:border-primary"
                          placeholder="Icon"
                        />

                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:bg-destructive/10"
                          onClick={() => {
                            const newSkills = [...editingCompetency.skills];
                            newSkills.splice(index, 1);
                            setEditingCompetency({ ...editingCompetency, skills: newSkills });
                          }}
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-6 sticky bottom-0 bg-background/80 backdrop-blur-md pb-2 mt-4">
                  <div className="flex gap-3">
                    <Button type="submit" className="flex-1 py-6 rounded-xl font-bold">Save Category</Button>
                    {!editingCompetency.isNew && (
                      <Button type="button" variant="destructive" onClick={() => deleteCompetency(editingCompetency.id)} className="px-6 py-6 rounded-xl">
                        <Trash2 size={18} />
                      </Button>
                    )}
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
