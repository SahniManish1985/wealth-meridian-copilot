import { useEffect, useRef, useState } from 'react';
import { Send, ThumbsUp, ThumbsDown, ShieldCheck, Sparkles, Bot } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import MarkdownLite from './MarkdownLite';
import { KNOWLEDGE_BASE, answerFor, matchQuestion } from '@/lib/knowledgeBase';

const STARTER_PROMPTS = [
  'How does the €1,270 CGT exemption work?',
  'ETF 8-year Deemed Disposal explained',
  'How does FIFO rule apply when selling shares?',
  'Crypto tax rules in Ireland',
];

interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  topic: string;
  rating: 'up' | 'down' | null;
}

const WELCOME: Message = {
  id: 'welcome',
  role: 'assistant',
  topic: 'welcome',
  rating: null,
  text: `Dia dhuit! I'm your **Irish Tax Co-Pilot**, pre-loaded with verified Revenue rules:

- ETF **8-year Deemed Disposal** & Exit Tax
- **CGT at 33%** with the **€1,270 annual exemption**
- **FIFO share-matching** & the 30-day rule
- **Crypto CGT** and **DIRT** on savings

Ask me anything about Irish investment tax, or tap a starter question below.`,
};

export default function ChatPanel() {
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, thinking]);

  const send = (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text || thinking) return;
    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      topic: 'user',
      rating: null,
    };
    setMessages((m) => [...m, userMsg]);
    setInput('');
    setThinking(true);

    // Simulated reasoning latency for a natural feel
    setTimeout(() => {
      const entry = matchQuestion(text);
      const { text: answer, topic } = answerFor(entry);
      setMessages((m) => [
        ...m,
        { id: `a-${Date.now()}`, role: 'assistant', text: answer, topic, rating: null },
      ]);
      setThinking(false);
    }, 650 + Math.random() * 500);
  };

  const rate = async (msg: Message, rating: 'up' | 'down') => {
    if (msg.role !== 'assistant' || msg.rating) return;
    setMessages((m) => m.map((x) => (x.id === msg.id ? { ...x, rating } : x)));

    const { error } = await supabase.from('chat_feedback').insert({
      question: messages.find((m) => m.role === 'user' && m.id < msg.id)?.text ?? '(starter prompt)',
      topic: msg.topic,
      rating,
    });
    if (error) {
      // Feedback is best-effort; the UI rating is already locked in.
      console.error('Feedback save failed:', error.message);
    }
  };

  return (
    <div className="flex h-[calc(100vh-9rem)] min-h-[560px] flex-col rounded-2xl border border-navy-100 bg-white shadow-sm lg:sticky lg:top-6">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-700">
            <Bot className="h-5 w-5 text-white" />
          </span>
          <div>
            <h2 className="font-display text-base font-semibold text-navy-800">
              Tax Q&amp;A Co-Pilot
            </h2>
            <p className="flex items-center gap-1 text-[11px] text-teal-700">
              <ShieldCheck className="h-3 w-3" /> Verified Irish Revenue rules
            </p>
          </div>
        </div>
        <span className="rounded-full bg-teal-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-teal-700">
          Offline AI
        </span>
      </div>

      <div ref={scrollRef} className="chat-scroll flex-1 space-y-4 overflow-y-auto px-5 py-4">
        {messages.map((m) =>
          m.role === 'user' ? (
            <div key={m.id} className="flex justify-end">
              <div className="animate-fade-rise max-w-[85%] rounded-2xl rounded-br-sm bg-navy-700 px-4 py-2.5 text-[13.5px] text-white shadow-sm">
                {m.text}
              </div>
            </div>
          ) : (
            <div key={m.id} className="animate-fade-rise flex gap-2.5">
              <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-50">
                <Sparkles className="h-3.5 w-3.5 text-teal-700" />
              </span>
              <div className="min-w-0 flex-1 rounded-2xl rounded-tl-sm border border-slate-100 bg-slate-50 px-4 py-3">
                <MarkdownLite text={m.text} />
                {m.id !== 'welcome' && (
                  <div className="mt-3 flex items-center gap-1 border-t border-slate-200/70 pt-2">
                    <button
                      onClick={() => rate(m, 'up')}
                      disabled={m.rating !== null}
                      aria-label="Helpful answer"
                      className={`rounded-md p-1.5 transition-all ${
                        m.rating === 'up'
                          ? 'bg-teal-100 text-teal-700'
                          : 'text-slate-400 hover:bg-slate-200/60 hover:text-teal-700 disabled:hover:bg-transparent'
                      }`}
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => rate(m, 'down')}
                      disabled={m.rating !== null}
                      aria-label="Not helpful"
                      className={`rounded-md p-1.5 transition-all ${
                        m.rating === 'down'
                          ? 'bg-red-100 text-red-600'
                          : 'text-slate-400 hover:bg-slate-200/60 hover:text-red-500 disabled:hover:bg-transparent'
                      }`}
                    >
                      <ThumbsDown className="h-3.5 w-3.5" />
                    </button>
                    {m.rating && (
                      <span className="ml-1 text-[10px] text-slate-400">
                        {m.rating === 'up' ? 'Thanks for the feedback' : 'Noted — we’ll improve'}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          ),
        )}

        {thinking && (
          <div className="flex gap-2.5">
            <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-50">
              <Sparkles className="h-3.5 w-3.5 text-teal-700" />
            </span>
            <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-slate-100 bg-slate-50 px-4 py-3.5">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="animate-pulse-dot h-1.5 w-1.5 rounded-full bg-teal-600"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-slate-100 px-5 pb-4 pt-3">
        <div className="mb-2.5 flex flex-wrap gap-1.5">
          {STARTER_PROMPTS.map((p) => (
            <button
              key={p}
              onClick={() => send(p)}
              disabled={thinking}
              className="rounded-full border border-teal-600/25 bg-teal-50/60 px-3 py-1.5 text-[11px] font-medium text-teal-800 transition-all hover:border-teal-600 hover:bg-teal-100 active:scale-95 disabled:opacity-50"
            >
              {p}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          className="flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about Irish investment tax…"
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-[13.5px] text-navy-900 placeholder-slate-400 outline-none transition-colors focus:border-navy-400 focus:bg-white focus:ring-2 focus:ring-navy-100"
          />
          <button
            type="submit"
            disabled={!input.trim() || thinking}
            aria-label="Send question"
            className="flex items-center justify-center rounded-xl bg-navy-700 px-4 text-white transition-all hover:bg-navy-600 active:scale-95 disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
        <p className="mt-2.5 text-center text-[10px] leading-relaxed text-slate-400">
          Educational Tax Modeling Tool — Not regulated financial advice (Central Bank of
          Ireland compliant).
        </p>
      </div>
    </div>
  );
}
