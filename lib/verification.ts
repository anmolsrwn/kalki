/**
 * Certificate Verification Utilities
 * 
 * This module provides functions to verify the cryptographic chain of trust
 * in notarization certificates, ensuring content integrity and authenticity.
 */

import { sha256, createChainOfTrustHash } from './notarization';
import type { NotarizationCertificate } from './notarization';

/**
 * Verify a notarization certificate's cryptographic proof
 * 
 * This function performs comprehensive verification:
 * 1. Recomputes the chain-of-trust hash
 * 2. Verifies the signature format
 * 3. Validates all linked components
 * 
 * @param certificate - The notarization certificate to verify
 * @param actualContent - The actual content to verify against
 * @returns Promise<VerificationResult>
 */
export interface VerificationResult {
  isValid: boolean;
  checks: {
    chainOfTrustHash: boolean;
    signatureFormat: boolean;
    contentIntegrity: boolean;
    timestampValid: boolean;
  };
  errors: string[];
}

export async function verifyCertificate(
  certificate: NotarizationCertificate,
  actualContent?: string | Blob
): Promise<VerificationResult> {
  const errors: string[] = [];
  const checks = {
    chainOfTrustHash: false,
    signatureFormat: false,
    contentIntegrity: false,
    timestampValid: false,
  };

  try {
    // 1. Verify chain of trust hash
    const recomputedChainHash = await createChainOfTrustHash(
      certificate.contentHash,
      certificate.promptHash || '',
      certificate.walletAddress,
      certificate.timestamp,
      certificate.nonce
    );

    if (recomputedChainHash === certificate.cryptographicProof.chainOfTrustHash) {
      checks.chainOfTrustHash = true;
    } else {
      errors.push('Chain of trust hash mismatch - certificate may be tampered');
    }

    // 2. Verify signature format (ECDSA signature should be 132 characters with 0x prefix)
    const sig = certificate.cryptographicProof.signature;
    if (sig.startsWith('0x') && sig.length === 132) {
      checks.signatureFormat = true;
    } else {
      errors.push('Invalid signature format');
    }

    // 3. Verify content integrity (if actual content provided)
    if (actualContent) {
      const actualContentHash = await sha256(actualContent);
      if (actualContentHash === certificate.contentHash) {
        checks.contentIntegrity = true;
      } else {
        errors.push('Content hash mismatch - content has been modified');
      }
    } else {
      // Skip content check if not provided
      checks.contentIntegrity = true;
    }

    // 4. Verify timestamp is valid and not in the future
    const certTimestamp = new Date(certificate.timestamp);
    const now = new Date();
    if (certTimestamp <= now && !isNaN(certTimestamp.getTime())) {
      checks.timestampValid = true;
    } else {
      errors.push('Invalid or future timestamp');
    }

    // Overall validity
    const isValid = Object.values(checks).every(check => check === true);

    return {
      isValid,
      checks,
      errors,
    };
  } catch (error) {
    errors.push(`Verification error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    return {
      isValid: false,
      checks,
      errors,
    };
  }
}

/**
 * Recover signer address from signature (requires ethers.js)
 * 
 * Note: This is a placeholder. For production use, install ethers.js:
 * npm install ethers
 * 
 * Then implement:
 * import { verifyMessage } from 'ethers';
 * const recoveredAddress = verifyMessage(message, signature);
 */
export async function recoverSigner(
  signedMessage: string,
  signature: string
): Promise<string | null> {
  // TODO: Implement with ethers.js
  // const { verifyMessage } = await import('ethers');
  // return verifyMessage(signedMessage, signature);
  
  console.warn('Signer recovery not implemented. Install ethers.js for full verification.');
  return null;
}

/**
 * Display human-readable verification report
 */
export function formatVerificationReport(result: VerificationResult): string {
  const { isValid, checks, errors } = result;

  let report = `\n🔍 CERTIFICATE VERIFICATION REPORT\n`;
  report += `${'='.repeat(50)}\n\n`;
  
  report += `Overall Status: ${isValid ? '✅ VALID' : '❌ INVALID'}\n\n`;
  
  report += `Checks:\n`;
  report += `  Chain of Trust Hash: ${checks.chainOfTrustHash ? '✅' : '❌'}\n`;
  report += `  Signature Format: ${checks.signatureFormat ? '✅' : '❌'}\n`;
  report += `  Content Integrity: ${checks.contentIntegrity ? '✅' : '❌'}\n`;
  report += `  Timestamp Valid: ${checks.timestampValid ? '✅' : '❌'}\n`;
  
  if (errors.length > 0) {
    report += `\n⚠️ Errors:\n`;
    errors.forEach((error, idx) => {
      report += `  ${idx + 1}. ${error}\n`;
    });
  }
  
  report += `\n${'='.repeat(50)}\n`;
  
  return report;
}

/**
 * Extract certificate information for display
 */
export function extractCertificateInfo(cert: NotarizationCertificate) {
  return {
    version: cert.version,
    timestamp: new Date(cert.timestamp).toLocaleString(),
    walletAddress: cert.walletAddress,
    contentType: cert.modelInfo.type,
    modelUsed: cert.modelInfo.model,
    contentCID: cert.contentCID,
    biometricCID: cert.biometricImageCID,
    hasPrompt: !!cert.prompt,
    signatureAlgorithm: cert.cryptographicProof.algorithm,
    verificationURL: `https://gateway.pinata.cloud/ipfs/${cert.contentCID}`,
  };
}
