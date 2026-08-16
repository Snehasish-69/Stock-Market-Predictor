"use client";

import { useState, useRef, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, MessageCircle, Send, Sparkles, User, X, Minimize2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { getAiStatus } from "@/lib/settings";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import type { ChatResponse } from "@/types";
import { cn } from "@/lib/utils";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const WELCOME: Message = {
  role: "assistant",
  content:
    "Hi! I'm your AlphaMind AI assistant. Ask me about stocks, market trends, technical indicators, or how to use the platform.",
};

export function FloatingChatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState<string | undefined>();
  const bottomRef = useRef<HTMLDivElement>(null);

  const { data: aiStatus } = useQuery({
    queryKey: ["ai-status"],
    queryFn: getAiStatus,
    staleTime: 60_000,
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const mutation = useMutation({
    mutationFn: (message: string) =>
      apiFetch<ChatResponse>("/chat", {
        method: "POST",
        body: JSON.stringify({ message, session_id: sessionId }),
      }),
    onSuccess: (data) => {
      setSessionId(data.session_id);
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    },
    onError: () => {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I couldn't reach the server. Please check your connection and try again.",
        },
      ]);
    },
  });

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || mutation.isPending) return;
    const userMessage = input.trim();
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setInput("");
    mutation.mutate(userMessage);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="w-[min(100vw-2.5rem,380px)] h-[min(70vh,520px)] flex flex-col glass-strong rounded-2xl border border-border shadow-2xl shadow-black/20 overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-emerald/5">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald/15">
                  <Bot className="h-5 w-5 text-emerald" />
                </div>
                <div>
                  <p className="font-display font-semibold text-sm">AI Help Assistant</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    {aiStatus?.llm_connected ? (
                      <Badge variant="success" className="text-[10px] py-0">
                        <Sparkles className="h-3 w-3 mr-1" />
                        LLM Active
                      </Badge>
                    ) : (
                      <Badge variant="warning" className="text-[10px] py-0">
                        Rule-based mode
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setOpen(false)}
                  className="p-2 rounded-lg hover:bg-muted/40 text-muted-foreground transition-colors"
                  aria-label="Minimize chat"
                >
                  <Minimize2 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setOpen(false)}
                  className="p-2 rounded-lg hover:bg-muted/40 text-muted-foreground transition-colors"
                  aria-label="Close chat"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={cn("flex gap-2", msg.role === "user" ? "justify-end" : "justify-start")}
                >
                  {msg.role === "assistant" && (
                    <div className="p-1.5 rounded-lg bg-emerald/10 shrink-0 h-fit">
                      <Bot className="h-4 w-4 text-emerald" />
                    </div>
                  )}
                  <div
                    className={cn(
                      "max-w-[85%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed",
                      msg.role === "user"
                        ? "bg-emerald/15 border border-emerald/20 text-foreground rounded-br-md"
                        : "bg-muted/40 border border-border/50 text-muted-foreground rounded-bl-md"
                    )}
                  >
                    {msg.content}
                  </div>
                  {msg.role === "user" && (
                    <div className="p-1.5 rounded-lg bg-muted/30 shrink-0 h-fit">
                      <User className="h-4 w-4 text-muted-foreground" />
                    </div>
                  )}
                </div>
              ))}

              {mutation.isPending && (
                <div className="flex gap-2">
                  <div className="p-1.5 rounded-lg bg-emerald/10">
                    <Bot className="h-4 w-4 text-emerald animate-pulse" />
                  </div>
                  <div className="bg-muted/40 border border-border/50 px-3.5 py-2.5 rounded-2xl rounded-bl-md">
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 bg-emerald rounded-full animate-bounce" />
                      <span className="w-1.5 h-1.5 bg-emerald rounded-full animate-bounce [animation-delay:0.1s]" />
                      <span className="w-1.5 h-1.5 bg-emerald rounded-full animate-bounce [animation-delay:0.2s]" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            <form onSubmit={handleSend} className="p-3 border-t border-border flex gap-2 bg-background/50">
              <input
                type="text"
                placeholder="Ask for help..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-[var(--input-bg)] border border-border text-black text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald/40"
              />
              <Button type="submit" size="sm" disabled={!input.trim() || mutation.isPending}>
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        onClick={() => setOpen((v) => !v)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={cn(
          "flex items-center gap-2 px-4 py-3 rounded-full shadow-xl shadow-emerald/20",
          "bg-gradient-to-r from-emerald to-cyan text-primary-foreground font-semibold text-sm",
          "hover:shadow-emerald/30 transition-shadow"
        )}
        aria-label={open ? "Close AI assistant" : "Open AI assistant"}
      >
        {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
        <span className="hidden sm:inline">{open ? "Close" : "AI Help"}</span>
      </motion.button>
    </div>
  );
}
