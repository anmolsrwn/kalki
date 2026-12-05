"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import MetaMaskButton from "@/components/MetaMaskButton";
import NotarizationButton from "@/components/NotarizationButton";
import HelpBot from "@/components/HelpBot";

export default function MusicPage() {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [prompt, setPrompt] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const openRiffusion = () => {
    window.open("https://www.riffusionai.com/en/create", "_blank", "noopener,noreferrer");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith("audio/")) {
      setUploadedFile(file);
      setAudioBlob(file);
      const url = URL.createObjectURL(file);
      setAudioUrl(url);
      // Extract filename as prompt
      setPrompt(file.name.replace(/\.[^/.]+$/, ""));
    } else {
      alert("Please upload a valid audio file (MP3, WAV, etc.)");
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-900 via-black to-gray-900">
      {/* Header */}
      <header className="bg-gray-800/50 backdrop-blur-sm border-b border-gray-700 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <Link href="/" className="text-2xl font-bold text-white hover:text-purple-400 transition-colors">
              AI Generator
            </Link>
            <nav className="hidden md:flex items-center space-x-4">
              <Link href="/chat" className="text-gray-300 hover:text-white transition-colors">
                Chat
              </Link>
              <Link href="/image" className="text-gray-300 hover:text-white transition-colors">
                Image
              </Link>
              <Link href="/music" className="text-purple-400 font-semibold">
                Music
              </Link>
              <Link href="/certificates" className="text-gray-300 hover:text-purple-400 transition-colors">
                Certificates
              </Link>
              <Link href="/marketplace" className="text-gray-300 hover:text-green-400 transition-colors">
                Marketplace
              </Link>
            </nav>
          </div>
          <MetaMaskButton />
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 px-6 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-white mb-2">
              🎵 Text to Music Generator
            </h1>
            <p className="text-gray-400">
              Create music using Riffusion AI and notarize your creations
            </p>
          </div>

          {/* Create Music Button */}
          {!audioUrl && (
            <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-8 mb-6">
              <div className="text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mb-6 mx-auto">
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-white mb-4">
                  Let's Start Creating Music
                </h2>
                <p className="text-gray-400 mb-6">
                  Use Riffusion AI to generate music from text descriptions
                </p>
                <button
                  onClick={openRiffusion}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-4 px-8 rounded-lg transition-all duration-300 transform hover:scale-105 inline-flex items-center space-x-2"
                >
                  <span>🎼 Create Music with AI</span>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </button>
                <p className="text-gray-500 text-sm mt-4">
                  Opens in a new tab • Generate music and download it to upload below
                </p>
              </div>
            </div>
          )}

          {/* Upload Section */}
          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-6 mb-6">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center">
              <svg className="w-6 h-6 mr-2 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              Upload Music File
            </h2>
            
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              onChange={handleFileUpload}
              className="hidden"
            />
            
            <div
              onClick={handleUploadClick}
              className="border-2 border-dashed border-gray-600 hover:border-purple-500 rounded-lg p-8 text-center cursor-pointer transition-colors"
            >
              {!uploadedFile ? (
                <>
                  <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center mb-4 mx-auto">
                    <svg className="w-8 h-8 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <p className="text-white font-semibold mb-2">
                    Click to upload audio file
                  </p>
                  <p className="text-gray-400 text-sm">
                    Supports MP3, WAV, OGG, and other audio formats
                  </p>
                </>
              ) : (
                <>
                  <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mb-4 mx-auto">
                    <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <p className="text-white font-semibold mb-2">
                    ✅ {uploadedFile.name}
                  </p>
                  <p className="text-gray-400 text-sm">
                    Click to upload a different file
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Audio Player and Notarization */}
          {audioUrl && audioBlob && (
            <div className="bg-gray-800/50 backdrop-blur-sm border border-purple-500/50 rounded-2xl p-6 mb-6 animate-fade-in">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-white flex items-center">
                  <span className="text-2xl mr-2">🎵</span>
                  Your Music
                </h2>
              </div>

              {/* Audio Player */}
              <div className="bg-gray-900/50 rounded-lg p-4 mb-4">
                <audio
                  src={audioUrl}
                  controls
                  className="w-full"
                  style={{ filter: 'invert(1) hue-rotate(180deg)' }}
                />
              </div>

              {/* Music Info */}
              <div className="mb-4 p-3 bg-purple-500/10 border border-purple-500/30 rounded-lg">
                <p className="text-purple-300 text-sm">
                  <strong>File:</strong> {uploadedFile?.name || "Uploaded Music"}
                </p>
                <p className="text-purple-300 text-sm mt-1">
                  <strong>Size:</strong> {uploadedFile ? (uploadedFile.size / 1024 / 1024).toFixed(2) + " MB" : "N/A"}
                </p>
              </div>

              {/* Notarization Button */}
              <div className="flex items-center justify-center">
                <NotarizationButton
                  content={audioBlob}
                  prompt={prompt || "Music generated with Riffusion AI"}
                  contentType="music"
                />
              </div>
            </div>
          )}

          {/* Info Section */}
          <div className="bg-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-white mb-3">💡 How It Works:</h3>
            <ul className="space-y-2 text-gray-400 text-sm">
              <li className="flex items-start">
                <span className="text-purple-400 mr-2">1.</span>
                <span>Click "Create Music with AI" to open Riffusion AI in a new tab</span>
              </li>
              <li className="flex items-start">
                <span className="text-purple-400 mr-2">2.</span>
                <span>Generate your music using text prompts in Riffusion</span>
              </li>
              <li className="flex items-start">
                <span className="text-purple-400 mr-2">3.</span>
                <span>Download the generated music file from Riffusion</span>
              </li>
              <li className="flex items-start">
                <span className="text-purple-400 mr-2">4.</span>
                <span>Upload the MP3/audio file using the upload section above</span>
              </li>
              <li className="flex items-start">
                <span className="text-purple-400 mr-2">5.</span>
                <span>Click "Notarize & Protect" to secure your music with blockchain verification</span>
              </li>
              <li className="flex items-start">
                <span className="text-purple-400 mr-2">6.</span>
                <span>Mint your notarized music as an NFT for ownership and monetization</span>
              </li>
            </ul>
            
            <div className="mt-4 p-3 bg-purple-500/10 border border-purple-500/30 rounded-lg">
              <p className="text-purple-300 text-xs">
                <strong>Powered by:</strong> Riffusion AI - Free music generation from text prompts
              </p>
            </div>
          </div>
        </div>
      </div>

      <HelpBot />
    </div>
  );
}
