import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import { Bot, X, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const SUGGESTIONS = [
  "What memberships do you offer?",
  "I want to lose 10kg — where do I start?",
  "Do you offer personal training?",
  "Can I book a free trial?",
];

const getSessionId = () => {
  let id = localStorage.getItem("titan_chat_session");
  if (!id) {
    id = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem("titan_chat_session", id);
  }
  return id;
};

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi! I'm the Titan AI Fitness Assistant. I can answer questions about memberships, training, programs, and book your FREE assessment. What's your fitness goal? 💪",
    },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const sessionId = useRef(getSessionId());
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const send = async (text) => {
    const msg = (text ?? input).trim();
    if (!msg || sending) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", content: msg }]);
    setSending(true);
    try {
      const { data } = await axios.post(`${API}/chat`, {
        session_id: sessionId.current,
        message: msg,
      });
      setMessages((m) => [...m, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content:
            "Sorry — I'm having trouble right now. Please WhatsApp us at +91 9060925236 and we'll help instantly.",
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    send();
  };

  return (
    <>
      {/* Toggle button */}
      <button
        data-testid="chatbot-toggle"
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-24 right-6 z-[60] group"
        aria-label="Open Titan AI Assistant"
      >
        <span className="absolute inset-0 rounded-full bg-titan-red animate-ping opacity-25" />
        <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-titan-red shadow-xl shadow-red-900/40 hover:scale-105 transition-transform">
          {open ? <X size={26} className="text-white" /> : <Bot size={26} className="text-white" />}
        </span>
      </button>

      {/* Window */}
      {open && (
        <div
          data-testid="chatbot-window"
          className="fixed bottom-44 right-6 z-[60] w-[calc(100vw-3rem)] sm:w-[400px] max-h-[calc(100vh-12rem)] flex flex-col bg-titan-surface border border-white/10 shadow-2xl shadow-black/60"
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-black">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 bg-titan-red flex items-center justify-center">
                <Sparkles size={16} className="text-white" />
              </div>
              <div>
                <div className="font-display text-base tracking-wide text-white leading-none">TITAN AI ASSISTANT</div>
                <div className="text-[10px] tracking-[0.25em] uppercase text-titan-red flex items-center gap-2 mt-1">
                  <span className="h-1.5 w-1.5 bg-green-400 rounded-full animate-pulse" /> Online · Powered by Claude
                </div>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="text-white/55 hover:text-white" aria-label="Close">
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-titan-bg" data-testid="chatbot-messages">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  data-testid={`chatbot-msg-${m.role}-${i}`}
                  className={`max-w-[85%] px-4 py-3 text-sm leading-relaxed ${
                    m.role === "user"
                      ? "bg-titan-red text-white"
                      : "bg-titan-surface border border-white/10 text-white/90"
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {sending && (
              <div className="flex justify-start">
                <div className="bg-titan-surface border border-white/10 text-white/80 px-4 py-3 text-sm">
                  <span className="inline-flex gap-1">
                    <span className="h-1.5 w-1.5 bg-titan-red rounded-full animate-bounce" />
                    <span className="h-1.5 w-1.5 bg-titan-red rounded-full animate-bounce [animation-delay:0.15s]" />
                    <span className="h-1.5 w-1.5 bg-titan-red rounded-full animate-bounce [animation-delay:0.3s]" />
                  </span>
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {messages.length <= 1 && (
            <div className="px-4 pb-2 grid grid-cols-1 gap-2 bg-titan-bg">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  data-testid={`chatbot-suggestion-${s.slice(0, 10).replace(/\s+/g, "-").toLowerCase()}`}
                  onClick={() => send(s)}
                  className="text-left text-xs text-white/80 border border-white/10 hover:border-titan-red/60 hover:text-titan-red px-3 py-2 transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={onSubmit} className="border-t border-white/10 bg-black p-3 flex gap-2">
            <input
              data-testid="chatbot-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about memberships, programs..."
              className="flex-1 bg-titan-surface border border-white/10 text-white px-4 h-11 text-sm focus:outline-none focus:border-titan-red"
            />
            <Button
              type="submit"
              disabled={sending || !input.trim()}
              data-testid="chatbot-send"
              className="rounded-none bg-titan-red hover:bg-titan-redhover h-11 px-4"
            >
              <Send size={16} />
            </Button>
          </form>
        </div>
      )}
    </>
  );
}
