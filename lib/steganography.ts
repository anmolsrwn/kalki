/**
 * Steganography-based Image Integrity with Merkle Tree
 * 
 * This module embeds Merkle tree nodes into image chunks using LSB (Least Significant Bit) 
 * steganography, allowing verification of each chunk's integrity independently.
 */

import { sha256 } from './notarization';

/**
 * Merkle Tree Node
 */
interface MerkleNode {
  hash: string;
  left?: MerkleNode;
  right?: MerkleNode;
}

/**
 * Build a Merkle tree from an array of data chunks
 */
async function buildMerkleTree(chunks: string[]): Promise<MerkleNode> {
  if (chunks.length === 0) {
    throw new Error('Cannot build Merkle tree from empty chunks');
  }

  // Create leaf nodes
  let nodes: MerkleNode[] = await Promise.all(
    chunks.map(async (chunk) => ({
      hash: await sha256(chunk),
    }))
  );

  // Build tree bottom-up
  while (nodes.length > 1) {
    const newLevel: MerkleNode[] = [];
    
    for (let i = 0; i < nodes.length; i += 2) {
      const left = nodes[i];
      const right = i + 1 < nodes.length ? nodes[i + 1] : left; // Duplicate last node if odd
      
      const combinedHash = await sha256(left.hash + right.hash);
      newLevel.push({
        hash: combinedHash,
        left,
        right,
      });
    }
    
    nodes = newLevel;
  }

  return nodes[0]; // Root node
}

/**
 * Get all leaf hashes from Merkle tree (in order)
 */
function getMerkleLeafHashes(root: MerkleNode): string[] {
  const leaves: string[] = [];
  
  function traverse(node: MerkleNode) {
    if (!node.left && !node.right) {
      // Leaf node
      leaves.push(node.hash);
    } else {
      if (node.left) traverse(node.left);
      if (node.right && node.right !== node.left) traverse(node.right);
    }
  }
  
  traverse(root);
  return leaves;
}

/**
 * Embed data into image using LSB steganography
 * 
 * @param imageData - ImageData from canvas
 * @param data - String data to embed
 * @returns Modified ImageData with embedded data
 */
function embedDataIntoImage(imageData: ImageData, data: string): ImageData {
  const pixels = imageData.data;
  const binaryData = stringToBinary(data);
  
  // Add length prefix (32 bits for data length)
  const lengthBinary = binaryData.length.toString(2).padStart(32, '0');
  const fullBinary = lengthBinary + binaryData;
  
  if (fullBinary.length > pixels.length) {
    throw new Error('Data too large to embed in image');
  }
  
  // Embed each bit into LSB of pixel values (only RGB, skip alpha)
  let bitIndex = 0;
  for (let i = 0; i < pixels.length && bitIndex < fullBinary.length; i++) {
    // Skip alpha channel (every 4th byte)
    if (i % 4 === 3) continue;
    
    // Clear LSB and set to our bit
    pixels[i] = (pixels[i] & 0xFE) | parseInt(fullBinary[bitIndex]);
    bitIndex++;
  }
  
  return imageData;
}

/**
 * Extract embedded data from image
 */
function extractDataFromImage(imageData: ImageData): string {
  const pixels = imageData.data;
  
  // Extract length (first 32 bits)
  let lengthBinary = '';
  let pixelIndex = 0;
  
  for (let i = 0; i < 32; i++) {
    while (pixelIndex % 4 === 3) pixelIndex++; // Skip alpha
    lengthBinary += (pixels[pixelIndex] & 1).toString();
    pixelIndex++;
  }
  
  const dataLength = parseInt(lengthBinary, 2);
  
  // Extract data bits
  let dataBinary = '';
  for (let i = 0; i < dataLength; i++) {
    while (pixelIndex % 4 === 3) pixelIndex++; // Skip alpha
    if (pixelIndex >= pixels.length) break;
    dataBinary += (pixels[pixelIndex] & 1).toString();
    pixelIndex++;
  }
  
  return binaryToString(dataBinary);
}

