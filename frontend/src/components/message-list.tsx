import { useRef, useEffect } from "react";
import ChatMessage from "./chat-message";
import TypingIndicator from "./typing";

interface MessageListProps {
  messages: Message[];
  isTyping: boolean;
}
interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export default function MessageList({ messages, isTyping }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  return (
    <div className="messages-area">
      {messages.map((msg) => (
        <ChatMessage key={msg.id} message={msg} />
      ))}

      {isTyping && (
        <div className="message-row assistant">
          <div className="avatar bot-avatar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
            </svg>
          </div>
          <TypingIndicator />
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}