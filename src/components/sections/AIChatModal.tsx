import { useState, useRef, useEffect } from 'react';
import { Bot, Send, User, Sparkles, FileText, Check, Copy, RefreshCw, X } from 'lucide-react';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
  'What is Kamalesh\'s core tech stack?',
  'Tell me about his AI Portfolio RAG Engine',
  'What multi-agent frameworks does he use?',
  'How can I hire or contact Kamalesh?',
];

export function AIChatModal({ isOpen, onClose, initialQuery }: AIChatModalProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: 'Hello! I am Kamalesh\'s AI Knowledge Assistant, powered by an indexed vector database. Ask me any question about his skills, resume, or engineering projects!',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [inputQuery, setInputQuery] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialQuery && isOpen) {
      handleSend(initialQuery);
    }
  }, [initialQuery, isOpen]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://qweedsdcbb-myportfolio-backend.hf.space";

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || inputQuery;
    if (!text.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputQuery('');
    setIsTyping(true);

    try {
      const historyList = messages.filter(m => m.id !== 'welcome').map(m => ({
        sender: m.sender,
        text: m.text,
        namespace: m.namespace
      }));

      const res = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history: historyList })
      });
      
      if (res.ok) {
        const data = await res.json();
        const assistantMsg: Message = {
          id: (Date.now() + 1).toString(),
          sender: 'assistant',
          text: data.answer,
          citations: data.sources || [],
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          namespace: data.namespace,
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } else {
        throw new Error('Backend failed');
      }
    } catch (err) {
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: 'Sorry, my knowledge base backend is currently offline. Please contact Kamalesh directly!',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const copyToClipboard = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Conversational RAG Assistant"
      description="Ground-truth queries over indexed resumes and project repositories."
      className="max-w-3xl border border-white/10 shadow-[0_0_80px_rgba(var(--primary),0.15)]"
      animationType="slide-down"
    >
      <div className="flex flex-col h-[60vh] md:h-[520px]">
        {/* Messages Container */}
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
                    ? 'bg-primary text-primary-foreground rounded-tr-none shadow-md shadow-primary/20 px-4 py-2.5'
                    : 'bg-muted/50 border border-border text-foreground rounded-tl-none shadow-sm p-4'
                }`}
              >
                <div className="leading-relaxed">
                  {msg.sender === 'assistant' ? (
                    <div className="space-y-2">
                      <ReactMarkdown 
                        remarkPlugins={[remarkGfm]}
                        components={{
                        p: ({node, ...props}) => <p className="mb-2 last:mb-0" {...props} />,
                        ul: ({node, ...props}) => <ul className="list-disc pl-4 mb-2 space-y-1" {...props} />,
                        ol: ({node, ...props}) => <ol className="list-decimal pl-4 mb-2 space-y-1" {...props} />,
                        li: ({node, ...props}) => <li className="" {...props} />,
                        strong: ({node, ...props}) => <strong className="font-semibold text-primary/90" {...props} />,
                        h3: ({node, ...props}) => <h3 className="font-semibold text-foreground mt-3 mb-1" {...props} />,
                        code: ({node, ...props}) => <code className="bg-muted px-1.5 py-0.5 rounded-md font-mono text-[11px]" {...props} />,
                      }}
                      >
                        {msg.text}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <div className="whitespace-pre-wrap">{msg.text}</div>
                  )}
                </div>

                {/* Citations list if present */}
                {msg.citations && msg.citations.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-border flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-[10px] text-muted-foreground font-semibold uppercase">Citations:</span>
                    {msg.citations.map((cite, idx) => (
                      <Badge 
                        key={idx} 
                        variant="outline" 
                        onClick={() => handleSend(`Tell me more about the technical architecture, features, and implementation of the ${cite.split('/').pop()?.replace('_README', '').replace('.md', '').replace('.pdf', '')} project.`)}
                        className="text-[10px] py-0 px-2 font-mono border-primary/30 text-primary bg-primary/5 cursor-pointer hover:bg-primary/20 hover:border-primary/50 hover:-translate-y-0.5 active:scale-95 transition-all duration-300 shadow-sm"
                      >
                        <FileText className="size-2.5 mr-1" />
                        {cite.split('/').pop()?.replace('.md', '').replace('.pdf', '')}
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
              <div className="rounded-2xl rounded-tl-none bg-card border border-border px-4 py-3 shadow-md shadow-primary/5 flex flex-col gap-2 min-w-[160px]">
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

        {/* Starter Prompts */}
        {messages.length <= 2 && !initialQuery && (
          <div className="py-2 flex flex-wrap gap-2">
            {STARTER_PROMPTS.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(prompt)}
                className="text-xs bg-muted/50 border border-border hover:border-primary/40 hover:bg-primary/10 text-muted-foreground hover:text-primary rounded-full px-3 py-1.5 transition-all shadow-sm active:scale-95"
              >
                + {prompt}
              </button>
            ))}
          </div>
        )}

        {/* Input Bar */}
        <div className="pt-3 border-t border-border/50 flex items-center gap-2">
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask AI about Kamalesh's resume, tech stack, or projects…"
            className="flex-1 bg-card border border-border focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground shadow-sm transition-all"
          />
          <Button onClick={() => handleSend()} variant="default" size="default" className="shadow-md rounded-xl h-11 w-11 p-0 flex items-center justify-center">
            <Send className="size-4" />
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