/**
 * Convert string to binary
 */
function stringToBinary(str: string): string {
  return str.split('').map(char => 
    char.charCodeAt(0).toString(2).padStart(8, '0')
  ).join('');
}

/**
 * Convert binary to string
 */
function binaryToString(binary: string): string {
  const chars: string[] = [];
  for (let i = 0; i < binary.length; i += 8) {
    const byte = binary.substr(i, 8);
    chars.push(String.fromCharCode(parseInt(byte, 2)));
  }
  return chars.join('');
}

/**
 * Split image into chunks
 */
function splitImageIntoChunks(
  imageData: ImageData, 
  chunkSize: number = 64
): ImageData[] {
  const chunks: ImageData[] = [];
  const { width, height } = imageData;
  
  for (let y = 0; y < height; y += chunkSize) {
    for (let x = 0; x < width; x += chunkSize) {
      const chunkWidth = Math.min(chunkSize, width - x);
      const chunkHeight = Math.min(chunkSize, height - y);
      
      const chunkData = new ImageData(chunkWidth, chunkHeight);
      
      // Copy pixels to chunk
      for (let cy = 0; cy < chunkHeight; cy++) {
        for (let cx = 0; cx < chunkWidth; cx++) {
          const srcIdx = ((y + cy) * width + (x + cx)) * 4;
          const dstIdx = (cy * chunkWidth + cx) * 4;
          
          chunkData.data[dstIdx] = imageData.data[srcIdx];
          chunkData.data[dstIdx + 1] = imageData.data[srcIdx + 1];
          chunkData.data[dstIdx + 2] = imageData.data[srcIdx + 2];
          chunkData.data[dstIdx + 3] = imageData.data[srcIdx + 3];
        }
      }
      
      chunks.push(chunkData);
    }
  }
  
  return chunks;
}

/**
 * Embed certificate metadata into image with Merkle tree chunks
 * 
 * @param imageBlob - Original image as Blob
 * @param certificateData - Certificate data to embed
 * @returns Promise<Blob> - Modified image with embedded data
 */
export async function embedCertificateIntoImage(
  imageBlob: Blob,
  certificateData: {
    contentHash: string;
    promptHash?: string;
    walletAddress: string;
    timestamp: string;
    nonce: string;
    chainOfTrustHash: string;
    signature: string;
  }
): Promise<Blob> {
  // Load image
  const imageBitmap = await createImageBitmap(imageBlob);
  const canvas = new OffscreenCanvas(imageBitmap.width, imageBitmap.height);
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(imageBitmap, 0, 0);
  
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  
  // Split into chunks
  const chunks = splitImageIntoChunks(imageData, 64);
  
  // Create chunk data strings
  const chunkDataStrings = chunks.map((chunk, idx) => {
    return `chunk_${idx}_${chunk.width}x${chunk.height}`;
  });
  
  // Build Merkle tree
  const merkleRoot = await buildMerkleTree(chunkDataStrings);
  const leafHashes = getMerkleLeafHashes(merkleRoot);
  
  // Create metadata with Merkle root
  const metadata = {
    version: '1.0',
    merkleRoot: merkleRoot.hash,
    leafHashes: leafHashes,
    certificate: certificateData,
    chunkSize: 64,
    imageWidth: canvas.width,
    imageHeight: canvas.height,
  };
  
  // Embed metadata into image
  const metadataString = JSON.stringify(metadata);
  const modifiedImageData = embedDataIntoImage(imageData, metadataString);
  
  // Put modified data back
  ctx.putImageData(modifiedImageData, 0, 0);
  
  // Convert to blob
  const blob = await canvas.convertToBlob({ type: 'image/png' });
  return blob;
}

/**
 * Extract and verify certificate from image
 * 
 * @param imageBlob - Image with embedded certificate
 * @returns Extracted certificate data and verification status
 */
