import { useState } from "react";
import { generateId } from "../../utils/helpers";
import { askQuestion, uploadFile } from "../API/API";
import ChatHeader from "../components/chat-header";
import MessageList from "../components/message-list";
import ChatInput from "../components/chat-input";
import UploadPanel from "../components/upload-file";


interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  contextChunk?: string;
  attachment?: {
    name: string;
    size: number;
    status: "uploading" | "success" | "error";
  };
}
export default function ChatbotUI() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: generateId(),
      role: "assistant",
      content: "Hello! I'm your assistant. You can ask me anything or upload a document for RAG-powered answers.",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showUploadPanel, setShowUploadPanel] = useState(false);

  // ── /ask ────────────────────────────────────────────────────────────────────
  const sendMessage = async () => {
    const text = input.trim();
    if (!text || isTyping) return;

    const userMsg: Message = {
      id: generateId(),
      role: "user",
      content: text,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    try {
      const data = await askQuestion(text);
      setMessages((prev) => [
        ...prev,
        {
          id: generateId(),
          role: "assistant",
          content: data.answer,
          timestamp: new Date(),
          contextChunk: data["context chunk"],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: generateId(),
          role: "assistant",
          content: `⚠️ ${err instanceof Error ? err.message : "Something went wrong. Please try again."}`,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  // ── /upload (from paperclip in ChatInput) ───────────────────────────────────
  const handleFileFromInput = async (file: File) => {
    const msgId = generateId();

    // Show a user message with the attachment badge in "uploading" state
    setMessages((prev) => [
      ...prev,
      {
        id: msgId,
        role: "user",
        content: `Uploading "${file.name}" for context…`,
        timestamp: new Date(),
        attachment: { name: file.name, size: file.size, status: "uploading" },
      },
    ]);

    try {
      const data = await uploadFile(file);
      // Update the attachment badge to success
      setMessages((prev) =>
        prev.map((m) =>
          m.id === msgId
            ? { ...m, attachment: { name: file.name, size: file.size, status: "success" } }
            : m
        )
      );
      // Bot confirms
      setMessages((prev) => [
        ...prev,
        {
          id: generateId(),
          role: "assistant",
          content: `"${data.filename}" has been indexed into the vector database. You can now ask questions about it.`,
          timestamp: new Date(),
        },
      ]);
    } catch (err) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === msgId
            ? { ...m, attachment: { name: file.name, size: file.size, status: "error" } }
            : m
        )
      );
      setMessages((prev) => [
        ...prev,
        {
          id: generateId(),
          role: "assistant",
          content: `⚠️ Failed to upload "${file.name}": ${err instanceof Error ? err.message : "Unknown error."}`,
          timestamp: new Date(),
        },
      ]);
    }
  };

  // ── /upload (from dedicated UploadPanel) ────────────────────────────────────
  const handleUploadFromPanel = async (file: File) => {
    await handleFileFromInput(file);
    setShowUploadPanel(false);
  };

  return (
    <div className="chat-shell">
      <ChatHeader
        onUploadToggle={() => setShowUploadPanel((v) => !v)}
        uploadPanelOpen={showUploadPanel}
      />

      {showUploadPanel && (
        <UploadPanel onUpload={handleUploadFromPanel} />
      )}

      <MessageList messages={messages} isTyping={isTyping} />

      <ChatInput
        input={input}
        isTyping={isTyping}
        onChange={setInput}
        onSend={sendMessage}
        onFileSelect={handleFileFromInput}
      />
    </div>
  );
}