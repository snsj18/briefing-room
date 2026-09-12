"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Send, User } from "lucide-react";
import type { ChatMessage } from "@/types/analysis";
import {
  DEFAULT_BOT_REPLY,
  MOCK_BOT_REPLIES,
  SUGGESTED_QUESTIONS,
} from "@/constants/demoData";

interface FactBotProps {
  initialHistory: ChatMessage[];
  targetName: string;
}

export default function FactBot({ initialHistory, targetName }: FactBotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialHistory);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages(initialHistory);
  }, [initialHistory]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const sendMessage = (content: string) => {
    const trimmed = content.trim();
    if (!trimmed || isTyping) return;

    const userMsg: ChatMessage = {
      role: "user",
      content: trimmed,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    window.setTimeout(() => {
      const reply =
        MOCK_BOT_REPLIES[trimmed] ??
        `${DEFAULT_BOT_REPLY} (대상: ${targetName})`;
      const botMsg: ChatMessage = {
        role: "assistant",
        content: reply,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 650);
  };

  return (
    <aside className="flex h-full min-h-0 flex-col border-l border-zinc-800/80 bg-zinc-950">
      <div className="shrink-0 border-b border-zinc-800/80 px-4 py-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-zinc-800 ring-1 ring-zinc-700">
            <Bot className="h-4 w-4 text-emerald-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-100">T-Bot</p>
            <p className="text-[11px] text-zinc-500">팩트폭격 · 극T 모드</p>
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-4">
        {messages.map((msg, idx) => (
          <Bubble key={`${msg.timestamp}-${idx}`} message={msg} />
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-tl-sm bg-zinc-900 px-3 py-2 text-xs text-zinc-500">
              팩트 정리 중…
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="shrink-0 border-t border-zinc-800/80 px-3 py-3">
        <div className="mb-2 flex flex-wrap gap-1.5">
          {SUGGESTED_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => sendMessage(q)}
              disabled={isTyping}
              className="max-w-full rounded-full border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-left text-[11px] leading-snug text-zinc-300 transition hover:border-emerald-500/40 hover:text-emerald-300 disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="팩트체크 질문…"
            className="flex-1 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500/50 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || isTyping}
            className="inline-flex items-center justify-center rounded-lg bg-zinc-800 px-3 text-zinc-200 transition hover:bg-zinc-700 disabled:opacity-40"
            aria-label="전송"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </aside>
  );
}

function Bubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[92%] rounded-2xl px-3 py-2 text-sm leading-relaxed break-keep ${
          isUser
            ? "rounded-tr-sm bg-zinc-800 text-zinc-100"
            : "rounded-tl-sm bg-zinc-900 text-zinc-300"
        }`}
      >
        <div className="mb-1 flex items-center gap-1 text-[10px] uppercase tracking-wider text-zinc-500">
          {isUser ? (
            <>
              <User className="h-3 w-3" /> You
            </>
          ) : (
            <>
              <Bot className="h-3 w-3" /> T-Bot
            </>
          )}
        </div>
        <p className="whitespace-pre-wrap break-keep">{message.content}</p>
      </div>
    </div>
  );
}
