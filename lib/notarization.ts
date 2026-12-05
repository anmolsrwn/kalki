// Pinata configuration
export const PINATA_API_KEY = process.env.NEXT_PUBLIC_PINATA_API_KEY || "";
export const PINATA_API_SECRET = process.env.PINATA_API_SECRET || process.env.NEXT_PUBLIC_PINATA_API_SECRET || "";
export const PINATA_JWT = process.env.NEXT_PUBLIC_PINATA_JWT || "";

// SHA256 hash function
export async function sha256(data: string | Blob): Promise<string> {
  let buffer: ArrayBuffer;
  
  if (typeof data === 'string') {
    const encoder = new TextEncoder();
    const uint8Array = encoder.encode(data);
    buffer = uint8Array.buffer;
  } else {
    buffer = await data.arrayBuffer();
  }
  
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
}

// Create cryptographic signature linking content, identity, and prompt
export async function signNotarizationData(
  contentHash: string,
  promptHash: string,
  walletAddress: string,
  timestamp: string,
  nonce: string
): Promise<string> {
  try {
    // Create a structured message binding all components together
    const message = JSON.stringify({
      contentHash,
      promptHash,
      walletAddress,
      timestamp,
      nonce,
      purpose: "AI Content Notarization - Cryptographic Proof of Authorship"
    });

    // Request MetaMask signature (EIP-191 personal_sign)
    const signature = await (window as any).ethereum.request({
      method: 'personal_sign',
      params: [message, walletAddress],
    });

    return signature;
  } catch (error) {
    console.error('Error signing notarization data:', error);
    throw new Error('Failed to create cryptographic signature');
  }
}

// Create chain-of-trust hash linking all components
export async function createChainOfTrustHash(
  contentHash: string,
  promptHash: string,
  walletAddress: string,
  timestamp: string,
  nonce: string
): Promise<string> {
  // Concatenate all components in a deterministic order
  const chainData = `${contentHash}|${promptHash}|${walletAddress}|${timestamp}|${nonce}`;
  return await sha256(chainData);
}

// Generate random nonce
export function generateNonce(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

// Get ISO8601 timestamp
export function getTimestamp(): string {
  return new Date().toISOString();
}

// Pin file to Pinata
export async function pinFileToPinata(file: Blob, filename: string): Promise<string> {
  const formData = new FormData();
  formData.append('file', file, filename);

  const response = await fetch('https://api.pinata.cloud/pinning/pinFileToIPFS', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${PINATA_JWT}`,
    },
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Pinata upload failed: ${response.statusText}`);
  }

  const data = await response.json();
  return data.IpfsHash; // This is the CID
}

// Pin JSON to Pinata
export async function pinJSONToPinata(jsonData: any, name: string): Promise<string> {
  const response = await fetch('https://api.pinata.cloud/pinning/pinJSONToIPFS', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${PINATA_JWT}`,
    },
    body: JSON.stringify({
      pinataContent: jsonData,
      pinataMetadata: {
        name: name,
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`Pinata JSON upload failed: ${response.statusText}`);
  }

  const data = await response.json();
  return data.IpfsHash;
}

// Certificate interface
export interface NotarizationCertificate {
  version: string;
  timestamp: string;
  nonce: string;
  walletAddress: string;
  contentCID: string;
  biometricImageCID: string;
  contentHash: string;
  promptHash?: string;
  prompt?: string;
  modelInfo: {
    type: 'text' | 'image' | 'music';
    model: string;
  };
  userConsent: {
    timestamp: string;
    consentText: string;
    accepted: boolean;
  };
  cryptographicProof: {
    signature: string; // MetaMask signature
    signedMessage: string; // The exact message that was signed
    chainOfTrustHash: string; // Combined hash of all components
    algorithm: string; // Signature algorithm used
  };
}

// Create certificate with cryptographic proof
export async function createCertificate(
  contentCID: string,
  biometricImageCID: string,
  contentHash: string,
  nonce: string,
  timestamp: string,
  walletAddress: string,
  modelType: 'text' | 'image' | 'music',
  modelName: string,
  consentTimestamp: string,
  promptHash?: string,
  prompt?: string
): Promise<NotarizationCertificate> {
  // Create chain of trust hash
  const chainOfTrustHash = await createChainOfTrustHash(
    contentHash,
    promptHash || '',
    walletAddress,
    timestamp,
    nonce
  );

  // Create cryptographic signature
  const signature = await signNotarizationData(
    contentHash,
    promptHash || '',
    walletAddress,
    timestamp,
    nonce
  );

  // Create the signed message for verification
  const signedMessage = JSON.stringify({
    contentHash,
    promptHash: promptHash || '',
    walletAddress,
    timestamp,
    nonce,
    purpose: "AI Content Notarization - Cryptographic Proof of Authorship"
  });

  return {
    version: '1.0',
    timestamp,
    nonce,
    walletAddress,
    contentCID,
    biometricImageCID,
    contentHash,
    ...(promptHash && { promptHash }),
    ...(prompt && { prompt }),
    modelInfo: {
      type: modelType,
      model: modelName,
    },
    userConsent: {
      timestamp: consentTimestamp,
      consentText: 'I consent to upload my webcam biometric image to IPFS via Pinata, making it publicly accessible for the purpose of notarizing this AI-generated content.',
      accepted: true,
    },
    cryptographicProof: {
      signature,
      signedMessage,
      chainOfTrustHash,
      algorithm: 'ECDSA (secp256k1) via EIP-191 personal_sign',
    },
  };
}
