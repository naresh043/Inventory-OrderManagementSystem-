import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  Bot,
  Send,
  Sparkles,
  Trash2,
  Copy,
  Check,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

import useAuth from "../../hooks/useAuth";
import { useAskAiAssistantMutation } from "../../store/slices/apiSlice";
import { AI_STARTER_PROMPTS, ROLE_META } from "../../utils/constants";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import Avatar from "../../components/ui/Avatar";
import { RoleBadge } from "../../components/ui/Badge";
import { cn } from "../../utils/cn";

/**
 * Lightweight safe text formatter for bold/bullet/code snippets (zero dangerouslySetInnerHTML)
 */
function FormattedMessage({ text }) {
  const lines = String(text || "").split("\n");

  const renderInline = (line) => {
    const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
    return parts.map((part, idx) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={idx} className="font-semibold">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
        return (
          <em key={idx} className="italic opacity-75 text-xs">
            {part.slice(1, -1)}
          </em>
        );
      }
      if (part.startsWith("`") && part.endsWith("`")) {
        return (
          <code
            key={idx}
            className="rounded bg-black/[0.06] px-1.5 py-0.5 font-mono text-[12px]"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  };

  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1.5" />;
        if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="mt-2 h-1.5 w-1.5 rounded-full bg-brand-500 shrink-0" />
              <span>{renderInline(trimmed.slice(2))}</span>
            </div>
          );
        }
        return <p key={i}>{renderInline(line)}</p>;
      })}
    </div>
  );
}

