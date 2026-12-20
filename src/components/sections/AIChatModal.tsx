import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, User, Sparkles, FileText, Check, Copy } from 'lucide-react';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { API_BASE_URL } from '@/config';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  citations?: string[];
  timestamp: string;
  namespace?: string;
}

interface AIChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string;
}

const STARTER_PROMPTS = [
  "What is Kamalesh's core tech stack?",
  'Tell me about his AI Portfolio RAG Engine',
  'What multi-agent frameworks does he use?',
  'How can I hire or contact Kamalesh?',
];

export function AIChatModal({ isOpen, onClose, initialQuery }: AIChatModalProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: "Hello! I am Kamalesh's AI Knowledge Assistant, powered by an indexed vector database. Ask me any question about his skills, resume, or engineering projects!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [inputQuery, setInputQuery] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const lastInitialQueryRef = useRef<string | null>(null);
  const messagesRef = useRef<Message[]>(messages);
  messagesRef.current = messages;

  const handleSend = useCallback(async (textToSend?: string) => {
    const text = (textToSend ?? inputQuery).trim();
    if (!text || isTyping) return;

    const userMsg: Message = {
      id: `${Date.now()}-u`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const historyList = messagesRef.current
      .filter((m) => m.id !== 'welcome')
      .map((m) => ({
        sender: m.sender,
        text: m.text,
        namespace: m.namespace,
      }));

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputQuery('');
    setIsTyping(true);

    const appendErrorMsg = (errText: string) => {
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-e`,
          sender: 'assistant',
          text: errText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    };

    try {
      let res = await fetch(`${API_BASE_URL}/api/chat/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history: historyList }),
      });

      // Fallback gracefully if targeting an older backend without /api/chat/stream
      if (res.status === 404) {
        res = await fetch(`${API_BASE_URL}/api/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: text, history: historyList }),
        });
      }

      if (res.status === 429) {
        appendErrorMsg('Too many questions sent quickly — please wait a moment and try again.');
        return;
      }
      if (res.status === 503) {
        appendErrorMsg('My knowledge base is temporarily unavailable. Please try again shortly.');
        return;
      }
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('text/event-stream') && res.body) {
        const assistantId = `${Date.now()}-a`;
        const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        let streamNs: string | undefined;
        let streamSources: string[] = [];
        let createdBubble = false;

        const upsertAssistant = (updater: (prevText: string) => string) => {
          if (!createdBubble) {
            createdBubble = true;
            setIsTyping(false);
            setMessages((prev) => [
              ...prev,
              {
                id: assistantId,
                sender: 'assistant',
                text: updater(''),
                citations: streamSources,
                timestamp: ts,
                namespace: streamNs,
              },
            ]);
          } else {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? { ...m, text: updater(m.text), citations: streamSources, namespace: streamNs }
                  : m
              )
            );
          }
        };

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        const processEventBlock = (block: string) => {
          for (const line of block.split('\n')) {
            if (!line.startsWith('data: ')) continue;
            const rawJson = line.slice(6).trim();
            if (!rawJson) continue;
            try {
              const ev = JSON.parse(rawJson);
              if (ev.type === 'meta') {
                streamNs = ev.namespace;
                streamSources = ev.sources || [];
                if (createdBubble) {
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === assistantId ? { ...m, citations: streamSources, namespace: streamNs } : m
                    )
                  );
                }
              } else if (ev.type === 'delta' && ev.text) {
                upsertAssistant((prevText) => prevText + ev.text);
              } else if (ev.type === 'replace') {
                upsertAssistant(() => ev.text || '');
              } else if (ev.type === 'error') {
                upsertAssistant(() => ev.text || 'Something went wrong. Please try again.');
              }
            } catch {
              // Ignore malformed keepalive chunks
            }
          }
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let sepIdx: number;
          while ((sepIdx = buffer.indexOf('\n\n')) >= 0) {
            const block = buffer.slice(0, sepIdx);
            buffer = buffer.slice(sepIdx + 2);
            processEventBlock(block);
          }
        }
        if (buffer.trim()) {
          processEventBlock(buffer.trim());
        }
      } else {
        const data = await res.json();
        setMessages((prev) => [
          ...prev,
          {
            id: `${Date.now()}-a`,
            sender: 'assistant',
            text: data.answer,
            citations: data.sources || [],
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            namespace: data.namespace,
          },
        ]);
      }
    } catch {
      appendErrorMsg('Sorry, my knowledge base backend is currently offline. Please contact Kamalesh directly!');
    } finally {
      setIsTyping(false);
    }
  }, [inputQuery, isTyping]);

  useEffect(() => {
    if (!isOpen) {
      lastInitialQueryRef.current = null;
      return;
    }
    if (initialQuery && lastInitialQueryRef.current !== initialQuery) {
      lastInitialQueryRef.current = initialQuery;
      handleSend(initialQuery);
    }
  }, [initialQuery, isOpen, handleSend]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const copyToClipboard = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const buildCitationPrompt = (cite: string) => {
    const rawName = cite.split(/[\\/]/).pop() || cite;
    const cleanName = rawName.replace('_README', '').replace(/\.(md|pdf|txt)$/i, '');
    if (/resume|cv/i.test(cleanName)) {
      return "Tell me more about Kamalesh's experience, skills, and background from his resume.";
    }
    return `Tell me more about the technical architecture, features, and implementation of the ${cleanName} project.`;
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Conversational RAG Assistant"
      description="Ground-truth queries over indexed resumes and project repositories."
      className="max-w-3xl border border-border shadow-2xl"
      animationType="slide-down"
    >
      <div className="flex flex-col h-[60vh] md:h-[520px]">
        <div className="flex-1 overflow-y-auto space-y-4 pr-2 font-sans text-sm">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 items-start ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'assistant' && (
                <div className="size-8 rounded-full bg-background border border-border flex items-center justify-center shrink-0 mt-0.5 shadow-md overflow-hidden">
                  <img src="/ask-ai-icon.png?v=6" alt="AI" className="w-full h-full object-cover" />
                </div>
              )}

              <div
                className={`group relative max-w-[82%] rounded-2xl transition-all animate-in fade-in slide-in-from-bottom-2 duration-300 ${
                  msg.sender === 'user'
                    ? 'bg-primary text-primary-foreground rounded-tr-none shadow-sm px-4 py-2.5'
                    : 'morphism-inset text-foreground rounded-tl-none p-4'
                }`}
              >
                <div className="leading-relaxed">
                  {msg.sender === 'assistant' ? (
                    <div className="space-y-2">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          p: ({ node, ...props }) => <p className="mb-2 last:mb-0" {...props} />,
                          ul: ({ node, ...props }) => <ul className="list-disc pl-4 mb-2 space-y-1" {...props} />,
                          ol: ({ node, ...props }) => <ol className="list-decimal pl-4 mb-2 space-y-1" {...props} />,
                          li: ({ node, ...props }) => <li {...props} />,
                          strong: ({ node, ...props }) => <strong className="font-semibold text-primary/90" {...props} />,
                          h3: ({ node, ...props }) => <h3 className="font-semibold text-foreground mt-3 mb-1" {...props} />,
                          pre: ({ node, ...props }) => (
                            <pre className="bg-muted border border-border rounded-lg p-3 overflow-x-auto text-xs font-mono my-2" {...props} />
                          ),
                          code: ({ node, className, ...props }) =>
                            className ? (
                              <code className={`font-mono text-xs ${className}`} {...props} />
                            ) : (
                              <code className="bg-muted px-1.5 py-0.5 rounded-md font-mono text-[11px]" {...props} />
                            ),
                        }}
                      >
                        {msg.text}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <div className="whitespace-pre-wrap">{msg.text}</div>
                  )}
                </div>

                {msg.citations && msg.citations.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-border flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-[10px] text-muted-foreground font-semibold uppercase">Citations:</span>
                    {msg.citations.map((cite, idx) => (
                      <Badge
                        key={idx}
                        variant="outline"
                        onClick={() => !isTyping && handleSend(buildCitationPrompt(cite))}
                        className={`text-[10px] py-0 px-2 font-mono border-primary/30 text-primary bg-primary/5 transition-all duration-300 shadow-sm ${
                          isTyping
                            ? 'opacity-50 pointer-events-none'
                            : 'cursor-pointer hover:bg-primary/15 hover:border-primary/45'
                        }`}
                      >
                        <FileText className="size-2.5 mr-1" />
                        {cite.split(/[\\/]/).pop()?.replace(/\.(md|pdf|txt)$/i, '')}
                      </Badge>
                    ))}
                  </div>
                )}

                <div className={`mt-1.5 flex items-center justify-between text-[10px] font-mono leading-none ${msg.sender === 'user' ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                  <span>{msg.timestamp}</span>
                  {msg.sender === 'assistant' && (
                    <button
                      onClick={() => copyToClipboard(msg.id, msg.text)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity hover:text-foreground flex items-center gap-1"
                      aria-label="Copy response"
                    >
                      {copiedId === msg.id ? <Check className="size-3 text-emerald-500" /> : <Copy className="size-3" />}
                    </button>
                  )}
                </div>
              </div>

              {msg.sender === 'user' && (
                <div className="size-8 rounded-xl bg-muted border border-border flex items-center justify-center text-foreground shrink-0 mt-0.5 shadow-sm">
                  <User className="size-4" />
                </div>
              )}
            </div>
          ))}

          {isTyping && (
            <div className="flex items-start gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="size-8 rounded-full bg-background border border-border flex items-center justify-center shrink-0 mt-0.5 shadow-md overflow-hidden">
                <img src="/ask-ai-icon.png?v=6" alt="AI" className="w-full h-full object-cover animate-pulse" />
              </div>
              <div className="rounded-2xl rounded-tl-none morphism-inset px-4 py-3 flex flex-col gap-2 min-w-[160px]">
                <div className="flex items-center gap-2 text-[11px] font-semibold tracking-wider uppercase text-primary/80">
                  <Sparkles className="size-3 animate-spin" />
                  Synthesizing
                </div>
                <div className="flex space-x-1.5 items-center pl-1 h-3">
                  <div className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce"></div>
                </div>
              </div>
            </div>
          )}

          <div ref={chatBottomRef} />
        </div>

        {messages.length <= 2 && !initialQuery && (
          <div className="py-2 flex flex-wrap gap-2">
            {STARTER_PROMPTS.map((prompt, idx) => (
              <button
                key={idx}
                disabled={isTyping}
                onClick={() => handleSend(prompt)}
                className="text-xs bg-muted/50 border border-border hover:border-primary/40 hover:bg-primary/10 text-muted-foreground hover:text-primary rounded-full px-3 py-1.5 transition-all shadow-sm active:scale-95 disabled:opacity-50"
              >
                + {prompt}
              </button>
            ))}
          </div>
        )}

        <div className="pt-3 border-t border-border/50 flex items-center gap-2">
          <input
            type="text"
            value={inputQuery}
            disabled={isTyping}
            onChange={(e) => setInputQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask AI about Kamalesh's resume, tech stack, or projects…"
            className="flex-1 bg-card border border-border focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground shadow-sm transition-all disabled:opacity-60"
          />
          <Button
            onClick={() => handleSend()}
            disabled={isTyping || !inputQuery.trim()}
            variant="default"
            size="default"
            className="shadow-md rounded-xl h-11 w-11 p-0 flex items-center justify-center"
            aria-label="Send message"
          >
            <Send className="size-4" />
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
