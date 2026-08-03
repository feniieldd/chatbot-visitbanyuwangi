"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X, Send, Bot, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useChat } from "@/hooks/use-chat";

interface Message {
  id: string;
  content: string;
  sender: "user" | "bot";
  timestamp: Date;
}

const ChatbotBubble = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const chatMutation = useChat();

  const welcomeMessage = "Halo! Saya dapat membantu Anda menjelajahi destinasi, event, dan info wisata di Banyuwangi.";

  const handleSendMessage = async (content: string) => {
    if (!content.trim() || chatMutation.isPending) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      content: content.trim(),
      sender: "user",
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setMessage("");

    // Call chat mutation
    chatMutation.mutate(
      {
        message: content,
        history: messages.map((msg) => ({
          role: msg.sender === "bot" ? "assistant" : "user",
          content: msg.content,
        })),
      },
      {
        onSuccess: (data) => {
          // Add bot response
          const botMessage: Message = {
            id: (Date.now() + 1).toString(),
            content: data.response,
            sender: "bot",
            timestamp: new Date(),
          };
          setMessages((prev) => [...prev, botMessage]);
        },
        onError: (error) => {
          // Add error message as bot response
          const errorBotMessage: Message = {
            id: (Date.now() + 1).toString(),
            content: "Maaf, sistem sedang dalam perbaikan.",
            sender: "bot",
            timestamp: new Date(),
          };
          setMessages((prev) => [...prev, errorBotMessage]);
        },
      }
    );
  };

  const handleSuggestionClick = (suggestion: string) => {
    handleSendMessage(suggestion);
  };

  // Auto-scroll to bottom when new message arrives
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, chatMutation.isPending]);

  return (
    <>
      {/* Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed bottom-24 right-4 z-50 w-[340px] sm:right-6 sm:w-[380px]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="chatbot-title"
          >
            <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-elevated">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-border bg-primary/5 px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10">
                    <MessageCircle className="h-4 w-4 text-primary" strokeWidth={1.5} aria-hidden="true" />
                  </div>
                  <div>
                    <h3 id="chatbot-title" className="text-sm font-semibold text-foreground">Tanya Kami</h3>
                    <p className="text-xs text-muted-foreground">Asisten Visit Banyuwangi</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  aria-label="Tutup chat"
                  className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <span className="sr-only">Tutup chat</span>
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Chat Area */}
              <div
                className="h-[320px] overflow-y-auto bg-background/50 p-5"
                role="log"
                aria-live="polite"
                aria-atomic="false"
                aria-label="Riwayat percakapan dengan asisten wisata"
              >
                {/* Bot Welcome Message - only show when no messages */}
                {messages.length === 0 && (
                  <>
                    <div className="flex gap-3 mb-2">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10">
                        <MessageCircle className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
                      </div>
                      <div className="max-w-[85%] rounded-2xl rounded-tl-md bg-muted px-4 py-3">
                        <p className="text-sm leading-relaxed text-foreground">{welcomeMessage}</p>
                      </div>
                    </div>

                    {/* Example suggestions */}
                    <div className="mt-5 space-y-2">
                      <p className="text-xs font-medium text-muted-foreground">Coba tanya tentang:</p>
                      <div className="flex flex-wrap gap-2" role="list" aria-label="Saran pertanyaan">
                        {["Kawah Ijen", "Pantai Terbaik", "Festival Lokal"].map((suggestion) => (
                          <button
                            key={suggestion}
                            onClick={() => handleSuggestionClick(suggestion)}
                            aria-label={`Tanya tentang ${suggestion}`}
                            className="rounded-full border border-border bg-card px-3 py-1.5 text-xs text-foreground transition-colors hover:border-primary/30 hover:bg-primary/5"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {/* Messages */}
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-3 ${msg.sender === "user" ? "flex-row-reverse" : ""} mb-2`}
                  >
                    <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                      msg.sender === "bot" ? "bg-primary/10" : "bg-muted"
                    }`}>
                      {msg.sender === "bot" ? (
                        <Bot className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
                      ) : (
                        <User className="h-3.5 w-3.5 text-foreground" strokeWidth={1.5} />
                      )}
                    </div>
                    <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                      msg.sender === "bot"
                        ? "rounded-tl-md bg-muted"
                        : "rounded-tr-md bg-primary text-primary-foreground"
                    }`}>
                      {msg.sender === "bot" ? (
                        <div
                          className="text-sm leading-relaxed prose prose-sm max-w-none [&_a]:text-green-600 [&_a]:underline [&_a]:hover:text-green-700 [&_a]:font-medium"
                          dangerouslySetInnerHTML={{
                            __html: msg.content
                              .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>')
                              .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                              .replace(/\*(.*?)\*/g, '<em>$1</em>')
                              .replace(/\n/g, '<br />')
                          }}
                        />
                      ) : (
                        <p className="text-sm leading-relaxed whitespace-pre-line">{msg.content}</p>
                      )}
                    </div>
                  </motion.div>
                ))}

                {/* Typing Indicator */}
                {chatMutation.isPending && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-3 mb-2"
                  >
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <Bot className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
                    </div>
                    <div className="rounded-2xl rounded-tl-md bg-muted px-4 py-3">
                      <div className="flex gap-1">
                        <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/50 [animation-delay:-0.3s]"></span>
                        <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/50 [animation-delay:-0.15s]"></span>
                        <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/50"></span>
                      </div>
                    </div>
                  </motion.div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="border-t border-border bg-card p-4">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && message.trim()) {
                        handleSendMessage(message);
                      }
                    }}
                    placeholder="Ketik pertanyaan Anda..."
                    aria-label="Ketik pertanyaan untuk asisten wisata"
                    className="flex-1 rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/20"
                  />
                  <Button
                    size="icon"
                    variant="nature"
                    className="h-10 w-10 shrink-0 rounded-xl"
                    disabled={!message.trim() || chatMutation.isPending}
                    onClick={() => handleSendMessage(message)}
                    aria-label="Kirim pesan"
                  >
                    <Send className="h-4 w-4" />
                    <span className="sr-only">Kirim</span>
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Bubble */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Tutup asisten wisata" : "Buka asisten wisata"}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className="fixed bottom-6 right-4 z-50 sm:right-6"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <span className="sr-only">{isOpen ? "Tutup asisten wisata" : "Buka asisten wisata"}</span>
        <div className="group relative">
          {/* Label on hover */}
          <AnimatePresence>
            {!isOpen && (
              <motion.span
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="absolute right-full top-1/2 mr-3 hidden -translate-y-1/2 whitespace-nowrap rounded-lg bg-card px-3 py-1.5 text-xs font-medium text-foreground shadow-card sm:group-hover:block"
              >
                Tanya tentang Banyuwangi
              </motion.span>
            )}
          </AnimatePresence>

          {/* Bubble */}
          <div
            className={`flex h-14 w-14 items-center justify-center rounded-full shadow-elevated transition-all duration-300 ${
              isOpen
                ? "bg-muted text-foreground"
                : "bg-primary text-primary-foreground hover:bg-primary/90"
            }`}
          >
            <AnimatePresence mode="wait">
              {isOpen ? (
                <motion.div
                  key="close"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <X className="h-5 w-5" />
                </motion.div>
              ) : (
                <motion.div
                  key="chat"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <MessageCircle className="h-5 w-5" strokeWidth={1.5} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.button>
    </>
  );
};

export default ChatbotBubble;
