"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import MetaMaskButton from "@/components/MetaMaskButton";
import NotarizationButton from "@/components/NotarizationButton";
import HelpBot from "@/components/HelpBot";
import PlagiarismChecker from "@/components/PlagiarismChecker";

interface Message {
  role: "user" | "assistant";
  content: string;
  prompt?: string;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [isPlagiarized, setIsPlagiarized] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Get wallet address from localStorage
    const address = localStorage.getItem("walletAddress") || "";
    setWalletAddress(address);

    // Listen for wallet changes
    const handleStorageChange = () => {
      setWalletAddress(localStorage.getItem("walletAddress") || "");
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    
    // Prevent submission if plagiarism detected
    if (isPlagiarized) {
      alert("⚠️ Cannot send message: Potential plagiarism detected. Please use original content.");
      return;
    }

    const userPrompt = input;
    const userMessage: Message = { role: "user", content: userPrompt };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/openrouter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          model: "openai/gpt-oss-20b:free",
          messages: [...messages, userMessage].map(m => ({
            role: m.role === "user" ? "user" : "assistant",
            content: m.content
          }))
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! status: ${res.status}`);
      }

      const data = await res.json();
      const assistantMessage: Message = { 
        role: "assistant", 
        content: data.text || data.message || "No response received",
        prompt: userPrompt // Store the prompt that generated this response
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Error:", error);
      const errorMessage: Message = {
        role: "assistant",
        content: "Sorry, I encountered an error. Please try again.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 flex flex-col">
      {/* Header */}
      <header className="bg-gray-800/50 backdrop-blur-sm border-b border-gray-700 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link
              href="/"
              className="text-gray-400 hover:text-white transition-colors"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
            </Link>
            <h1 className="text-2xl font-bold text-white">AI Chat</h1>
            <nav className="hidden md:flex items-center space-x-4 ml-6">
              <Link href="/image" className="text-gray-300 hover:text-white transition-colors text-sm">
                Image
              </Link>
              <Link href="/certificates" className="text-gray-300 hover:text-purple-400 transition-colors text-sm">
                Certificates
              </Link>
            </nav>
          </div>
          <div className="flex items-center space-x-4">
            <MetaMaskButton />
            <div className="text-sm text-gray-400">
              Powered by OpenRouter
            </div>
          </div>
        </div>
      </header>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {messages.length === 0 && (
            <div className="text-center text-gray-500 mt-20">
              <div className="w-20 h-20 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-10 h-10 text-blue-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                  />
                </svg>
              </div>
              <p className="text-xl">Start a conversation</p>
              <p className="text-sm mt-2">Ask me anything!</p>
            </div>
          )}

          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex flex-col ${
                message.role === "user" ? "items-end" : "items-start"
              }`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-6 py-4 ${
                  message.role === "user"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-800 text-gray-100 border border-gray-700"
                }`}
              >
                <p className="whitespace-pre-wrap break-words">{message.content}</p>
              </div>
              
              {/* Notarization button for AI responses */}
              {message.role === "assistant" && (
                <div className="mt-2">
                  <NotarizationButton
                    content={message.content}
                    contentType="text"
                    modelName="openai/gpt-oss-20b:free"
                    prompt={message.prompt}
                    includePrompt={false}
                    walletAddress={walletAddress}
                  />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-gray-800 border border-gray-700 rounded-2xl px-6 py-4">
                <div className="flex space-x-2">
                  <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-100"></div>
                  <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-200"></div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Form */}
      <div className="bg-gray-800/50 backdrop-blur-sm border-t border-gray-700 px-6 py-4">
        <div className="max-w-4xl mx-auto">
          {/* Plagiarism Checker */}
          {input.trim() && (
            <div className={`mb-3 rounded-lg px-4 py-3 border ${
              isPlagiarized 
                ? 'bg-red-500/10 border-red-500/50' 
                : 'bg-gray-900/50 border-gray-700'
            }`}>
              <PlagiarismChecker text={input} onStatusChange={setIsPlagiarized} />
            </div>
          )}
          
          <form
            onSubmit={sendMessage}
            className="flex space-x-4"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 bg-gray-900 border border-gray-700 rounded-xl px-6 py-4 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim() || isPlagiarized}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white px-8 py-4 rounded-xl font-semibold transition-colors"
              title={isPlagiarized ? "Cannot send: Plagiarism detected" : ""}
            >
              {loading ? "Sending..." : "Send"}
            </button>
          </form>
        </div>
      </div>
      
      <HelpBot />
    </div>
  );
}
