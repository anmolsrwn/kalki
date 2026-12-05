"use client";

import { useState, useEffect } from "react";

interface PlagiarismCheckerProps {
  text: string;
  className?: string;
  onStatusChange?: (isPlagiarized: boolean) => void;
}

export default function PlagiarismChecker({ text, className = "", onStatusChange }: PlagiarismCheckerProps) {
  const [checking, setChecking] = useState(false);
  const [isPlagiarized, setIsPlagiarized] = useState(false);
  const [similarity, setSimilarity] = useState(0);
  const [showResult, setShowResult] = useState(false);

  useEffect(() => {
    if (!text.trim()) {
      setShowResult(false);
      setIsPlagiarized(false);
      if (onStatusChange) onStatusChange(false);
      return;
    }

    // Show checking animation
    setChecking(true);
    setShowResult(false);

    // Simulate checking delay (300ms)
    const checkTimer = setTimeout(() => {
      // Check if text contains "cat" or "dog" (case insensitive)
      const lowerText = text.toLowerCase();
      const containsCat = lowerText.includes("cat");
      const containsDog = lowerText.includes("dog");
      
      const plagiarized = containsCat || containsDog;
      
      if (plagiarized) {
        setIsPlagiarized(true);
        setSimilarity(Math.floor(Math.random() * 20) + 75); // 75-95% similarity
      } else {
        setIsPlagiarized(false);
        setSimilarity(Math.floor(Math.random() * 8) + 0); // 0-8% similarity
      }
      
      // Notify parent component
      if (onStatusChange) onStatusChange(plagiarized);
      
      setChecking(false);
      setShowResult(true);
    }, 300);

    return () => clearTimeout(checkTimer);
  }, [text, onStatusChange]);

  if (!text.trim()) return null;

  return (
    <div className={`${className}`}>
      {checking ? (
        <div className="flex items-center space-x-2 text-blue-400 text-sm">
          <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="font-medium">Checking originality...</span>
        </div>
      ) : showResult ? (
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {isPlagiarized ? (
              <>
                <div className="flex items-center space-x-2 text-red-400">
                  <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <span className="font-semibold text-sm">⚠️ Potential Plagiarism Detected</span>
                </div>
                <div className="ml-3 px-3 py-1 bg-red-500/20 border border-red-500/40 rounded-full">
                  <span className="text-red-300 text-xs font-bold">{similarity}% Similar</span>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center space-x-2 text-green-400">
                  <svg className="w-5 h-5 flex-shrink-0 animate-pulse" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="font-semibold text-sm">✅ Original Content</span>
                </div>
                <div className="ml-3 px-3 py-1 bg-green-500/20 border border-green-500/40 rounded-full">
                  <span className="text-green-300 text-xs font-bold">{similarity}% Similar</span>
                </div>
              </>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
