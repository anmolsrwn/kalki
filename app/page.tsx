"use client";

import Link from "next/link";
import MetaMaskButton from "@/components/MetaMaskButton";
import HelpBot from "@/components/HelpBot";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-900 via-black to-gray-900">
      {/* Header with MetaMask */}
      <header className="bg-gray-800/50 backdrop-blur-sm border-b border-gray-700 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <h1 className="text-2xl font-bold text-white">AI Generator</h1>
            <nav className="hidden md:flex items-center space-x-4">
              <Link href="/chat" className="text-gray-300 hover:text-white transition-colors">
                Chat
              </Link>
              <Link href="/image" className="text-gray-300 hover:text-white transition-colors">
                Image
              </Link>
              <Link href="/music" className="text-gray-300 hover:text-white transition-colors">
                Music
              </Link>
              <Link href="/certificates" className="text-gray-300 hover:text-purple-400 transition-colors">
                Certificates
              </Link>
              <Link href="/verify" className="text-gray-300 hover:text-green-400 transition-colors">
                Verify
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
      <div className="flex-1 flex items-center justify-center px-6">
        <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">
            AI Generator
          </h1>
          <p className="text-xl text-gray-400">
            Choose your generation mode
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Text Generation Card */}
          <Link href="/chat">
            <div className="group relative bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-8 hover:border-blue-500 transition-all duration-300 cursor-pointer hover:scale-105 hover:bg-gray-800/70">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              
              <div className="relative z-10">
                <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mb-6 group-hover:bg-blue-500/30 transition-colors">
                  <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                  </svg>
                </div>
                
                <h2 className="text-2xl font-bold text-white mb-3">
                  Text Generation
                </h2>
                <p className="text-gray-400 mb-4">
                  Chat with Gemini AI to generate text, get answers, and have conversations
                </p>
                
                <div className="flex items-center text-blue-400 font-semibold">
                  Start Chatting
                  <svg className="w-5 h-5 ml-2 group-hover:translate-x-2 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </div>
              </div>
            </div>
          </Link>

          {/* Text to Image Card */}
          <Link href="/image">
            <div className="group relative bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-8 hover:border-purple-500 transition-all duration-300 cursor-pointer hover:scale-105 hover:bg-gray-800/70">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              
              <div className="relative z-10">
                <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center mb-6 group-hover:bg-purple-500/30 transition-colors">
                  <svg className="w-8 h-8 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                
                <h2 className="text-2xl font-bold text-white mb-3">
                  Text to Image
                </h2>
                <p className="text-gray-400 mb-4">
                  Generate stunning images from text descriptions using Puter.js AI
                </p>
                
                <div className="flex items-center text-purple-400 font-semibold">
                  Create Images
                  <svg className="w-5 h-5 ml-2 group-hover:translate-x-2 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </div>
              </div>
            </div>
          </Link>

          {/* Text to Music Card */}
          <Link href="/music">
            <div className="group relative bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-8 hover:border-pink-500 transition-all duration-300 cursor-pointer hover:scale-105 hover:bg-gray-800/70">
              <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 to-orange-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              
              <div className="relative z-10">
                <div className="w-16 h-16 bg-pink-500/20 rounded-full flex items-center justify-center mb-6 group-hover:bg-pink-500/30 transition-colors">
                  <svg className="w-8 h-8 text-pink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                  </svg>
                </div>
                
                <h2 className="text-2xl font-bold text-white mb-3">
                  Text to Music
                </h2>
                <p className="text-gray-400 mb-4">
                  Generate music from text descriptions using Meta's MusicGen AI
                </p>
                
                <div className="flex items-center text-pink-400 font-semibold">
                  Create Music
                  <svg className="w-5 h-5 ml-2 group-hover:translate-x-2 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </div>
              </div>
            </div>
          </Link>
        </div>

        <div className="mt-12 text-center">
          <p className="text-gray-500 text-sm">
            Powered by TEAM KALKI
          </p>
        </div>
      </div>
    </div>
      
    <HelpBot />
  </div>
  );
}
