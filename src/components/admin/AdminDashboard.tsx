import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit3, Loader2, Upload, Key, X, LogOut, Database, Server, LayoutTemplate, LayoutGrid, FolderGit2, FileText, Award, GripVertical } from 'lucide-react';
import { AdminHeroEditor } from './AdminHeroEditor';
import { AdminArchitectureEditor } from './AdminArchitectureEditor';
import { AdminCertificationsEditor } from './AdminCertificationsEditor';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BlurFade } from '@/components/ui/blur-fade';
import { Reorder } from 'framer-motion';

type ProcessingState = "Uploading File" | "Generating Summary" | "Chunking Content" | "Generating Embeddings" | "Saving to Vector DB" | "RAG Processing Complete" | "Error" | "Skipping RAG (Using cached index)" | null;

export function AdminDashboard({ onClose }: { onClose: () => void }) {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://qweedsdcbb-myportfolio-backend.hf.space";

  const [adminToken, setAdminToken] = useState<string | null>(sessionStorage.getItem("admin_token"));
  const [secretKeyInput, setSecretKeyInput] = useState("");
  const [authError, setAuthError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [projects, setProjects] = useState<any[]>([]);
  const [resume, setResume] = useState<any>({ exists: false });

  const [isProcessing, setIsProcessing] = useState(false);
  const [processingState, setProcessingState] = useState<ProcessingState>(null);

  const [resumeFile, setResumeFile] = useState<File | null>(null);

  const [showProjectModal, setShowProjectModal] = useState(false);
  const [activeTab, setActiveTab] = useState<"knowledge" | "hero" | "architecture" | "projects" | "certifications" | "settings">("knowledge");
  const [editingProject, setEditingProject] = useState<any | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formTags, setFormTags] = useState("");
  const [formGithub, setFormGithub] = useState("");
  const [formDemo, setFormDemo] = useState("");
  const [formImageUrl, setFormImageUrl] = useState("");
  const [formImageFile, setFormImageFile] = useState<File | null>(null);
  const [formReadmeText, setFormReadmeText] = useState("");

  useEffect(() => {
    if (adminToken) {
      sessionStorage.setItem("admin_token", adminToken);
      fetchProjects();
      fetchResume();
    }
  }, [adminToken]);

  const fetchProjects = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/projects`);
      if (res.ok) {
        const data = await res.json();
        const fetchedProjects = data.projects || [];
        
        // Apply custom order from localStorage on initial load
        const savedOrder = localStorage.getItem('portfolio_project_order');
        if (savedOrder) {
          try {
            const orderIds = JSON.parse(savedOrder);
            fetchedProjects.sort((a: any, b: any) => {
              const posA = orderIds.indexOf(a.id.toString());
              const posB = orderIds.indexOf(b.id.toString());
              if (posA === -1 && posB === -1) return 0;
              if (posA === -1) return 1; // Push new/unordered projects to the end
              if (posB === -1) return -1;
              return posA - posB;
            });
          } catch (e) {
            console.error("Failed to parse project order", e);
          }
        }
        
        setProjects(fetchedProjects);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchResume = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/resume`);
      if (res.ok) {
        const data = await res.json();
        setResume(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setIsLoggingIn(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret_key: secretKeyInput }),
      });
      if (!res.ok) throw new Error("Invalid admin key");
      const data = await res.json();
      setAdminToken(data.token);
      setSecretKeyInput("");
    } catch (err: any) {
      setAuthError("Invalid administrative secret key or backend offline.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    setAdminToken(null);
    sessionStorage.removeItem("admin_token");
    onClose();
  };

  const handleSaveResume = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeFile) return;
    setIsProcessing(true);
    setProcessingState("Uploading File");
    const formData = new FormData();
    formData.append("file", resumeFile);
    try {
      const response = await fetch(`${API_BASE_URL}/api/resume/save`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${adminToken}` },
        body: formData
      });
      if (!response.ok) throw new Error("Failed to save resume");

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const text = decoder.decode(value);
          const lines = text.split("\n\n");
          for (const line of lines) {
            if (line.startsWith("data: ")) {
              setProcessingState(line.replace("data: ", "").trim() as ProcessingState);
            }
          }
        }
      }
      fetchResume();
      setResumeFile(null);
    } catch (e) {
      setProcessingState("Error");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteResume = async () => {
    if (!confirm("Are you sure you want to delete your resume?")) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/resume`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${adminToken}` }
      });
      if (res.ok) fetchResume();
    } catch (e) {
      alert("Failed to delete resume: " + e);
    }
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;
    setIsProcessing(true);
    setProcessingState("Uploading File");

    const formData = new FormData();
    formData.append("title", formTitle);
    formData.append("tags", formTags);
    formData.append("links", JSON.stringify({ github: formGithub, demo: formDemo }));
    formData.append("project_id", editingProject ? editingProject.id.toString() : "none");
    if (formReadmeText.trim()) formData.append("readme_text", formReadmeText);
    if (formImageFile) formData.append("image_file", formImageFile);
    else if (formImageUrl) formData.append("image_url", formImageUrl);

    try {
      const response = await fetch(`${API_BASE_URL}/api/projects/save`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${adminToken}` },
        body: formData
      });
      if (!response.ok) throw new Error("Save request rejected.");

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      if (reader) {
        let buffer = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          let eolIndex;
          while ((eolIndex = buffer.indexOf("\n\n")) >= 0) {
            const chunk = buffer.slice(0, eolIndex);
            buffer = buffer.slice(eolIndex + 2);

            if (chunk.startsWith("data: ")) {
              const state = chunk.replace("data: ", "").trim();
              setProcessingState(state as ProcessingState);
              if (state === "RAG Processing Complete") {
                fetchProjects();
                setShowProjectModal(false);
                resetProjectForm();
              } else if (state.startsWith("Error:")) {
                alert("Pipeline Failed: " + state);
              }
            }
          }
        }
      }
      fetchProjects();
      setShowProjectModal(false);
      resetProjectForm();
    } catch (err) {
      setProcessingState("Error");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteProject = async (id: number) => {
    if (!confirm("Delete this project?")) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/projects/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${adminToken}` }
      });
      if (res.ok) fetchProjects();
    } catch (e) {
      alert("Failed to delete project");
    }
  };

  const openEditProject = async (proj: any) => {
    setEditingProject(proj);
    setFormTitle(proj.title);
    setFormTags(proj.tags?.join(", ") || "");
    setFormGithub(proj.links?.github || "");
    setFormDemo(proj.links?.demo || "");
    setFormImageUrl(proj.image_path ? (proj.image_path.startsWith("http") ? proj.image_path : `${API_BASE_URL}${proj.image_path}`) : "");
    setFormReadmeText("");

    try {
      if (proj.readme_url) {
        const fetchUrl = proj.readme_url.startsWith('http')
          ? proj.readme_url
          : `${API_BASE_URL}${proj.readme_url}`;
        const res = await fetch(fetchUrl);
        if (res.ok) setFormReadmeText(await res.text());
      }
    } catch (e) {
      console.error(e);
    }
    setShowProjectModal(true);
  };

  const resetProjectForm = () => {
    setEditingProject(null);
    setFormTitle("");
    setFormTags("");
    setFormGithub("");
    setFormDemo("");
    setFormImageUrl("");
    setFormImageFile(null);
    setFormReadmeText("");
  };

  if (!adminToken) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md">
        <Card className="w-full max-w-sm skeuomorphism-card relative overflow-hidden animate-in fade-in zoom-in-95 duration-300 border-border/50 shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent opacity-50 pointer-events-none" />
          <Button type="button" variant="ghost" size="icon" onClick={onClose} className="absolute top-3 right-3 rounded-full text-muted-foreground hover:text-foreground z-50 hover:bg-foreground/5 cursor-pointer">
            <X size={16} />
          </Button>
          <CardHeader className="pt-10 text-center pb-6 relative z-10">
            <div className="mx-auto bg-primary/10 w-16 h-16 rounded-2xl flex items-center justify-center mb-5 shadow-inner border border-primary/20">
              <Key className="text-primary size-7" />
            </div>
            <CardTitle className="text-2xl font-bold tracking-tight font-heading">Developer Access</CardTitle>
            <p className="text-sm text-muted-foreground mt-2 font-sans">Authenticate to manage vector knowledge base.</p>
          </CardHeader>
          <CardContent className="relative z-10 pb-10">
            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-2">
                <input
                  type="password"
                  autoComplete="new-password"
                  value={secretKeyInput}
                  onChange={(e) => setSecretKeyInput(e.target.value)}
                  placeholder="Enter Secret Admin Key"
                  className="w-full px-4 py-3.5 rounded-xl neumorphism text-foreground outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all font-mono text-sm placeholder:font-sans"
                  autoFocus
                />
                {authError && (
                  <p className="text-xs text-destructive font-medium px-1 flex items-center gap-1 animate-in slide-in-from-top-1">
                    <X size={12} /> {authError}
                  </p>
                )}
              </div>
              <Button type="submit" disabled={isLoggingIn} className="w-full rounded-xl py-6 text-[15px] font-bold shadow-md hover:shadow-primary/25 transition-all">
                {isLoggingIn ? <Loader2 className="animate-spin size-5" /> : "Unlock System"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pt-24 pb-20 px-4 sm:px-6 lg:px-8 relative">

      {/* Global Top-Right Controls */}
      <div className="absolute top-4 right-4 sm:top-8 sm:right-8 flex items-center gap-2 sm:gap-3 z-50">
        <Button onClick={handleLogout} variant="outline" className="rounded-xl border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive bg-background/50 backdrop-blur-md shadow-sm">
          <LogOut size={16} className="mr-2" /> Logout
        </Button>
        <Button variant="ghost" size="icon" onClick={onClose} className="rounded-xl border border-border/50 bg-background/50 backdrop-blur-md shadow-sm hover:bg-muted/80">
          <X size={18} />
        </Button>
      </div>

      <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-8 lg:gap-12">

        {/* CMS Sidebar Navigation */}
        <div className="w-full md:w-64 shrink-0 space-y-4 md:space-y-6 md:sticky md:top-24 h-fit">
          <div className="flex items-center justify-between md:justify-start gap-3 px-2">
            <h3 className="font-heading text-xl font-bold text-foreground">CMS Engine</h3>
          </div>

          <nav className="flex overflow-x-auto pb-2 md:pb-0 md:flex-col gap-2 md:gap-2 -mx-4 px-4 md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            <button onClick={() => setActiveTab('knowledge')} className={`whitespace-nowrap md:w-full text-left px-4 py-2 md:py-3 rounded-xl transition-all flex items-center gap-2 md:gap-3 shrink-0 ${activeTab === 'knowledge' ? 'bg-primary/10 text-primary font-bold shadow-sm border border-primary/20' : 'text-muted-foreground bg-muted/30 md:bg-transparent hover:bg-muted/50 hover:text-foreground border border-transparent'}`}>
              <FileText size={16} className="md:w-[18px] md:h-[18px]" /> Resume
            </button>
            <button onClick={() => setActiveTab('hero')} className={`whitespace-nowrap md:w-full text-left px-4 py-2 md:py-3 rounded-xl transition-all flex items-center gap-2 md:gap-3 shrink-0 ${activeTab === 'hero' ? 'bg-primary/10 text-primary font-bold shadow-sm border border-primary/20' : 'text-muted-foreground bg-muted/30 md:bg-transparent hover:bg-muted/50 hover:text-foreground border border-transparent'}`}>
              <LayoutTemplate size={16} className="md:w-[18px] md:h-[18px]" /> Hero
            </button>
            <button onClick={() => setActiveTab('architecture')} className={`whitespace-nowrap md:w-full text-left px-4 py-2 md:py-3 rounded-xl transition-all flex items-center gap-2 md:gap-3 shrink-0 ${activeTab === 'architecture' ? 'bg-primary/10 text-primary font-bold shadow-sm border border-primary/20' : 'text-muted-foreground bg-muted/30 md:bg-transparent hover:bg-muted/50 hover:text-foreground border border-transparent'}`}>
              <LayoutGrid size={16} className="md:w-[18px] md:h-[18px]" /> Architecture
            </button>
            <button onClick={() => setActiveTab('projects')} className={`whitespace-nowrap md:w-full text-left px-4 py-2 md:py-3 rounded-xl transition-all flex items-center gap-2 md:gap-3 shrink-0 ${activeTab === 'projects' ? 'bg-primary/10 text-primary font-bold shadow-sm border border-primary/20' : 'text-muted-foreground bg-muted/30 md:bg-transparent hover:bg-muted/50 hover:text-foreground border border-transparent'}`}>
              <FolderGit2 size={16} className="md:w-[18px] md:h-[18px]" /> Projects
            </button>
            <button onClick={() => setActiveTab('certifications')} className={`whitespace-nowrap md:w-full text-left px-4 py-2 md:py-3 rounded-xl transition-all flex items-center gap-2 md:gap-3 shrink-0 ${activeTab === 'certifications' ? 'bg-primary/10 text-primary font-bold shadow-sm border border-primary/20' : 'text-muted-foreground bg-muted/30 md:bg-transparent hover:bg-muted/50 hover:text-foreground border border-transparent'}`}>
              <Award size={16} className="md:w-[18px] md:h-[18px]" /> Certifications
            </button>
          </nav>
        </div>

        {/* CMS Main Content Area */}
        <div className="flex-1 w-full min-w-0 max-w-4xl">
          {activeTab === 'knowledge' && (
            <div className="space-y-10 animate-in fade-in duration-500">
              <BlurFade delay={0.1}>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                  <div>
                    <h2 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
                      <FileText className="size-8 text-primary" />
                      Resume & Knowledge Base
                    </h2>
                    <p className="text-muted-foreground mt-2 text-lg">Manage your indexed document and Vector RAG pipeline.</p>
                  </div>
                </div>
              </BlurFade>

              {isProcessing && (
                <BlurFade delay={0.15}>
                  <div className="p-4 rounded-xl border border-primary/30 bg-primary/10 flex items-center gap-3 text-primary shadow-sm skeuomorphism-card">
                    <Loader2 size={18} className="animate-spin" />
                    <span className="font-mono font-medium text-sm">System RAG Pipeline: {processingState}...</span>
                  </div>
                </BlurFade>
              )}

              <div className="w-full max-w-4xl">
                <BlurFade delay={0.2}>
                  <Card className="h-full flex flex-col skeuomorphism-card border-border shadow-md">
                    <CardHeader>
                      <CardTitle className="text-xl flex items-center gap-2">
                        <Server className="size-5 text-primary" />
                        Resume Context
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col justify-between">
                      {resume.exists ? (
                        <div className="space-y-4">
                          <div className="p-5 rounded-xl bg-background/80 border border-border shadow-inner text-sm text-muted-foreground">
                            <span className="font-bold text-foreground block mb-2 text-xs uppercase tracking-wider">AI Vector Summary:</span>
                            <p className="leading-relaxed">{resume.summary}</p>
                          </div>
                          <Button onClick={handleDeleteResume} variant="destructive" className="w-full rounded-xl opacity-90 hover:opacity-100">
                            <Trash2 size={16} className="mr-2" /> Clear Resume Context
                          </Button>
                        </div>
                      ) : (
                        <form onSubmit={handleSaveResume} className="space-y-4 flex-1 flex flex-col justify-center">
                          <div className="p-8 border-2 border-dashed border-border/50 bg-background rounded-xl text-center hover:border-primary/50 hover:bg-primary/5 shadow-sm transition-colors relative group">
                            <input type="file" onChange={(e) => setResumeFile(e.target.files?.[0] || null)} accept=".pdf,.txt,.md" className="absolute inset-0 opacity-0 cursor-pointer" />
                            <Upload size={28} className="text-muted-foreground group-hover:text-primary mx-auto mb-3 transition-colors" />
                            <span className="text-sm font-medium text-foreground block">{resumeFile ? resumeFile.name : "Select PDF/TXT"}</span>
                            <span className="text-xs text-muted-foreground mt-1 block">Click or drag file to ingest</span>
                          </div>
                          <Button type="submit" disabled={!resumeFile || isProcessing} className="w-full rounded-xl mt-auto">
                            Ingest & Vectorize
                          </Button>
                        </form>
                      )}
                    </CardContent>
                  </Card>
                </BlurFade>


              </div>
            </div>
          )}

          {activeTab === 'hero' && (
            <AdminHeroEditor />
          )}

          {activeTab === 'architecture' && (
            <AdminArchitectureEditor />
          )}

          {activeTab === 'projects' && (
            <div className="space-y-10 animate-in fade-in duration-500">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                <div>
                  <h2 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
                    <FolderGit2 className="size-8 text-primary" />
                    Projects CMS
                  </h2>
                  <p className="text-muted-foreground mt-2 text-lg">Manage Indexed Projects & RAG Architecture.</p>
                </div>
                <Button onClick={() => setShowProjectModal(true)} className="rounded-xl shadow-md">
                  <Plus size={16} className="mr-2" /> Add Project
                </Button>
              </div>

              <Card className="skeuomorphism-card border-border shadow-md">
                <CardHeader>
                  <CardTitle className="text-xl flex items-center gap-2">
                    <Database className="size-5 text-primary" />
                    Indexed Projects
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {projects.length > 0 ? (
                    <Reorder.Group
                      axis="y"
                      values={projects}
                      onReorder={(newOrder) => {
                        setProjects(newOrder);
                        const orderedIds = newOrder.map((p: any) => p.id.toString());
                        localStorage.setItem('portfolio_project_order', JSON.stringify(orderedIds));
                      }}
                      className="space-y-3 relative"
                    >
                      {projects.map((proj: any) => (
                        <Reorder.Item key={proj.id} value={proj} className="p-3 sm:p-5 bg-card border border-border shadow-sm rounded-xl flex items-center justify-between hover:border-primary/50 transition-colors group cursor-grab active:cursor-grabbing gap-2">
                          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
                            <GripVertical className="text-muted-foreground/30 group-hover:text-muted-foreground/70 transition-colors size-5 shrink-0" />

                            <div className="hidden sm:block relative w-24 h-14 rounded-md overflow-hidden bg-muted/50 border border-border/50 shrink-0 shadow-sm">
                              {proj.image_path ? (
                                <img src={proj.image_path.startsWith('http') || proj.image_path.startsWith('data:') ? proj.image_path : `${API_BASE_URL}${proj.image_path}`} alt={proj.title} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-[10px] text-muted-foreground uppercase font-mono tracking-tighter">No Img</div>
                              )}
                            </div>

                            <div className="min-w-0">
                              <div className="font-bold text-foreground text-sm sm:text-lg leading-tight mb-1 truncate">{proj.title}</div>
                              <div className="text-[10px] sm:text-[11px] text-muted-foreground font-mono px-1.5 sm:px-2 py-0.5 bg-muted rounded-md inline-block border border-border/50 truncate max-w-full">NS: {proj.namespace}</div>
                            </div>
                          </div>
                          <div className="flex gap-1.5 sm:gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0">
                            <Button variant="secondary" size="icon" onClick={() => openEditProject(proj)} onPointerDown={(e) => e.stopPropagation()} className="rounded-lg h-8 w-8 sm:h-9 sm:w-9">
                              <Edit3 size={14} />
                            </Button>
                            <Button variant="destructive" size="icon" onClick={() => handleDeleteProject(proj.id)} onPointerDown={(e) => e.stopPropagation()} className="rounded-lg h-8 w-8 sm:h-9 sm:w-9 shadow-md">
                              <Trash2 size={14} />
                            </Button>
                          </div>
                        </Reorder.Item>
                      ))}
                    </Reorder.Group>
                  ) : (
                    <div className="p-10 text-center border-2 border-dashed border-border rounded-xl text-muted-foreground bg-muted/20">
                      <Database className="size-10 mx-auto mb-3 opacity-20" />
                      <p className="font-medium">No projects indexed yet.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'certifications' && (
            <div className="animate-in fade-in duration-500 w-full">
              <AdminCertificationsEditor />
            </div>
          )}
        </div>
      </div>
      {showProjectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md p-4 overflow-y-auto">
          <Card className="w-full max-w-4xl skeuomorphism-card shadow-2xl relative my-auto animate-in fade-in zoom-in-95 duration-200">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border/50 pb-4">
              <CardTitle className="text-xl font-bold tracking-tight">{editingProject ? "Edit Project Index" : "New Project Index"}</CardTitle>
              <Button variant="ghost" size="icon" onClick={() => setShowProjectModal(false)} className="rounded-full text-muted-foreground hover:bg-muted -mr-2">
                <X size={20} />
              </Button>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handleSaveProject} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-foreground">Project Title</label>
                  <input type="text" required value={formTitle} onChange={(e) => setFormTitle(e.target.value)} placeholder="e.g., Enterprise RAG System" className="w-full px-4 py-3 rounded-xl bg-background border border-border/50 shadow-inner text-foreground outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all" />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-foreground">Tags</label>
                  <input type="text" value={formTags} onChange={(e) => setFormTags(e.target.value)} placeholder="React, Python, FAISS (comma separated)" className="w-full px-4 py-3 rounded-xl bg-background border border-border/50 shadow-inner text-foreground outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-foreground">GitHub URL</label>
                    <input type="url" value={formGithub} onChange={(e) => setFormGithub(e.target.value)} placeholder="https://github.com/..." className="w-full px-4 py-3 rounded-xl bg-background border border-border/50 shadow-inner text-foreground outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-foreground">Demo URL</label>
                    <input type="url" value={formDemo} onChange={(e) => setFormDemo(e.target.value)} placeholder="https://..." className="w-full px-4 py-3 rounded-xl bg-background border border-border/50 shadow-inner text-foreground outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all" />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-semibold text-foreground">Project Image (Optional)</label>
                  
                  <div className="flex items-center gap-4">
                    {formImageUrl && !formImageFile && (
                      <img src={formImageUrl} alt="Preview" className="w-24 h-14 object-cover rounded shadow border border-border/50" />
                    )}
                    {formImageFile && (
                      <img src={URL.createObjectURL(formImageFile)} alt="Preview" className="w-24 h-14 object-cover rounded shadow border border-border/50" />
                    )}
                    
                    <div className="flex-1 space-y-3">
                      {/* File Upload & Paste Area */}
                      <label 
                        className="block w-full cursor-pointer"
                        onPaste={(e: React.ClipboardEvent) => {
                          const items = e.clipboardData?.items;
                          if (!items) return;
                          for (let i = 0; i < items.length; i++) {
                            if (items[i].type.indexOf('image') !== -1) {
                              const file = items[i].getAsFile();
                              if (file) setFormImageFile(file);
                              break;
                            }
                          }
                        }}
                      >
                        <div className="flex items-center justify-center gap-2 w-full px-4 py-3 border-2 border-dashed border-border/50 rounded-xl hover:bg-muted/30 transition-colors bg-background focus-within:ring-2 focus-within:ring-primary focus-within:border-primary outline-none" tabIndex={0}>
                          <Upload size={16} className="text-muted-foreground" /> 
                          <span className="text-sm font-medium text-muted-foreground">
                            {formImageFile ? formImageFile.name : "Upload, drag, or Ctrl+V to paste image"}
                          </span>
                        </div>
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                          if (e.target.files && e.target.files[0]) setFormImageFile(e.target.files[0]);
                        }} />
                      </label>

                      {/* URL Input Area */}
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">OR</span>
                        <input 
                          type="url" 
                          value={formImageUrl} 
                          onChange={(e) => {
                            setFormImageUrl(e.target.value);
                            setFormImageFile(null); // Clear file if URL is provided
                          }} 
                          placeholder="Provide a public image URL..." 
                          className="flex-1 px-4 py-2 text-sm rounded-lg bg-background border border-border/50 shadow-inner text-foreground outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all" 
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-foreground">Architecture Context (README / Markdown)</label>
                  <textarea required={!editingProject} value={formReadmeText} onChange={(e) => setFormReadmeText(e.target.value)} placeholder="Paste the technical README here..." className="w-full h-64 px-4 py-3 rounded-xl bg-background border border-border/50 shadow-inner text-foreground outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all font-mono text-sm leading-relaxed resize-y" />
                </div>

                <div className="pt-2">
                  <Button type="submit" disabled={isProcessing} className="w-full py-6 rounded-xl font-bold text-[15px] shadow-md transition-all active:scale-95">
                    {isProcessing ? (
                      <div className="flex items-center justify-center gap-2">
                        <Loader2 size={18} className="animate-spin" />
                        <span>{processingState || "Pipeline Running..."}</span>
                      </div>
                    ) : "Run Ingestion Pipeline & Save"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
