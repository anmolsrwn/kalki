"use client";

import { useState } from "react";
import Link from "next/link";
import MetaMaskButton from "@/components/MetaMaskButton";
import HelpBot from "@/components/HelpBot";
import { extractCertificateFromImage, verifyChunk } from "@/lib/steganography";

export default function VerifyPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<any>(null);
  const [chunkVerification, setChunkVerification] = useState<any[]>([]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setVerificationResult(null);
      setChunkVerification([]);
    } else {
      alert('Please select a valid image file');
    }
  };

  const handleVerify = async () => {
    if (!selectedFile) {
      alert('Please select an image first');
      return;
    }

    setIsVerifying(true);
    setVerificationResult(null);
    setChunkVerification([]);

    try {
      // Extract and verify certificate
      const result = await extractCertificateFromImage(selectedFile);
      setVerificationResult(result);

      // Verify individual chunks (first 5 for demo)
      const chunkResults = [];
      const maxChunks = Math.min(5, result.metadata.leafHashes.length);
      
      for (let i = 0; i < maxChunks; i++) {
        const chunkResult = await verifyChunk(selectedFile, i);
        chunkResults.push({
          index: i,
          ...chunkResult,
        });
      }
      
      setChunkVerification(chunkResults);
    } catch (error) {
      console.error('Verification error:', error);
      alert('Failed to verify image. This image may not contain an embedded certificate.');
      setVerificationResult({
        verified: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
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
              <Link href="/certificates" className="text-gray-300 hover:text-white transition-colors">
                Certificates
              </Link>
              <Link href="/verify" className="text-purple-400 font-semibold">
                Verify
              </Link>
            </nav>
          </div>
          <MetaMaskButton />
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Verify Steganographic Certificate</h1>
          <p className="text-gray-400">
            Upload an image with embedded certificate to verify its authenticity and integrity
          </p>
        </div>

        {/* Upload Section */}
        <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-8 mb-6">
          <div className="flex flex-col items-center">
            <div className="w-20 h-20 bg-purple-500/20 rounded-full flex items-center justify-center mb-4">
              <svg className="w-10 h-10 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            
            <label className="cursor-pointer bg-purple-600 hover:bg-purple-700 text-white py-3 px-8 rounded-xl font-semibold transition-colors flex items-center space-x-2 mb-4">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>Select Image</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
            </label>

            {selectedFile && (
              <p className="text-sm text-gray-400 mb-4">
                Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(2)} KB)
              </p>
            )}

            {previewUrl && (
              <div className="w-full max-w-2xl mb-4">
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="w-full rounded-lg border border-gray-700"
                />
              </div>
            )}

            <button
              onClick={handleVerify}
              disabled={!selectedFile || isVerifying}
              className="bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white py-3 px-8 rounded-xl font-semibold transition-colors flex items-center space-x-2"
            >
              {isVerifying ? (
                <>
                  <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Verifying...</span>
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Verify Certificate</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Verification Results */}
        {verificationResult && (
          <div className={`bg-gray-800/50 backdrop-blur-sm border rounded-xl p-6 mb-6 ${
            verificationResult.verified 
              ? 'border-green-500/50' 
              : 'border-red-500/50'
          }`}>
            <div className="flex items-center space-x-3 mb-6">
              {verificationResult.verified ? (
                <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              ) : (
                <div className="w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              )}
              <div>
                <h2 className={`text-2xl font-bold ${
                  verificationResult.verified ? 'text-green-400' : 'text-red-400'
                }`}>
                  {verificationResult.verified ? '✅ Certificate Verified' : '❌ Verification Failed'}
                </h2>
                <p className="text-sm text-gray-400">
                  {verificationResult.verified 
                    ? 'This image contains a valid embedded certificate with intact Merkle tree'
                    : 'This image does not contain a valid certificate or has been tampered with'
                  }
                </p>
              </div>
            </div>

            {verificationResult.verified && verificationResult.metadata && (
              <div className="space-y-4">
                {/* Merkle Root */}
                <div className="bg-gray-900/50 rounded-lg p-4">
                  <p className="text-xs text-gray-400 mb-1">Merkle Root Hash</p>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-green-400 font-mono break-all flex-1">
                      {verificationResult.merkleRoot}
                    </p>
                    <button
                      onClick={() => copyToClipboard(verificationResult.merkleRoot)}
                      className="text-green-400 hover:text-green-300 text-xs ml-2"
                    >
                      Copy
                    </button>
                  </div>
                </div>

                {/* Certificate Info */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="bg-gray-900/50 rounded-lg p-4">
                    <p className="text-xs text-gray-400 mb-1">Content Hash</p>
                    <p className="text-xs text-white font-mono break-all">
                      {verificationResult.metadata.certificate.contentHash}
                    </p>
                  </div>
                  <div className="bg-gray-900/50 rounded-lg p-4">
                    <p className="text-xs text-gray-400 mb-1">Wallet Address</p>
                    <p className="text-xs text-white font-mono break-all">
                      {verificationResult.metadata.certificate.walletAddress}
                    </p>
                  </div>
                  <div className="bg-gray-900/50 rounded-lg p-4">
                    <p className="text-xs text-gray-400 mb-1">Timestamp</p>
                    <p className="text-xs text-white">
                      {new Date(verificationResult.metadata.certificate.timestamp).toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-gray-900/50 rounded-lg p-4">
                    <p className="text-xs text-gray-400 mb-1">Image Dimensions</p>
                    <p className="text-xs text-white">
                      {verificationResult.metadata.imageWidth} × {verificationResult.metadata.imageHeight}
                    </p>
                  </div>
                </div>

                {/* Chain of Trust */}
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                  <p className="text-sm font-semibold text-blue-300 mb-2">Chain of Trust Hash</p>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-white font-mono break-all flex-1">
                      {verificationResult.metadata.certificate.chainOfTrustHash}
                    </p>
                    <button
                      onClick={() => copyToClipboard(verificationResult.metadata.certificate.chainOfTrustHash)}
                      className="text-blue-400 hover:text-blue-300 text-xs ml-2"
                    >
                      Copy
                    </button>
                  </div>
                </div>

                {/* Chunk Verification */}
                {chunkVerification.length > 0 && (
                  <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
                    <p className="text-sm font-semibold text-purple-300 mb-3">
                      Individual Chunk Verification (Sample)
                    </p>
                    <div className="space-y-2">
                      {chunkVerification.map((chunk) => (
                        <div
                          key={chunk.index}
                          className="bg-gray-900/50 rounded p-3 flex items-center justify-between"
                        >
                          <div className="flex items-center space-x-3">
                            {chunk.verified ? (
                              <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            ) : (
                              <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            )}
                            <span className="text-sm text-white">Chunk {chunk.index}</span>
                          </div>
                          <span className={`text-xs font-semibold ${
                            chunk.verified ? 'text-green-400' : 'text-red-400'
                          }`}>
                            {chunk.verified ? 'Valid' : 'Invalid'}
                          </span>
                        </div>
                      ))}
                      <p className="text-xs text-gray-400 mt-2">
                        Total chunks in image: {verificationResult.metadata.leafHashes.length}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Info Section */}
        <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/30 rounded-xl p-6">
          <h3 className="text-lg font-bold text-white mb-3">How It Works</h3>
          <div className="space-y-3 text-sm text-gray-300">
            <div className="flex items-start space-x-3">
              <svg className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p>
                <strong className="text-white">LSB Steganography:</strong> Certificate data is embedded into the 
                least significant bits of image pixels, making it invisible to the human eye.
              </p>
            </div>
            <div className="flex items-start space-x-3">
              <svg className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p>
                <strong className="text-white">Merkle Tree:</strong> The image is split into chunks, each with 
                its own hash in a Merkle tree, allowing independent verification of any chunk.
              </p>
            </div>
            <div className="flex items-start space-x-3">
              <svg className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p>
                <strong className="text-white">Tamper Detection:</strong> Any modification to the image or 
                embedded data will cause verification to fail, ensuring integrity.
              </p>
            </div>
          </div>
        </div>
      </div>

      <HelpBot />
    </div>
  );
}
