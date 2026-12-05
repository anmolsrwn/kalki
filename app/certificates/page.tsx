"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import MetaMaskButton from "@/components/MetaMaskButton";
import HelpBot from "@/components/HelpBot";
import CertificateViewer from "@/components/CertificateViewer";
import { getCertificates, getCertificatesProgressive, getCertificatesByWallet, getCertificatesByType, searchCertificates, deleteCertificate, StoredCertificate, syncCertificatesFromPinata } from "@/lib/certificateStorage";
import { generateCertificatePDF } from "@/lib/pdfGenerator";

export default function CertificatesPage() {
  const [certificates, setCertificates] = useState<StoredCertificate[]>([]);
  const [filteredCertificates, setFilteredCertificates] = useState<StoredCertificate[]>([]);
  const [walletAddress, setWalletAddress] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"all" | "text" | "image">("all");
  const [selectedCertificate, setSelectedCertificate] = useState<StoredCertificate | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState({ current: 0, total: 0 });

  useEffect(() => {
    // Load wallet address
    const address = localStorage.getItem("walletAddress") || "";
    setWalletAddress(address);
    
    // Load all certificates
    loadCertificates();
  }, []);

  useEffect(() => {
    // Apply filters only when certificates array is ready
    if (certificates.length >= 0) {
      applyFilters();
    }
  }, [certificates, searchQuery, filterType, walletAddress]);

  const loadCertificates = async () => {
    setLoading(true);
    setLoadingProgress({ current: 0, total: 0 });
    
    try {
      // First, sync from Pinata
      await syncCertificatesFromPinata();
      
      // Then load certificates progressively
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
      console.error('Error loading certificates:', error);
      setCertificates([]);
    } finally {
      setLoading(false);
      setLoadingProgress({ current: 0, total: 0 });
    }
  };

  const applyFilters = () => {
    let filtered = [...certificates];

    // Filter by wallet (only show user's certificates)
    if (walletAddress) {
      filtered = filtered.filter(
        cert => cert.walletAddress.toLowerCase() === walletAddress.toLowerCase()
      );
    }

    // Filter by type
    if (filterType !== "all") {
      filtered = filtered.filter(cert => cert.modelInfo.type === filterType);
    }

    // Search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(cert =>
        cert.prompt?.toLowerCase().includes(query) ||
        cert.contentPreview?.toLowerCase().includes(query) ||
        cert.modelInfo.model.toLowerCase().includes(query) ||
        cert.id.toLowerCase().includes(query)
      );
    }

    // Sort by timestamp (newest first)
    filtered.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    setFilteredCertificates(filtered);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this certificate from your local storage?")) {
      deleteCertificate(id);
      loadCertificates();
    }
  };

  const handleDownloadPDF = (certificate: StoredCertificate) => {
    generateCertificatePDF(certificate);
  };

  const handleViewCertificate = (certificate: StoredCertificate) => {
    setSelectedCertificate(certificate);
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
              <Link href="/certificates" className="text-purple-400 font-semibold">
                Certificates
              </Link>
            </nav>
          </div>
          <MetaMaskButton />
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">My Certificates</h1>
          <p className="text-gray-400">View and manage your notarized AI content</p>
        </div>

        {!walletAddress ? (
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-8 text-center">
            <svg className="w-16 h-16 text-yellow-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <h3 className="text-xl font-bold text-yellow-300 mb-2">Connect Your Wallet</h3>
            <p className="text-yellow-200">Please connect your MetaMask wallet to view your certificates</p>
          </div>
        ) : (
          <>
            {/* Search and Filter Bar */}
            <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6 mb-6">
              <div className="flex flex-col md:flex-row gap-4">
                {/* Search */}
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="Search certificates..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
                  />
                </div>

                {/* Filter Buttons */}
                <div className="flex gap-2">
                  <button
                    onClick={() => setFilterType("all")}
                    className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                      filterType === "all"
                        ? "bg-purple-600 text-white"
                        : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                    }`}
                  >
                    All
                  </button>
                  <button
                    onClick={() => setFilterType("text")}
                    className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                      filterType === "text"
                        ? "bg-blue-600 text-white"
                        : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                    }`}
                  >
                    Text
                  </button>
                  <button
                    onClick={() => setFilterType("image")}
                    className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                      filterType === "image"
                        ? "bg-purple-600 text-white"
                        : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                    }`}
                  >
                    Image
                  </button>
                  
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
                    {loading && <span className="hidden md:inline">Loading...</span>}
                  </button>
                </div>
              </div>

              {/* Stats */}
              <div className="mt-4 flex items-center space-x-6 text-sm">
                <span className="text-gray-400">
                  Total: <span className="text-white font-semibold">{filteredCertificates.length}</span>
                </span>
                <span className="text-gray-400">
                  Text: <span className="text-white font-semibold">{filteredCertificates.filter(c => c.modelInfo.type === "text").length}</span>
                </span>
                <span className="text-gray-400">
                  Image: <span className="text-white font-semibold">{filteredCertificates.filter(c => c.modelInfo.type === "image").length}</span>
                </span>
              </div>
            </div>

            {/* Loading State */}
            {loading && loadingProgress.total === 0 ? (
              <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-12 text-center">
                <div className="flex items-center justify-center space-x-3 mb-4">
                  <svg className="animate-spin h-10 w-10 text-purple-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Initializing...</h3>
                <p className="text-gray-400">Syncing with Pinata IPFS</p>
              </div>
            ) : (
              <>
                {/* Progress Bar while loading */}
                {loading && loadingProgress.total > 0 && (
                  <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 mb-6">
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
                
                {/* Show certificates even while loading */}
                {filteredCertificates.length === 0 && !loading ? (
                  <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-12 text-center">
                    <svg className="w-20 h-20 text-gray-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <h3 className="text-xl font-bold text-gray-400 mb-2">No Certificates Found</h3>
                    <p className="text-gray-500 mb-4">
                      {searchQuery ? "Try a different search query" : "Create your first notarized content to see it here"}
                    </p>
                    {!searchQuery && (
                      <div className="flex gap-4 justify-center">
                        <Link href="/chat" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors">
                          Generate Text
                        </Link>
                        <Link href="/image" className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors">
                          Generate Image
                        </Link>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCertificates.map((cert) => (
                  <div
                    key={cert.id}
                    className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl overflow-hidden hover:border-purple-500 transition-all"
                  >
                    {/* Preview */}
                    {cert.previewUrl ? (
                      <div className="h-48 bg-black/50 flex items-center justify-center overflow-hidden">
                        <img src={cert.previewUrl} alt="Content preview" className="max-h-full max-w-full object-contain" />
                      </div>
                    ) : (
                      <div className="h-48 bg-gray-900/50 p-4 overflow-hidden">
                        <p className="text-gray-300 text-sm line-clamp-6">{cert.contentPreview || "Text content"}</p>
                      </div>
                    )}

                    {/* Details */}
                    <div className="p-4">
                      {/* Type Badge */}
                      <div className="flex items-center justify-between mb-3">
                        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                          cert.modelInfo.type === "text"
                            ? "bg-blue-500/20 text-blue-300"
                            : "bg-purple-500/20 text-purple-300"
                        }`}>
                          {cert.modelInfo.type.toUpperCase()}
                        </span>
                        <span className="text-xs text-gray-500">
                          {new Date(cert.timestamp).toLocaleDateString()}
                        </span>
                      </div>

                      {/* Prompt */}
                      {cert.prompt && (
                        <p className="text-sm text-gray-300 mb-3 line-clamp-2">
                          "{cert.prompt}"
                        </p>
                      )}

                      {/* Model */}
                      <p className="text-xs text-gray-500 mb-4">Model: {cert.modelInfo.model}</p>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleViewCertificate(cert)}
                          className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-2 px-3 rounded-lg text-sm font-semibold transition-colors"
                        >
                          View
                        </button>
                        <button
                          onClick={() => handleDownloadPDF(cert)}
                          className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-3 rounded-lg transition-colors"
                          title="Download PDF"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDelete(cert.id)}
                          className="bg-red-600 hover:bg-red-700 text-white py-2 px-3 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>

      {/* Certificate Viewer Modal */}
      {selectedCertificate && (
        <CertificateViewer
          certificate={selectedCertificate}
          onClose={() => setSelectedCertificate(null)}
          onDownloadPDF={() => {
            handleDownloadPDF(selectedCertificate);
          }}
        />
      )}

      <HelpBot />
    </div>
  );
}
