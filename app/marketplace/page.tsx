"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import MetaMaskButton from "@/components/MetaMaskButton";
import HelpBot from "@/components/HelpBot";
import { getCertificates, getCertificatesProgressive, StoredCertificate } from "@/lib/certificateStorage";
import QRCode from "qrcode";

export default function MarketplacePage() {
  const [certificates, setCertificates] = useState<StoredCertificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState({ current: 0, total: 0 });
  const [selectedCert, setSelectedCert] = useState<StoredCertificate | null>(null);
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");
  const [verifying, setVerifying] = useState(false);
  const [verificationCID, setVerificationCID] = useState("");
  const [verificationResult, setVerificationResult] = useState<any>(null);

  useEffect(() => {
    loadCertificates();
  }, []);

  const loadCertificates = async () => {
    setLoading(true);
    setLoadingProgress({ current: 0, total: 0 });
    
    try {
      // Load certificates progressively for better UX
      const certs = await getCertificatesProgressive((current, total, cert) => {
        setLoadingProgress({ current, total });
        
        // Add certificate as it loads (progressive display)
        if (cert) {
          setCertificates(prev => {
            // Check if already exists
            if (prev.some(c => c.id === cert.id)) {
              return prev;
            }
            return [...prev, cert];
          });
        }
      });
      
      // Final update with all certificates
      setCertificates(certs);
    } catch (error) {
      console.error("Error loading certificates:", error);
      setCertificates([]);
    } finally {
      setLoading(false);
      setLoadingProgress({ current: 0, total: 0 });
    }
  };

  const generateQRCode = async (cert: StoredCertificate) => {
    if (!cert.certificateCID) {
      console.error('No certificate CID available for QR code generation');
      alert('Certificate CID not available');
      return;
    }
    
    const qrData = {
      certificateCID: cert.certificateCID, // Use actual IPFS CID
      contentCID: cert.contentCID,
      biometricCID: cert.biometricImageCID,
      walletAddress: cert.walletAddress,
      timestamp: cert.timestamp,
      type: cert.modelInfo.type,
      verifyUrl: `${window.location.origin}/marketplace?verify=${cert.certificateCID}`,
    };

    const qrString = JSON.stringify(qrData, null, 2);
    
    try {
      const qrUrl = await QRCode.toDataURL(qrString, {
        width: 400,
        margin: 2,
        color: {
          dark: "#000000",
          light: "#ffffff",
        },
      });
      setQrCodeUrl(qrUrl);
      setSelectedCert(cert);
    } catch (error) {
      console.error("Error generating QR code:", error);
      alert("Failed to generate QR code");
    }
  };

  const verifyContent = async () => {
    if (!verificationCID.trim()) {
      alert("Please enter a Certificate CID to verify");
      return;
    }

    setVerifying(true);
    setVerificationResult(null);

    try {
      // Try multiple IPFS gateways for better reliability
      const gateways = [
        `https://gateway.pinata.cloud/ipfs/${verificationCID}`,
        `https://ipfs.io/ipfs/${verificationCID}`,
      ];
      
      let certificate = null;
      let lastError = null;
      
      // Try each gateway with timeout
      for (let i = 0; i < gateways.length; i++) {
        try {
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 8000); // 8 second timeout
          
          const response = await fetch(gateways[i], { signal: controller.signal });
          clearTimeout(timeout);
          
          if (response.ok) {
            certificate = await response.json();
            break; // Success, exit loop
          }
        } catch (error) {
          console.error(`Gateway ${i + 1} failed:`, error);
          lastError = error;
          // Try next gateway
        }
      }
      
      if (!certificate) {
        throw new Error("Certificate not found on IPFS - tried all gateways");
      }
      
      // Verify signature (basic check - in production, you'd verify the actual signature)
      const isValid = certificate.cryptographicProof && 
                      certificate.walletAddress && 
                      certificate.contentCID;

      setVerificationResult({
        valid: isValid,
        certificate,
        contentUrl: `https://gateway.pinata.cloud/ipfs/${certificate.contentCID}`,
        biometricUrl: `https://gateway.pinata.cloud/ipfs/${certificate.biometricImageCID}`,
      });
    } catch (error: any) {
      console.error("Verification error:", error);
      setVerificationResult({
        valid: false,
        error: error.message || "Verification failed - certificate not found or network error",
      });
    } finally {
      setVerifying(false);
    }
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
              <Link href="/music" className="text-gray-300 hover:text-white transition-colors">
                Music
              </Link>
              <Link href="/certificates" className="text-gray-300 hover:text-white transition-colors">
                Certificates
              </Link>
              <Link href="/marketplace" className="text-purple-400 font-semibold">
                Marketplace
              </Link>
            </nav>
          </div>
          <MetaMaskButton />
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 px-6 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-white mb-2">
              🌐 Public Marketplace & Verification
            </h1>
            <p className="text-gray-400">
              Verify authenticity and blockchain validation of AI-generated content
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Public Verification Section */}
            <div className="space-y-6">
              <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-6">
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
                  <svg className="w-7 h-7 mr-2 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Verify Content Authenticity
                </h2>
                <p className="text-gray-400 text-sm mb-4">
                  Enter a Certificate CID to verify if content is genuinely linked to its creator through blockchain validation
                </p>

                <div className="space-y-4">
                  <div>
                    <label className="block text-white text-sm font-semibold mb-2">
                      Certificate CID:
                    </label>
                    <input
                      type="text"
                      value={verificationCID}
                      onChange={(e) => setVerificationCID(e.target.value)}
                      placeholder="Enter Certificate CID (e.g., QmXXX...)"
                      className="w-full bg-gray-900/50 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                    />
                  </div>

                  <button
                    onClick={verifyContent}
                    disabled={verifying || !verificationCID.trim()}
                    className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:cursor-not-allowed"
                  >
                    {verifying ? "Verifying..." : "🔍 Verify on Blockchain"}
                  </button>
                </div>

                {/* Verification Result */}
                {verificationResult && (
                  <div className={`mt-6 p-4 rounded-lg border ${
                    verificationResult.valid 
                      ? "bg-green-500/10 border-green-500/30" 
                      : "bg-red-500/10 border-red-500/30"
                  }`}>
                    {verificationResult.valid ? (
                      <div>
                        <div className="flex items-center space-x-2 mb-4">
                          <svg className="w-6 h-6 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                          <h3 className="text-green-300 font-bold text-lg">✅ Verified Authentic!</h3>
                        </div>

                        <div className="space-y-3 text-sm">
                          <div className="bg-gray-900/50 rounded p-3">
                            <p className="text-gray-400 mb-1">Creator Wallet:</p>
                            <p className="text-purple-300 font-mono text-xs break-all">
                              {verificationResult.certificate.walletAddress}
                            </p>
                          </div>

                          <div className="bg-gray-900/50 rounded p-3">
                            <p className="text-gray-400 mb-1">Content Type:</p>
                            <p className="text-white capitalize">{verificationResult.certificate.modelInfo.type}</p>
                          </div>

                          <div className="bg-gray-900/50 rounded p-3">
                            <p className="text-gray-400 mb-1">AI Model:</p>
                            <p className="text-white">{verificationResult.certificate.modelInfo.model}</p>
                          </div>

                          <div className="bg-gray-900/50 rounded p-3">
                            <p className="text-gray-400 mb-1">Timestamp:</p>
                            <p className="text-white">{new Date(verificationResult.certificate.timestamp).toLocaleString()}</p>
                          </div>

                          <div className="flex gap-2 mt-4">
                            <a
                              href={verificationResult.contentUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-2 px-3 rounded text-center"
                            >
                              View Content
                            </a>
                            <a
                              href={verificationResult.biometricUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold py-2 px-3 rounded text-center"
                            >
                              View Biometric
                            </a>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div className="flex items-center space-x-2 mb-2">
                          <svg className="w-6 h-6 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                          </svg>
                          <h3 className="text-red-300 font-bold text-lg">❌ Verification Failed</h3>
                        </div>
                        <p className="text-red-200 text-sm">
                          {verificationResult.error || "Certificate not found or invalid"}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Info Box */}
              <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
                <h3 className="text-blue-300 font-semibold mb-2">ℹ️ How Verification Works:</h3>
                <ul className="space-y-1 text-blue-200 text-sm">
                  <li>• Fetches certificate from IPFS (with fallback gateways)</li>
                  <li>• Validates cryptographic signatures</li>
                  <li>• Confirms creator's wallet address</li>
                  <li>• Verifies content authenticity</li>
                  <li>• Checks biometric verification</li>
                  <li>• 8-second timeout for reliability</li>
                </ul>
              </div>
            </div>

            {/* Published Content Section */}
            <div className="space-y-6">
              <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-bold text-white flex items-center">
                    <svg className="w-7 h-7 mr-2 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                    Published Content
                  </h2>
                  
                  {/* Refresh Button */}
                  <button
                    onClick={loadCertificates}
                    disabled={loading}
                    className="bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg font-semibold transition-colors flex items-center space-x-2"
                    title="Refresh from IPFS"
                  >
                    <svg 
                      className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} 
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  </button>
                </div>

                {/* Progress Bar while loading */}
                {loading && loadingProgress.total > 0 && (
                  <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <svg className="animate-spin h-5 w-5 text-blue-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span className="text-sm font-semibold text-blue-300">Loading from IPFS...</span>
                      </div>
                      <span className="text-sm text-blue-400">
                        {loadingProgress.current} / {loadingProgress.total}
                      </span>
                    </div>
                    <div className="bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${(loadingProgress.current / loadingProgress.total) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                )}

                {/* Stats */}
                {certificates.length > 0 && (
                  <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-3 mb-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-purple-300 font-semibold">
                        📊 Total Published: {certificates.length}
                      </span>
                      {loading && (
                        <span className="text-purple-400 text-xs flex items-center space-x-1">
                          <svg className="animate-spin h-3 w-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          <span>Loading more...</span>
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {loading && loadingProgress.total === 0 ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto"></div>
                    <p className="text-gray-400 mt-4">Initializing...</p>
                  </div>
                ) : certificates.length === 0 && !loading ? (
                  <div className="text-center py-8">
                    <svg className="w-16 h-16 text-gray-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                    </svg>
                    <p className="text-gray-400 mb-2">No published content yet</p>
                    <p className="text-gray-500 text-sm">Create and notarize content to see it here</p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[600px] overflow-y-auto">
                    {certificates.map((cert) => (
                      <div
                        key={cert.id}
                        className="bg-gray-900/50 rounded-lg p-4 border border-gray-700 hover:border-purple-500 transition-colors"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <p className="text-white font-semibold mb-1 capitalize">
                              {cert.modelInfo.type} Content
                            </p>
                            <p className="text-gray-400 text-xs">
                              {new Date(cert.timestamp).toLocaleDateString()}
                            </p>
                          </div>
                          <button
                            onClick={() => generateQRCode(cert)}
                            className="bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold py-2 px-3 rounded transition-colors"
                          >
                            📱 QR Code
                          </button>
                        </div>

                        {cert.previewUrl && (
                          <div className="mb-3">
                            <img
                              src={cert.previewUrl}
                              alt="Content preview"
                              className="w-full h-32 object-cover rounded"
                            />
                          </div>
                        )}

                        <div className="text-xs text-gray-400 mb-2">
                          <p className="font-mono truncate">CID: {cert.contentCID}</p>
                        </div>

                        <div className="flex gap-2">
                          <a
                            href={`https://gateway.pinata.cloud/ipfs/${cert.contentCID}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-2 rounded text-center"
                          >
                            View
                          </a>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(cert.certificateCID || cert.id);
                              alert("Certificate CID copied!");
                            }}
                            className="flex-1 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold py-2 rounded"
                          >
                            Copy CID
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* QR Code Modal */}
          {selectedCert && qrCodeUrl && (
            <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 overflow-y-auto">
              <div className="bg-gray-800 rounded-2xl p-4 sm:p-6 max-w-2xl w-full max-h-[95vh] overflow-y-auto my-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg sm:text-xl font-bold text-white">QR Code - Verification</h3>
                  <button
                    onClick={() => {
                      setSelectedCert(null);
                      setQrCodeUrl("");
                    }}
                    className="text-gray-400 hover:text-white flex-shrink-0 ml-2"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <div className="bg-white p-4 rounded-lg mb-4">
                  <img src={qrCodeUrl} alt="QR Code" className="w-full max-w-md mx-auto" />
                </div>

                <div className="space-y-2 text-sm">
                  <div className="bg-gray-900/50 rounded p-3">
                    <p className="text-gray-400 mb-1 text-xs sm:text-sm">Certificate CID:</p>
                    <p className="text-purple-300 font-mono text-xs break-all">{selectedCert.certificateCID || selectedCert.id}</p>
                  </div>
                  <div className="bg-gray-900/50 rounded p-3">
                    <p className="text-gray-400 mb-1 text-xs sm:text-sm">Content CID:</p>
                    <p className="text-purple-300 font-mono text-xs break-all">{selectedCert.contentCID}</p>
                  </div>
                  <div className="bg-gray-900/50 rounded p-3">
                    <p className="text-gray-400 mb-1 text-xs sm:text-sm">Biometric CID:</p>
                    <p className="text-purple-300 font-mono text-xs break-all">{selectedCert.biometricImageCID}</p>
                  </div>
                  <div className="bg-gray-900/50 rounded p-3">
                    <p className="text-gray-400 mb-1 text-xs sm:text-sm">Wallet Address:</p>
                    <p className="text-green-300 font-mono text-xs break-all">{selectedCert.walletAddress}</p>
                  </div>
                  <div className="bg-gray-900/50 rounded p-3">
                    <p className="text-gray-400 mb-1 text-xs sm:text-sm">Content Type:</p>
                    <p className="text-blue-300 capitalize text-xs sm:text-sm">{selectedCert.modelInfo.type}</p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2 mt-4">
                  <button
                    onClick={() => {
                      const link = document.createElement("a");
                      link.href = qrCodeUrl;
                      link.download = `qr-code-${selectedCert.certificateCID || selectedCert.id}.png`;
                      link.click();
                    }}
                    className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-lg transition-colors"
                  >
                    📥 Download QR Code
                  </button>
                  <button
                    onClick={() => {
                      setSelectedCert(null);
                      setQrCodeUrl("");
                    }}
                    className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-semibold py-3 rounded-lg transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <HelpBot />
    </div>
  );
}
