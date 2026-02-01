"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const INITIAL_MESSAGE = {
  role: "assistant",
  content:
    "Hi! I'm your financial coach. Ask me about spending, budgets, or recent transactions.",
};

const MAX_CONTEXT_MESSAGES = 12;

const parseBlocks = (content) => {
  const lines = content.split(/\r?\n/);
  const blocks = [];
  let index = 0;

  const isHeading = (line) => /^#{1,3}\s+/.test(line);
  const isUnordered = (line) => /^[-*]\s+/.test(line);
  const isOrdered = (line) => /^\d+\.\s+/.test(line);

  while (index < lines.length) {
    const rawLine = lines[index];
    const line = rawLine.trimEnd();

    if (!line.trim()) {
      index += 1;
      continue;
    }

    if (isHeading(line)) {
      const level = line.match(/^#+/)?.[0]?.length ?? 1;
      const text = line.replace(/^#{1,3}\s+/, "").trim();
      blocks.push({ type: "heading", level, text });
      index += 1;
      continue;
    }

    if (isUnordered(line)) {
      const items = [];
      while (index < lines.length && isUnordered(lines[index].trim())) {
        items.push(lines[index].trim().replace(/^[-*]\s+/, ""));
        index += 1;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    if (isOrdered(line)) {
      const items = [];
      while (index < lines.length && isOrdered(lines[index].trim())) {
        items.push(lines[index].trim().replace(/^\d+\.\s+/, ""));
        index += 1;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    const paragraphLines = [];
    while (
      index < lines.length &&
      lines[index].trim() &&
      !isHeading(lines[index].trim()) &&
      !isUnordered(lines[index].trim()) &&
      !isOrdered(lines[index].trim())
    ) {
      paragraphLines.push(lines[index].trim());
      index += 1;
    }
    blocks.push({ type: "p", text: paragraphLines.join(" ") });
  }

  return blocks;
};

const renderInline = (text) => {
  const parts = text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={`bold-${idx}`}>{part.slice(2, -2)}</strong>;
    }
    return <span key={`text-${idx}`}>{part}</span>;
  });
};

const renderMessageContent = (content) => {
  const blocks = parseBlocks(content);
  return (
    <div className="space-y-3">
      {blocks.map((block, index) => {
        if (block.type === "heading") {
          const size =
            block.level === 1
              ? "text-base"
              : block.level === 2
              ? "text-sm"
              : "text-sm";
          return (
            <p key={`h-${index}`} className={`${size} font-semibold`}>
              {renderInline(block.text)}
            </p>
          );
        }

        if (block.type === "ul") {
          return (
            <ul key={`ul-${index}`} className="list-disc space-y-1 pl-5">
              {block.items.map((item, itemIndex) => (
                <li key={`ul-${index}-${itemIndex}`} className="leading-relaxed">
                  {renderInline(item)}
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === "ol") {
          return (
            <ol key={`ol-${index}`} className="list-decimal space-y-1 pl-5">
              {block.items.map((item, itemIndex) => (
                <li key={`ol-${index}-${itemIndex}`} className="leading-relaxed">
                  {renderInline(item)}
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={`p-${index}`} className="leading-relaxed">
            {renderInline(block.text)}
          </p>
        );
      })}
    </div>
  );
};

export function FinancialCoachChat() {
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState(null);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const canSend = input.trim().length > 0 && !isSending;
  const trimmedInput = useMemo(() => input.trim(), [input]);

  const sendMessage = async () => {
    if (!trimmedInput || isSending) return;

    const nextMessages = [
      ...messages,
      { role: "user", content: trimmedInput },
    ];

    setMessages(nextMessages);
    setInput("");
    setIsSending(true);
    setError(null);

    try {
      const response = await fetch("/api/coach-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.slice(-MAX_CONTEXT_MESSAGES),
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error || "Unable to reach your coach.");
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: payload.reply || "I couldn't generate a reply just now.",
        },
      ]);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Sorry, something went wrong.";
      setError(message);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Sorry, I ran into an issue while answering. Please try again.",
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Financial Coach</CardTitle>
        <p className="text-sm text-muted-foreground">
          Your AI coach has full account and transaction context.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="h-72 overflow-y-auto rounded-lg border bg-muted/40 p-4">
          <div className="space-y-4">
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={
                  message.role === "assistant"
                    ? "flex w-full justify-start"
                    : "flex w-full justify-end"
                }
              >
                <div
                  className={
                    message.role === "assistant"
                      ? "max-w-[75%] rounded-2xl bg-background px-4 py-3 text-sm shadow"
                      : "max-w-[75%] rounded-2xl bg-primary px-4 py-2 text-sm text-primary-foreground shadow"
                  }
                >
                  {message.role === "assistant"
                    ? renderMessageContent(message.content)
                    : message.content}
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>
        </div>

        <div className="space-y-2">
          <textarea
            className="min-h-[72px] w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            placeholder="Ask about your spending, budget, or savings goals..."
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isSending}
          />
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              Press Enter to send, Shift+Enter for a new line.
            </p>
            <Button onClick={sendMessage} disabled={!canSend}>
              {isSending ? "Thinking..." : "Send"}
            </Button>
          </div>
          {error ? (
            <p className="text-xs text-destructive">{error}</p>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
