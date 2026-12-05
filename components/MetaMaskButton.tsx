"use client";

import { useState, useEffect } from "react";

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: any[] }) => Promise<any>;
      on?: (event: string, callback: (...args: any[]) => void) => void;
    };
  }
}

export default function MetaMaskButton() {
  const [walletAddress, setWalletAddress] = useState<string>("");
  const [isConnecting, setIsConnecting] = useState(false);

  // Check localStorage on mount for persisted connection
  useEffect(() => {
    const savedAddress = localStorage.getItem("walletAddress");
    if (savedAddress) {
      setWalletAddress(savedAddress);
    }
  }, []);

  const connectWallet = async () => {
    if (typeof window.ethereum === "undefined") {
      alert("MetaMask is not installed! Please install MetaMask to connect your wallet.");
      return;
    }

    setIsConnecting(true);
    try {
      // Force MetaMask popup by requesting permissions
      await window.ethereum.request({
        method: "wallet_requestPermissions",
        params: [{ eth_accounts: {} }],
      });
      
      // Then get the accounts
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });
      const address = accounts[0];
      setWalletAddress(address);
      // Save to localStorage to persist across pages
      localStorage.setItem("walletAddress", address);
    } catch (error: any) {
      console.error("Failed to connect wallet:", error);
      // If user cancels, don't show error
      if (error.code !== 4001) {
        alert("Failed to connect to MetaMask. Please try again.");
      }
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = () => {
    // Just clear the local state, don't disconnect from MetaMask
    setWalletAddress("");
    // Also remove from localStorage
    localStorage.removeItem("walletAddress");
  };

  if (walletAddress) {
    return (
      <div className="flex items-center space-x-2">
        <div className="bg-green-500/20 border border-green-500/30 px-4 py-2 rounded-lg flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <span className="text-sm text-green-300 font-mono">
            {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
          </span>
        </div>
        <button
          onClick={disconnectWallet}
          className="bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-red-300 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={connectWallet}
      disabled={isConnecting}
      className="bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/30 text-orange-300 px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <svg className="w-5 h-5" viewBox="0 0 40 40" fill="currentColor">
        <path d="M36.1 5.3L21.9 0.1c-0.5-0.2-1.3-0.2-1.8 0L5.9 5.3C5.4 5.5 5 6 5 6.5v13.8c0 0.6 0.4 1 0.9 1.2l14.2 5.2c0.5 0.2 1.3 0.2 1.8 0l14.2-5.2c0.5-0.2 0.9-0.6 0.9-1.2V6.5C37 6 36.6 5.5 36.1 5.3zM20 17.8l-9.4-3.4 9.4-3.4 9.4 3.4L20 17.8z"/>
      </svg>
      <span>{isConnecting ? "Connecting..." : "Connect MetaMask"}</span>
    </button>
  );
}
