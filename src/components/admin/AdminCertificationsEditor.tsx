import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Edit3, X, Trash2, Upload, Loader2, Award, AlertCircle, CheckCircle2, FileText } from 'lucide-react';
import { BlurFade } from '@/components/ui/blur-fade';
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

export function AdminCertificationsEditor({ onUnauthorized }: { onUnauthorized?: () => void }) {
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);

  const [editingCert, setEditingCert] = useState<Certification | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');

  const readErrorDetail = async (res: Response, fallback: string) => {
    try {
      const body = await res.json();
      if (body?.detail) return String(body.detail);
    } catch {
      // Ignore non-JSON error bodies
    }
    return fallback;
  };

  useEffect(() => {
    if (!imageFile || imageFile.type === 'application/pdf' || imageFile.name.toLowerCase().endsWith('.pdf')) {
      setImagePreview('');
      return;
    }
    const objUrl = URL.createObjectURL(imageFile);
    setImagePreview(objUrl);
    return () => URL.revokeObjectURL(objUrl);
  }, [imageFile]);

  const fetchCertifications = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    setLoadFailed(false);
    try {
      const res = await fetch(`${API_BASE_URL}/api/cms/certifications`);
      if (res.ok) {
        const data = await res.json();
        // Respect intentionally empty array saved in DB
        if (data.exists && Array.isArray(data.data?.certifications)) {
          setCertifications(data.data.certifications);
        } else {
          setCertifications(DEVELOPER_INFO.certifications || []);
        }
      } else {
        setLoadFailed(true);
        setErrorMsg(await readErrorDetail(res, `Failed to load certifications (HTTP ${res.status}).`));
      }
    } catch {
      setLoadFailed(true);
      setErrorMsg('Failed to load certifications from backend.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCertifications();
  }, []);

  const handleSaveAll = async (
    updatedCertifications: Certification[] = certifications,
    action: 'save' | 'delete' = 'save',
    targetId?: string
  ) => {
    if (action === 'delete' && targetId) setDeletingId(targetId);
    else setIsSaving(true);
    setErrorMsg(null);
    setModalError(null);
    setSuccessMsg(null);
    try {
      const token = sessionStorage.getItem('admin_token');
      const response = await fetch(`${API_BASE_URL}/api/cms/certifications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ data: { certifications: updatedCertifications } }),
      });

      if (response.status === 401) {
        onUnauthorized?.();
        return;
      }
      if (!response.ok) {
        throw new Error(await readErrorDetail(response, `Save failed (HTTP ${response.status}).`));
      }
      setCertifications(updatedCertifications);
      if (action === 'save') {
        setEditingCert(null);
        setImageFile(null);
        setSuccessMsg('Certification saved successfully.');
      } else {
        setSuccessMsg('Certification deleted.');
      }
    } catch (e: any) {
      const msg = e?.message || 'Error saving certifications.';
      if (action === 'save' && editingCert) setModalError(msg);
      else setErrorMsg(msg);
    } finally {
      setIsSaving(false);
      setDeletingId(null);
    }
  };

  const handleDelete = (id: string) => {
    if (deletingId) return;
    if (!confirm('Are you sure you want to delete this certification?')) return;
    handleSaveAll(certifications.filter((c) => c.id !== id), 'delete', id);
  };

  const handleOpenEdit = (cert?: Certification) => {
    setErrorMsg(null);
    setModalError(null);
    setSuccessMsg(null);
    if (cert) {
      setEditingCert({ ...cert });
    } else {
      setEditingCert({
        id: `cert-${Date.now()}`,
        title: '',
        issuer: '',
        date: '',
        imageUrl: '',
        credentialUrl: '',
        context: '',
      });
    }
    setImageFile(null);
  };

  const uploadMedia = async (file: File): Promise<string> => {
    const token = sessionStorage.getItem('admin_token');
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE_URL}/api/cms/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    if (response.status === 401) {
      onUnauthorized?.();
      throw new Error('Unauthorized');
    }
    if (!response.ok) {
      throw new Error(await readErrorDetail(response, `Failed to upload file (HTTP ${response.status}).`));
    }
    const data = await response.json();
    return data.url;
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCert) return;

    setIsUploading(true);
    setModalError(null);
    setSuccessMsg(null);
    let finalImageUrl = editingCert.imageUrl;

    try {
      if (imageFile) {
        finalImageUrl = await uploadMedia(imageFile);
      }

      const updatedCert = { ...editingCert, imageUrl: finalImageUrl };
      const newCerts = [...certifications];
      const index = newCerts.findIndex((c) => c.id === updatedCert.id);
      if (index >= 0) newCerts[index] = updatedCert;
      else newCerts.unshift(updatedCert);

      await handleSaveAll(newCerts, 'save');
    } catch (err: any) {
      if (err?.message !== 'Unauthorized') {
        setModalError(err?.message || 'Error processing save.');
      }
    } finally {
      setIsUploading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        <Loader2 className="animate-spin size-8 mx-auto" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <BlurFade delay={0.1}>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
              <Award className="size-8 text-primary" />
              Certifications
            </h2>
            <p className="text-muted-foreground mt-2 text-lg">Manage credentials, degrees, and certificates.</p>
          </div>
          <Button onClick={() => handleOpenEdit()} className="rounded-xl shadow-md font-bold px-6 py-5">
            <Plus size={18} className="mr-2" />
            Add Certification
          </Button>
        </div>
      </BlurFade>

      {errorMsg && (
        <div className="p-3 rounded-xl border border-destructive/40 bg-destructive/10 text-destructive text-sm flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
          {loadFailed && (
            <Button variant="outline" size="sm" onClick={fetchCertifications}>
              Retry
            </Button>
          )}
        </div>
      )}

      {successMsg && !errorMsg && (
        <div className="p-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-500 text-sm flex items-center gap-2">
          <CheckCircle2 size={16} className="shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <BlurFade delay={0.2}>
        <div className="grid gap-4">
          {certifications.map((cert) => {
            const imgSrc = resolveMediaUrl(cert.imageUrl);
            return (
              <Card key={cert.id} className="skeuomorphism-card overflow-hidden">
                <div className="flex flex-col sm:flex-row p-4 gap-4 items-start sm:items-center">
                  {imgSrc ? (
                    <img src={imgSrc} alt={cert.title} className="w-full sm:w-24 h-32 sm:h-16 object-contain bg-muted/30 rounded shadow-sm border border-border shrink-0" />
                  ) : (
                    <div className="w-full sm:w-24 h-32 sm:h-16 bg-muted/50 rounded flex items-center justify-center border border-dashed border-border/50 text-xs text-muted-foreground shrink-0">
                      No Image
                    </div>
                  )}

                  <div className="flex-1 w-full min-w-0">
                    <h4 className="font-bold text-lg leading-tight mb-2 sm:mb-1 truncate">{cert.title}</h4>
                    <div className="text-sm text-muted-foreground flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                      <span className="font-medium text-foreground/80 truncate">{cert.issuer}</span>
                      <span className="hidden sm:inline text-border">•</span>
                      <span className="bg-muted px-2 py-0.5 rounded-md text-xs font-mono border border-border/50 w-fit">{cert.date}</span>
                    </div>
                  </div>

                  <div className="flex gap-2 w-full sm:w-auto mt-2 sm:mt-0 shrink-0">
                    <Button variant="outline" size="sm" disabled={deletingId === cert.id} onClick={() => handleOpenEdit(cert)} className="flex-1 sm:flex-none">
                      <Edit3 size={14} className="mr-2" /> Edit
                    </Button>
                    <Button variant="outline" size="sm" disabled={deletingId === cert.id} onClick={() => handleDelete(cert.id)} className="text-destructive hover:bg-destructive/10">
                      {deletingId === cert.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
          {certifications.length === 0 && !loadFailed && (
            <div className="p-10 text-center border-2 border-dashed border-border rounded-xl text-muted-foreground bg-muted/20">
              <Award className="size-10 mx-auto mb-3 opacity-20" />
              <p className="font-medium">No certifications added yet.</p>
            </div>
          )}
        </div>
      </BlurFade>

      {editingCert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md p-4 overflow-y-auto">
          <Card className="w-full max-w-2xl skeuomorphism-card shadow-2xl relative my-auto animate-in fade-in zoom-in-95 duration-200">
            <Button
              variant="ghost"
              size="icon"
              disabled={isUploading || isSaving}
              className="absolute top-4 right-4 rounded-full"
              onClick={() => {
                setEditingCert(null);
                setModalError(null);
              }}
            >
              <X size={18} />
            </Button>
            <CardHeader>
              <CardTitle className="text-2xl font-bold flex items-center gap-2">
                <Award className="text-primary" />
                {certifications.some((c) => c.id === editingCert.id) ? 'Edit Certification' : 'New Certification'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleFormSubmit} className="space-y-5">
                {modalError && (
                  <div className="p-3 rounded-xl border border-destructive/40 bg-destructive/10 text-destructive text-sm flex items-center gap-2">
                    <AlertCircle size={16} className="shrink-0" />
                    <span>{modalError}</span>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold">Title</label>
                    <input required value={editingCert.title} onChange={(e) => setEditingCert({ ...editingCert, title: e.target.value })} placeholder="e.g. AWS Solutions Architect" className="w-full px-4 py-3 rounded-xl bg-background border border-border/50 shadow-inner outline-none focus:ring-2 focus:ring-primary" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold">Issuer / Authority</label>
                    <input required value={editingCert.issuer} onChange={(e) => setEditingCert({ ...editingCert, issuer: e.target.value })} placeholder="e.g. Amazon Web Services" className="w-full px-4 py-3 rounded-xl bg-background border border-border/50 shadow-inner outline-none focus:ring-2 focus:ring-primary" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold">Pursued Date</label>
                    <input required value={editingCert.date} onChange={(e) => setEditingCert({ ...editingCert, date: e.target.value })} placeholder="e.g. October 2024" className="w-full px-4 py-3 rounded-xl bg-background border border-border/50 shadow-inner outline-none focus:ring-2 focus:ring-primary" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold">Credential URL</label>
                    <input type="url" value={editingCert.credentialUrl} onChange={(e) => setEditingCert({ ...editingCert, credentialUrl: e.target.value })} placeholder="https://..." className="w-full px-4 py-3 rounded-xl bg-background border border-border/50 shadow-inner outline-none focus:ring-2 focus:ring-primary" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold">Certificate Image or PDF (Optional)</label>
                  <div className="flex items-center gap-4">
                    {imageFile && (imageFile.type === 'application/pdf' || imageFile.name.toLowerCase().endsWith('.pdf')) ? (
                      <div className="w-20 h-14 rounded shadow border border-primary/30 bg-primary/5 flex flex-col items-center justify-center text-primary shrink-0">
                        <FileText size={18} />
                        <span className="text-[9px] font-mono font-semibold mt-0.5">PDF→PNG</span>
                      </div>
                    ) : (imagePreview || editingCert.imageUrl) ? (
                      <img
                        src={imagePreview || resolveMediaUrl(editingCert.imageUrl)}
                        alt="Preview"
                        className="w-20 h-14 object-contain rounded shadow border bg-muted/30 shrink-0"
                      />
                    ) : null}
                    <label className="flex-1 cursor-pointer">
                      <div className="flex items-center justify-center gap-2 w-full px-4 py-3 border-2 border-dashed border-border/50 rounded-xl hover:bg-muted/30 transition-colors">
                        <Upload size={16} />
                        <span className="text-sm font-medium truncate">{imageFile ? imageFile.name : 'Upload image or PDF'}</span>
                      </div>
                      <input
                        type="file"
                        accept="image/*,application/pdf,.pdf"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files?.[0]) setImageFile(e.target.files[0]);
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold">Context / Description (Markdown allowed)</label>
                  <textarea required value={editingCert.context} onChange={(e) => setEditingCert({ ...editingCert, context: e.target.value })} placeholder="Describe what you learned, projects built..." className="w-full h-32 px-4 py-3 rounded-xl bg-background border border-border/50 shadow-inner outline-none focus:ring-2 focus:ring-primary resize-y font-mono text-sm" />
                </div>

                <Button type="submit" disabled={isUploading || isSaving} className="w-full py-6 rounded-xl font-bold text-[15px] shadow-md">
                  {isUploading || isSaving ? (
                    <>
                      <Loader2 className="animate-spin mr-2" />
                      {isUploading && imageFile && (imageFile.type === 'application/pdf' || imageFile.name.toLowerCase().endsWith('.pdf'))
                        ? 'Converting PDF & Uploading…'
                        : isUploading && imageFile
                        ? 'Uploading Image…'
                        : 'Saving…'}
                    </>
                  ) : (
                    'Save Certification'
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
