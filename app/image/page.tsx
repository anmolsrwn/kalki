"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import MetaMaskButton from "@/components/MetaMaskButton";
import NotarizationButton from "@/components/NotarizationButton";
import HelpBot from "@/components/HelpBot";
import PlagiarismChecker from "@/components/PlagiarismChecker";

// Declare Puter types
declare global {
  interface Window {
    puter: {
      auth: {
        isSignedIn: () => boolean;
        signIn: () => Promise<void>;
      };
      ai: {
        txt2img: (
          prompt: string,
          options: { model: string; quality?: string }
        ) => Promise<HTMLImageElement>;
      };
    };
  }
}

export default function ImagePage() {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState<Array<{ dataUrl: string; prompt: string; blob: Blob }>>([]);
  const [quality, setQuality] = useState<"low" | "medium" | "high">("medium");
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [isPlagiarized, setIsPlagiarized] = useState(false);

  // Check authentication status on mount
  useEffect(() => {
    if (typeof window !== "undefined" && window.puter) {
      setIsSignedIn(window.puter.auth.isSignedIn());
    }
  }, []);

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

  const handleSignIn = async () => {
    try {
      await window.puter.auth.signIn();
      setIsSignedIn(true);
    } catch (error) {
      console.error("Sign in failed:", error);
      alert("Failed to sign in. Please try again.");
    }
  };

  const generateImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || loading) return;

    // Check if signed in
    if (!window.puter.auth.isSignedIn()) {
      alert("Please sign in to Puter first to generate images.");
      return;
    }
    
    // Prevent generation if plagiarism detected
    if (isPlagiarized) {
      alert("⚠️ Cannot generate image: Potential plagiarism detected. Please use original content.");
      return;
    }

    const userPrompt = prompt;
    setLoading(true);

    try {
      // Use Puter.js to generate image (using mini model for faster generation)
      const imageElement = await window.puter.ai.txt2img(userPrompt, {
        model: "gpt-image-1-mini",
        quality: quality,
      });

      // Convert image to data URL and blob
      const canvas = document.createElement("canvas");
      canvas.width = imageElement.width;
      canvas.height = imageElement.height;
      const ctx = canvas.getContext("2d");
      ctx?.drawImage(imageElement, 0, 0);
      const dataUrl = canvas.toDataURL();

      // Convert canvas to blob for notarization
      const blob = await new Promise<Blob>((resolve) => {
        canvas.toBlob((b) => {
          if (b) resolve(b);
        }, "image/png");
      });

      setImages((prev) => [{ dataUrl, prompt: userPrompt, blob }, ...prev]);
    } catch (error) {
      console.error("Error generating image:", error);
      alert("Failed to generate image. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const downloadImage = (imageUrl: string, index: number) => {
    const link = document.createElement("a");
    link.href = imageUrl;
    link.download = `generated-image-${index + 1}.png`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      {/* Header */}
      <header className="bg-gray-800/50 backdrop-blur-sm border-b border-gray-700 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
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
            <h1 className="text-2xl font-bold text-white">Image Generator</h1>
            <nav className="hidden md:flex items-center space-x-4 ml-6">
              <Link href="/chat" className="text-gray-300 hover:text-white transition-colors text-sm">
                Chat
              </Link>
              <Link href="/certificates" className="text-gray-300 hover:text-purple-400 transition-colors text-sm">
                Certificates
              </Link>
            </nav>
          </div>
          <div className="flex items-center space-x-4">
            <MetaMaskButton />
            <div className="text-sm text-gray-400">Powered by Puter.js</div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Puter Sign In Notice */}
        {!isSignedIn && (
          <div className="bg-purple-500/10 border border-purple-500/30 rounded-2xl p-6 mb-8">
            <div className="flex items-start space-x-4">
              <svg className="w-6 h-6 text-purple-400 mt-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-purple-300 mb-2">Sign In Required</h3>
                <p className="text-sm text-purple-200 mb-4">
                  Puter.js requires authentication to generate images. Click the button below to sign in with your Puter account (it's free!).
                </p>
                <button
                  onClick={handleSignIn}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center space-x-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                  </svg>
                  <span>Sign In to Puter</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Input Form */}
        <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-6 mb-8">
          <form onSubmit={generateImage} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Describe your image
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="A serene Japanese garden with cherry blossoms..."
                className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors resize-none"
                rows={3}
                disabled={loading}
              />
              
              {/* Plagiarism Checker */}
              {prompt.trim() && (
                <div className={`mt-3 rounded-lg px-4 py-3 border ${
                  isPlagiarized 
                    ? 'bg-red-500/10 border-red-500/50' 
                    : 'bg-gray-900/50 border-gray-700'
                }`}>
                  <PlagiarismChecker text={prompt} onStatusChange={setIsPlagiarized} />
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Quality
              </label>
              <div className="flex space-x-4">
                {(["low", "medium", "high"] as const).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setQuality(q)}
                    className={`px-6 py-2 rounded-lg font-medium transition-all ${
                      quality === q
                        ? "bg-purple-600 text-white"
                        : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                    }`}
                    disabled={loading}
                  >
                    {q.charAt(0).toUpperCase() + q.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !prompt.trim() || !isSignedIn || isPlagiarized}
              className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white px-6 py-4 rounded-xl font-semibold transition-colors flex items-center justify-center space-x-2"
              title={isPlagiarized ? "Cannot generate: Plagiarism detected" : ""}
            >
              {loading ? (
                <>
                  <svg
                    className="animate-spin h-5 w-5"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  <span>Generate Image</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Generated Images Gallery */}
        {images.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-white mb-6">
              Generated Images
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {images.map((imageData, index) => (
                <div
                  key={index}
                  className="group relative bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl overflow-hidden hover:border-purple-500 transition-all"
                >
                  <img
                    src={imageData.dataUrl}
                    alt={`Generated ${index + 1}`}
                    className="w-full h-auto"
                  />
                  <div className="p-4 space-y-2">
                    <p className="text-sm text-gray-400 line-clamp-2">
                      Prompt: {imageData.prompt}
                    </p>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => downloadImage(imageData.dataUrl, index)}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold text-sm transition-colors flex items-center justify-center space-x-2"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                          />
                        </svg>
                        <span>Download</span>
                      </button>
                    </div>
                    <NotarizationButton
                      content={imageData.blob}
                      contentType="image"
                      modelName="gpt-image-1-mini"
                      prompt={imageData.prompt}
                      includePrompt={false}
                      walletAddress={walletAddress}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {images.length === 0 && !loading && (
          <div className="text-center text-gray-500 mt-20">
            <div className="w-20 h-20 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-10 h-10 text-purple-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
            <p className="text-xl">No images generated yet</p>
            <p className="text-sm mt-2">
              Enter a description above to create your first image
            </p>
          </div>
        )}
      </div>
      
      <HelpBot />
    </div>
  );
}
