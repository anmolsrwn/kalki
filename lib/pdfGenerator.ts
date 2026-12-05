import { jsPDF } from 'jspdf';
import { StoredCertificate } from './certificateStorage';

export function generateCertificatePDF(certificate: StoredCertificate): void {
  const doc = new jsPDF('portrait', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Background gradient effect (simulated with rectangles)
  doc.setFillColor(17, 24, 39); // gray-900
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Header border
  doc.setFillColor(139, 92, 246); // purple-500
  doc.rect(0, 0, pageWidth, 8, 'F');

  // Certificate Title
  doc.setFontSize(28);
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.text('Proof-of-Art Certificate', pageWidth / 2, 25, { align: 'center' });

  // Subtitle
  doc.setFontSize(12);
  doc.setTextColor(156, 163, 175); // gray-400
  doc.setFont('helvetica', 'normal');
  doc.text('Blockchain-Verified AI Content Notarization', pageWidth / 2, 32, { align: 'center' });

  // Certificate Icon (shield)
  doc.setFillColor(139, 92, 246, 0.2); // purple with opacity
  doc.circle(pageWidth / 2, 50, 12, 'F');
  doc.setTextColor(167, 139, 250); // purple-400
  doc.setFontSize(20);
  doc.text('✓', pageWidth / 2, 53, { align: 'center' });

  let yPos = 75;

  // Certificate ID Box
  doc.setFillColor(31, 41, 55); // gray-800
  doc.roundedRect(15, yPos, pageWidth - 30, 15, 2, 2, 'F');
  doc.setFontSize(9);
  doc.setTextColor(156, 163, 175);
  doc.text('Certificate CID (IPFS)', 20, yPos + 5);
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.setFont('courier', 'normal');
  doc.text(certificate.certificateCID || certificate.id, 20, yPos + 11);
  doc.setFont('helvetica', 'normal');

  yPos += 22;

  // Timestamp
  doc.setFillColor(31, 41, 55);
  doc.roundedRect(15, yPos, (pageWidth - 35) / 2, 12, 2, 2, 'F');
  doc.setFontSize(9);
  doc.setTextColor(156, 163, 175);
  doc.text('Timestamp', 20, yPos + 5);
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.text(new Date(certificate.timestamp).toLocaleString(), 20, yPos + 10);

  // Content Type
  doc.setFillColor(31, 41, 55);
  doc.roundedRect((pageWidth / 2) + 2.5, yPos, (pageWidth - 35) / 2, 12, 2, 2, 'F');
  doc.setFontSize(9);
  doc.setTextColor(156, 163, 175);
  doc.text('Content Type', (pageWidth / 2) + 7.5, yPos + 5);
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.text(certificate.modelInfo.type.toUpperCase(), (pageWidth / 2) + 7.5, yPos + 10);

  yPos += 18;

  // Creator Identity Section
  doc.setFillColor(59, 130, 246, 0.1); // blue with opacity
  doc.setDrawColor(59, 130, 246, 0.3);
  doc.roundedRect(15, yPos, pageWidth - 30, 18, 2, 2, 'FD');
  doc.setFontSize(10);
  doc.setTextColor(147, 197, 253); // blue-300
  doc.setFont('helvetica', 'bold');
  doc.text('Creator Wallet Address', 20, yPos + 6);
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.setFont('courier', 'normal');
  
  // Split wallet address into two lines if needed
  const walletAddress = certificate.walletAddress;
  if (walletAddress.length > 60) {
    doc.text(walletAddress.substring(0, 42), 20, yPos + 11);
    doc.text(walletAddress.substring(42), 20, yPos + 15);
  } else {
    doc.text(walletAddress, 20, yPos + 12);
  }
  doc.setFont('helvetica', 'normal');

  yPos += 24;

  // Original Prompt (if exists)
  if (certificate.prompt) {
    doc.setFillColor(139, 92, 246, 0.1); // purple with opacity
    doc.setDrawColor(139, 92, 246, 0.3);
    
    // Calculate height based on text length
    const maxWidth = pageWidth - 40;
    const lines = doc.splitTextToSize(certificate.prompt, maxWidth);
    const boxHeight = Math.min(lines.length * 5 + 10, 35);
    
    doc.roundedRect(15, yPos, pageWidth - 30, boxHeight, 2, 2, 'FD');
    doc.setFontSize(10);
    doc.setTextColor(216, 180, 254); // purple-300
    doc.setFont('helvetica', 'bold');
    doc.text('Original Prompt', 20, yPos + 6);
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'normal');
    
    // Add prompt text with word wrap
    const promptLines = lines.slice(0, 5); // Max 5 lines
    promptLines.forEach((line: string, index: number) => {
      doc.text(line, 20, yPos + 12 + (index * 4));
    });
    if (lines.length > 5) {
      doc.text('...', 20, yPos + 12 + (5 * 4));
    }

    yPos += boxHeight + 6;
  }

  // Cryptographic Proof Section
  doc.setFillColor(34, 197, 94, 0.1); // green with opacity
  doc.setDrawColor(34, 197, 94, 0.3);
  
  // Calculate dynamic height based on whether promptHash exists
  const proofHeight = certificate.promptHash ? 70 : 60;
  doc.roundedRect(15, yPos, pageWidth - 30, proofHeight, 2, 2, 'FD');
  
  doc.setFontSize(11);
  doc.setTextColor(134, 239, 172); // green-300
  doc.setFont('helvetica', 'bold');
  doc.text('✓ Cryptographic Proof', 20, yPos + 7);
  doc.setFont('helvetica', 'normal');

  yPos += 12;

  // Content Hash
  doc.setFontSize(8);
  doc.setTextColor(156, 163, 175);
  doc.text('Content Hash (SHA-256)', 20, yPos);
  doc.setFontSize(7);
  doc.setTextColor(255, 255, 255);
  doc.setFont('courier', 'normal');
  doc.text(certificate.contentHash.substring(0, 70), 20, yPos + 4);
  if (certificate.contentHash.length > 70) {
    doc.text(certificate.contentHash.substring(70), 20, yPos + 8);
  }
  doc.setFont('helvetica', 'normal');

  yPos += 12;

  // Prompt Hash (if exists)
  if (certificate.promptHash) {
    doc.setFontSize(8);
    doc.setTextColor(156, 163, 175);
    doc.text('Prompt Hash (SHA-256)', 20, yPos);
    doc.setFontSize(7);
    doc.setTextColor(255, 255, 255);
    doc.setFont('courier', 'normal');
    doc.text(certificate.promptHash.substring(0, 70), 20, yPos + 4);
    if (certificate.promptHash.length > 70) {
      doc.text(certificate.promptHash.substring(70), 20, yPos + 8);
    }
    doc.setFont('helvetica', 'normal');
    yPos += 12;
  }

  // Chain-of-Trust Hash
  doc.setFontSize(8);
  doc.setTextColor(156, 163, 175);
  doc.text('Chain-of-Trust Hash', 20, yPos);
  doc.setFontSize(7);
  doc.setTextColor(255, 255, 255);
  doc.setFont('courier', 'normal');
  doc.text(certificate.cryptographicProof.chainOfTrustHash.substring(0, 70), 20, yPos + 4);
  if (certificate.cryptographicProof.chainOfTrustHash.length > 70) {
    doc.text(certificate.cryptographicProof.chainOfTrustHash.substring(70), 20, yPos + 8);
  }
  doc.setFont('helvetica', 'normal');

  yPos += 12;

  // MetaMask Signature
  doc.setFontSize(8);
  doc.setTextColor(156, 163, 175);
  doc.text('MetaMask Signature (EIP-191)', 20, yPos);
  doc.setFontSize(7);
  doc.setTextColor(255, 255, 255);
  doc.setFont('courier', 'normal');
  const sig = certificate.cryptographicProof.signature;
  doc.text(sig.substring(0, 70) + '...', 20, yPos + 4);
  doc.setFont('helvetica', 'normal');

  yPos += 10;

  // Nonce
  doc.setFontSize(8);
  doc.setTextColor(156, 163, 175);
  doc.text('Nonce', 20, yPos);
  doc.setFontSize(7);
  doc.setTextColor(255, 255, 255);
  doc.setFont('courier', 'normal');
  doc.text(certificate.nonce, 20, yPos + 4);
  doc.setFont('helvetica', 'normal');

  yPos += 12;

  // IPFS Links Section
  yPos += 6;
  doc.setFillColor(31, 41, 55);
  doc.roundedRect(15, yPos, pageWidth - 30, 28, 2, 2, 'F');
  
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.text('📦 IPFS Storage', 20, yPos + 7);
  doc.setFont('helvetica', 'normal');

  yPos += 12;

  // Content CID
  doc.setFontSize(8);
  doc.setTextColor(156, 163, 175);
  doc.text('Content CID', 20, yPos);
  doc.setFontSize(7);
  doc.setTextColor(96, 165, 250); // blue-400
  doc.setFont('courier', 'normal');
  doc.text(certificate.contentCID, 20, yPos + 4);
  doc.setFont('helvetica', 'normal');

  yPos += 9;

  // Biometric CID
  doc.setFontSize(8);
  doc.setTextColor(156, 163, 175);
  doc.text('Biometric Image CID', 20, yPos);
  doc.setFontSize(7);
  doc.setTextColor(96, 165, 250);
  doc.setFont('courier', 'normal');
  doc.text(certificate.biometricImageCID, 20, yPos + 4);
  doc.setFont('helvetica', 'normal');

  // Footer
  yPos = pageHeight - 20;
  doc.setFillColor(139, 92, 246);
  doc.rect(0, pageHeight - 10, pageWidth, 10, 'F');
  
  doc.setFontSize(8);
  doc.setTextColor(156, 163, 175);
  doc.text('This certificate cryptographically links the creator identity, content, and original prompt.', pageWidth / 2, yPos, { align: 'center' });
  doc.setFontSize(7);
  doc.text('Verify at: https://gateway.pinata.cloud/ipfs/' + certificate.contentCID, pageWidth / 2, yPos + 4, { align: 'center' });
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text(`AI Model: ${certificate.modelInfo.model}`, pageWidth / 2, yPos + 8, { align: 'center' });

  // Save the PDF
  const filename = `Proof-of-Art-Certificate-${certificate.certificateCID || certificate.id}.pdf`;
  doc.save(filename);
}