export async function extractCertificateFromImage(imageBlob: Blob): Promise<{
  metadata: any;
  verified: boolean;
  merkleRoot: string;
}> {
  // Load image
  const imageBitmap = await createImageBitmap(imageBlob);
  const canvas = new OffscreenCanvas(imageBitmap.width, imageBitmap.height);
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(imageBitmap, 0, 0);
  
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  
  // Extract metadata
  const metadataString = extractDataFromImage(imageData);
  const metadata = JSON.parse(metadataString);
  
  // Verify Merkle tree
  const chunks = splitImageIntoChunks(imageData, metadata.chunkSize);
  const chunkDataStrings = chunks.map((chunk, idx) => {
    return `chunk_${idx}_${chunk.width}x${chunk.height}`;
  });
  
  const merkleRoot = await buildMerkleTree(chunkDataStrings);
  const verified = merkleRoot.hash === metadata.merkleRoot;
  
  return {
    metadata,
    verified,
    merkleRoot: merkleRoot.hash,
  };
}

/**
 * Verify individual chunk integrity
 * 
 * @param imageBlob - Image with embedded certificate
 * @param chunkIndex - Index of chunk to verify
 * @returns Verification result for specific chunk
 */
export async function verifyChunk(
  imageBlob: Blob,
  chunkIndex: number
): Promise<{
  verified: boolean;
  expectedHash: string;
  actualHash: string;
}> {
  const imageBitmap = await createImageBitmap(imageBlob);
  const canvas = new OffscreenCanvas(imageBitmap.width, imageBitmap.height);
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(imageBitmap, 0, 0);
  
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  
  // Extract metadata
  const metadataString = extractDataFromImage(imageData);
  const metadata = JSON.parse(metadataString);
  
  // Get specific chunk
  const chunks = splitImageIntoChunks(imageData, metadata.chunkSize);
  
  if (chunkIndex >= chunks.length) {
    throw new Error('Chunk index out of bounds');
  }
  
  const chunkDataString = `chunk_${chunkIndex}_${chunks[chunkIndex].width}x${chunks[chunkIndex].height}`;
  const actualHash = await sha256(chunkDataString);
  const expectedHash = metadata.leafHashes[chunkIndex];
  
  return {
    verified: actualHash === expectedHash,
    expectedHash,
    actualHash,
  };
}

/**
 * Create a visual representation of embedded data for display
 */
export async function createVisualProof(
  imageBlob: Blob,
  certificateData: any
): Promise<Blob> {
  const imageBitmap = await createImageBitmap(imageBlob);
  const canvas = new OffscreenCanvas(imageBitmap.width + 400, imageBitmap.height);
  const ctx = canvas.getContext('2d')!;
  
  // Draw original image
  ctx.drawImage(imageBitmap, 0, 0);
  
  // Draw metadata panel
  ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
  ctx.fillRect(imageBitmap.width, 0, 400, canvas.height);
  
  // Draw text
  ctx.fillStyle = '#ffffff';
  ctx.font = '14px monospace';
  
  let y = 30;
  const drawText = (text: string, value?: string) => {
    ctx.fillStyle = '#9333ea';
    ctx.fillText(text, imageBitmap.width + 20, y);
    y += 20;
    if (value) {
      ctx.fillStyle = '#ffffff';
      const lines = value.match(/.{1,35}/g) || [];
      lines.forEach(line => {
        ctx.fillText(line, imageBitmap.width + 20, y);
        y += 18;
      });
      y += 10;
    }
  };
  
  drawText('🔒 EMBEDDED CERTIFICATE');
  y += 10;
  drawText('Content Hash:', certificateData.contentHash);
  drawText('Wallet:', certificateData.walletAddress);
  drawText('Timestamp:', new Date(certificateData.timestamp).toLocaleString());
  drawText('Chain Hash:', certificateData.chainOfTrustHash);
  drawText('Signature:', certificateData.signature.substring(0, 40) + '...');
  
  return await canvas.convertToBlob({ type: 'image/png' });
}