export default function AiAssistantPage() {
  const { user } = useAuth();
  const role = user?.role || "viewer";
  const meta = ROLE_META[role] || ROLE_META.viewer;
  const starters = AI_STARTER_PROMPTS[role] || AI_STARTER_PROMPTS.viewer;

  const [askAi, { isLoading }] = useAskAiAssistantMutation();
  const [input, setInput] = useState("");
  const [copiedId, setCopiedId] = useState(null);
  const [messages, setMessages] = useState(() => [
    {
      id: "welcome",
      sender: "ai",
      text: `Hello ${user?.name?.split(" ")[0] || "there"}! I'm your **StockPulse AI Copilot**, powered by Gemini 2.5 Flash. My answers are strictly scoped to your **${meta.label}** permissions. Ask me about workflows, reorder strategy, order handling, or audit logging.`,
    },
  ]);

  const scrollEndRef = useRef(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const sendMessage = async (promptText) => {
    const trimmed = (promptText ?? input).trim();
    if (!trimmed || isLoading) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    try {
      const res = await askAi(trimmed).unwrap();
      const reply = res?.data?.reply || "No response received from AI assistant.";
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, sender: "ai", text: reply },
      ]);
    } catch (err) {
      const errMsg =
        err?.data?.message ||
        "Unable to reach AI service. Ensure the backend is running with a valid GEMINI_API_KEY.";
      setMessages((prev) => [
        ...prev,
        { id: `e-${Date.now()}`, sender: "error", text: errMsg },
      ]);
      toast.error("AI request failed");
    }
  };

  const handleCopy = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      toast.error("Copy failed");
    }
  };

  const handleClear = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: "ai",
        text: `Thread cleared. Ready for your next **${meta.label}** operations question!`,
      },
    ]);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Gemini 2.5 Flash Intelligence"
        title="AI Operations Copilot"
        subtitle="Role-aware assistant for inventory guidance, fulfillment workflows, and stock audit practices."
        actions={
          <div className="flex items-center gap-2">
            <RoleBadge role={role} />
            <Button
              variant="outline"
              size="sm"
              leftIcon={Trash2}
              onClick={handleClear}
            >
              Clear Chat
            </Button>
          </div>
        }
      />

      <div className="grid lg:grid-cols-4 gap-5 items-start">
        {/* Chat Panel */}
        <div className="lg:col-span-3 flex flex-col h-[calc(100vh-235px)] min-h-[500px] overflow-hidden rounded-3xl border border-line bg-white shadow-[var(--shadow-card)]">
          {/* Dark Top Header Strip */}
          <div className="flex items-center justify-between bg-pine-900 px-5 py-3.5 text-white shrink-0">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-700 text-pine-950 shadow-sm">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-display font-bold">StockPulse Copilot</p>
                <p className="flex items-center gap-1.5 text-[11px] text-white/60">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  RBAC-enforced Gemini session
                </p>
              </div>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium text-white/75">
              <ShieldCheck className="h-3.5 w-3.5 text-brand-300" />
              {meta.shortLabel} Scope
            </span>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto custom-scroll px-5 py-5 space-y-4 bg-canvas/55">
            {messages.map((msg) => {
              const isUser = msg.sender === "user";
              const isError = msg.sender === "error";

              return (
                <div
                  key={msg.id}
                  className={cn(
                    "flex items-start gap-3",
                    isUser ? "justify-end" : "justify-start"
                  )}
                >
                  {!isUser && (
                    <div
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border",
                        isError
                          ? "bg-rose-50 text-rose-600 border-rose-200"
                          : "bg-pine-900 text-brand-300 border-pine-800"
                      )}
                    >
                      {isError ? (
                        <AlertCircle className="h-4 w-4" />
                      ) : (
                        <Sparkles className="h-4 w-4" />
                      )}
                    </div>
                  )}

                  <div
                    className={cn(
                      "group relative max-w-[82%] rounded-2xl px-4 py-3 shadow-sm",
                      isUser
                        ? "bg-pine-900 text-white rounded-tr-sm"
                        : isError
                        ? "bg-rose-50 text-rose-800 border border-rose-200 rounded-tl-sm"
                        : "bg-white text-ink border border-line rounded-tl-sm"
                    )}
                  >
                    <FormattedMessage text={msg.text} />

                    {!isUser && !isError && (
                      <button
                        type="button"
                        onClick={() => handleCopy(msg.id, msg.text)}
                        className="mt-2 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-ink-subtle hover:bg-surface-subtle hover:text-ink transition"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-600" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            Copy
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {isUser && <Avatar name={user?.name} role={role} size="sm" />}
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-pine-900 text-brand-300">
                  <Sparkles className="h-4 w-4 animate-pulse" />
                </div>
                <div className="rounded-2xl rounded-tl-sm border border-line bg-white px-4 py-3.5 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-brand-500 animate-bounce [animation-delay:-0.2s]" />
                  <span className="h-2 w-2 rounded-full bg-brand-500 animate-bounce [animation-delay:-0.1s]" />
                  <span className="h-2 w-2 rounded-full bg-brand-500 animate-bounce" />
                </div>
              </div>
            )}
            <div ref={scrollEndRef} />
          </div>

          {/* Input Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="border-t border-line bg-white p-3.5 shrink-0"
          >
            <div className="flex items-center gap-2.5">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Ask anything for your ${meta.shortLabel} workflow...`}
                disabled={isLoading}
                className="h-11 flex-1 rounded-xl border border-line bg-surface-subtle/60 px-4 text-sm text-ink placeholder:text-ink-subtle focus:border-brand-500 focus:bg-white focus:ring-3 focus:ring-brand-500/15 focus:outline-none transition"
              />
              <Button
                type="submit"
                size="lg"
                loading={isLoading}
                disabled={!input.trim()}
                rightIcon={Send}
              >
                Send
              </Button>
            </div>
          </form>
        </div>

        {/* Starter Prompts Sidebar */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-white p-5 shadow-[var(--shadow-card)]">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-brand-700 mb-3">
              Suggested Prompts
            </p>
            <div className="space-y-2">
              {starters.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={isLoading}
                  onClick={() => sendMessage(prompt)}
                  className="w-full rounded-xl border border-line bg-surface-subtle/60 px-3.5 py-2.5 text-left text-xs font-medium text-ink-secondary hover:border-brand-400 hover:bg-brand-50/70 hover:text-brand-800 transition disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-brand-200/80 bg-brand-50/60 p-4 text-xs text-brand-900 leading-relaxed">
            <p className="font-semibold flex items-center gap-1.5 mb-1">
              <ShieldCheck className="h-4 w-4 text-brand-700" />
              Role Guardrails Active
            </p>
            <p className="text-brand-800/80">
              Your JWT role (<span className="font-mono font-semibold">{role}</span>) is verified on the server before querying Gemini.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
