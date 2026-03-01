"use client";
import { useState, useRef, useEffect } from "react";
import { conversationsApi } from "@/lib/api";
import { useConversationStore, useProgressStore } from "@/lib/store";
import toast from "react-hot-toast";

const TOPICS = [
  { key: "free", label: "Free Conversation", icon: "🗣️" },
  { key: "business", label: "Business English", icon: "💼" },
  { key: "travel", label: "Travel", icon: "✈️" },
  { key: "interview", label: "Job Interview", icon: "🎓" },
];

const TOPIC_VALUES: Record<string, string> = {
  free: "Free conversation practice",
  business: "Business English — emails, meetings, presentations",
  travel: "Travel & Tourism",
  interview: "Job Interview Preparation",
};

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  correction?: { hasErrors: boolean; corrections: { original: string; corrected: string; explanation: string }[] };
  xpEarned?: number;
  createdAt: Date;
}

export default function ChatPage() {
  const { activeConversationId, messages, isTyping, setActiveConversation, addMessage, setTyping } =
    useConversationStore();
  const addXp = useProgressStore((s) => s.addXp);

  const [input, setInput] = useState("");
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  async function startChat(topicKey: string) {
    setSelectedTopic(topicKey);
    try {
      const res = await conversationsApi.start(TOPIC_VALUES[topicKey]);
      setActiveConversation(res.data.id);
    } catch {
      toast.error("Could not start conversation. Try again.");
    }
  }

  async function sendMessage() {
    const text = input.trim();
    if (!text || !activeConversationId) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text,
      createdAt: new Date(),
    };
    addMessage(userMsg);
    setInput("");
    setTyping(true);

    try {
      const res = await conversationsApi.sendMessage(activeConversationId, text);
      const aiMsg: Message = {
        id: res.data.message.id,
        role: "assistant",
        content: res.data.message.content,
        correction: res.data.correction,
        xpEarned: res.data.xpEarned,
        createdAt: new Date(),
      };
      addMessage(aiMsg);

      if (res.data.xpEarned > 0) {
        addXp(res.data.xpEarned);
        toast.success(`+${res.data.xpEarned} XP`, { icon: "⭐", duration: 1500 });
      }
    } catch {
      toast.error("Could not send message. Try again.");
    } finally {
      setTyping(false);
    }
  }

  // Topic selection screen
  if (!activeConversationId) {
    return (
      <div>
        <h1 className="text-2xl font-bold mb-2">Conversation Practice</h1>
        <p className="text-gray-500 mb-8">Choose a topic to start practicing with Ally, your AI tutor.</p>
        <div className="grid md:grid-cols-2 gap-4">
          {TOPICS.map((t) => (
            <button
              key={t.key}
              onClick={() => startChat(t.key)}
              className="card hover:shadow-md hover:border-brand-200 transition-all text-left group"
            >
              <div className="text-4xl mb-3">{t.icon}</div>
              <h3 className="font-bold text-lg group-hover:text-brand-600 transition-colors">
                {t.label}
              </h3>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)]">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-bold">
            {TOPICS.find((t) => t.key === selectedTopic)?.icon}{" "}
            {TOPICS.find((t) => t.key === selectedTopic)?.label ?? "Conversation"}
          </h1>
          <p className="text-sm text-gray-500">Practicing with Ally</p>
        </div>
        <button
          onClick={() => setActiveConversation("")}
          className="text-sm text-gray-500 hover:text-gray-700 border border-gray-200 rounded-lg px-3 py-1.5"
        >
          New conversation
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 pb-4">
        {messages.length === 0 && (
          <div className="text-center text-gray-400 py-12">
            <p className="text-4xl mb-3">💬</p>
            <p>Start typing to begin your conversation!</p>
          </div>
        )}
        {(messages as Message[]).map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div className={`max-w-[75%] space-y-2`}>
              <div
                className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-brand-600 text-white rounded-br-sm"
                    : "bg-white border border-gray-100 text-gray-900 rounded-bl-sm shadow-sm"
                }`}
              >
                {msg.content}
              </div>
              {msg.correction?.hasErrors && msg.correction.corrections?.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm">
                  <p className="font-semibold text-amber-800 mb-2">✏️ Grammar tip:</p>
                  {msg.correction.corrections.map((c, i) => (
                    <p key={i} className="text-amber-700">
                      <span className="line-through text-red-400">{c.original}</span>
                      {" → "}
                      <span className="font-medium text-green-700">{c.corrected}</span>
                      <br />
                      <span className="text-xs text-gray-500">{c.explanation}</span>
                    </p>
                  ))}
                </div>
              )}
              {msg.xpEarned && msg.xpEarned > 0 && msg.role === "assistant" && (
                <span className="xp-badge text-xs">+{msg.xpEarned} XP</span>
              )}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="flex gap-3 pt-4 border-t border-gray-100">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendMessage()}
          className="flex-1 border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
          placeholder="Type in English... (Enter to send)"
          disabled={isTyping}
        />
        <button
          onClick={sendMessage}
          disabled={!input.trim() || isTyping}
          className="btn-primary py-3 px-5 disabled:opacity-50"
        >
          Send
        </button>
      </div>
    </div>
  );
}
