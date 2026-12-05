import { NotarizationCertificate } from './notarization';
import { PINATA_JWT } from './notarization';

export interface StoredCertificate extends NotarizationCertificate {
  id: string;
  certificateCID?: string; // The actual IPFS CID of the certificate
  previewUrl?: string; // For image content
  contentPreview?: string; // For text content (first 200 chars)
}

interface CertificateReference {
  id: string;
  certificateCID: string;
  contentCID: string;
  walletAddress: string;
  timestamp: string;
  type: 'text' | 'image' | 'music';
}

const STORAGE_KEY = 'notarization_certificate_refs';
const OLD_STORAGE_KEY = 'notarization_certificates'; // For migration

// Migrate old certificates to new format
function migrateOldCertificates(): void {
  const oldData = localStorage.getItem(OLD_STORAGE_KEY);
  const newData = localStorage.getItem(STORAGE_KEY);
  
  // Only migrate if old data exists and new data doesn't
  if (oldData && !newData) {
    try {
      const oldCerts = JSON.parse(oldData) as any[];
      const refs: CertificateReference[] = [];
      
      oldCerts.forEach(cert => {
        // Extract CIDs from old certificate format
        if (cert.contentCID && cert.walletAddress) {
          refs.push({
            id: cert.id || `cert_${Date.now()}_${Math.random().toString(36).substring(7)}`,
            certificateCID: '', // Old format didn't store this separately
            contentCID: cert.contentCID,
            walletAddress: cert.walletAddress,
            timestamp: cert.timestamp || new Date().toISOString(),
            type: cert.modelInfo?.type || 'text',
          });
        }
      });
      
      if (refs.length > 0) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(refs));
        console.log(`Migrated ${refs.length} certificates to new format`);
      }
    } catch (error) {
      console.error('Error migrating old certificates:', error);
    }
  }
}

// Save only certificate reference (CID) to localStorage
export function saveCertificateReference(
  certificateCID: string,
  contentCID: string,
  walletAddress: string,
  type: 'text' | 'image' | 'music'
): string {
  const id = `cert_${Date.now()}_${Math.random().toString(36).substring(7)}`;
  
  const ref: CertificateReference = {
    id,
    certificateCID,
    contentCID,
    walletAddress,
    timestamp: new Date().toISOString(),
    type,
  };

  const existing = getCertificateReferences();
  existing.push(ref);
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
  return id;
}

// Fetch all certificate files from Pinata
export async function fetchCertificatesFromPinata(): Promise<CertificateReference[]> {
  try {
    const response = await fetch('https://api.pinata.cloud/data/pinList?status=pinned&pageLimit=1000', {
      headers: {
        'Authorization': `Bearer ${PINATA_JWT}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch from Pinata');
    }

    const data = await response.json();
    const refs: CertificateReference[] = [];

    // Filter for certificate files
    const certificateFiles = data.rows.filter((row: any) => 
      row.metadata?.name?.startsWith('certificate-')
    );

    console.log(`Found ${certificateFiles.length} certificates in Pinata`);

    for (const file of certificateFiles) {
      // Fetch the certificate to get metadata
      const cert = await fetchCertificateFromIPFS(file.ipfs_pin_hash);
      if (cert) {
        refs.push({
          id: `cert_${file.date_pinned}_${file.ipfs_pin_hash.substring(0, 8)}`,
          certificateCID: file.ipfs_pin_hash,
          contentCID: cert.contentCID,
          walletAddress: cert.walletAddress,
          timestamp: cert.timestamp,
          type: cert.modelInfo.type,
        });
      }
    }

    return refs;
  } catch (error) {
    console.error('Error fetching certificates from Pinata:', error);
    return [];
  }
}

// Sync certificates from Pinata to localStorage
export async function syncCertificatesFromPinata(): Promise<void> {
  console.log('Syncing certificates from Pinata...');
  const pinataRefs = await fetchCertificatesFromPinata();
  
  if (pinataRefs.length > 0) {
    // Merge with existing refs (avoid duplicates)
    const existingRefs = getCertificateReferences();
    const existingCIDs = new Set(existingRefs.map(r => r.certificateCID));
    
    const newRefs = pinataRefs.filter(r => !existingCIDs.has(r.certificateCID));
    
    if (newRefs.length > 0) {
      const allRefs = [...existingRefs, ...newRefs];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(allRefs));
      console.log(`Synced ${newRefs.length} new certificates from Pinata`);
    } else {
      console.log('All Pinata certificates already in localStorage');
    }
  }
}

// Get all certificate references
export function getCertificateReferences(): CertificateReference[] {
  // Run migration on first access
  migrateOldCertificates();
  
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return [];
  
  try {
    return JSON.parse(stored);
  } catch (error) {
    console.error('Error parsing certificate references:', error);
    return [];
  }
}

// Fetch certificate from Pinata by CID (with timeout and retry)
export async function fetchCertificateFromIPFS(certificateCID: string): Promise<NotarizationCertificate | null> {
  const gateways = [
    `https://gateway.pinata.cloud/ipfs/${certificateCID}`,
    `https://ipfs.io/ipfs/${certificateCID}`, // Fallback gateway
  ];
  
  for (let i = 0; i < gateways.length; i++) {
    try {
      const response = await fetchWithTimeout(gateways[i], 8000);
      if (!response.ok) {
        if (i < gateways.length - 1) continue; // Try next gateway
        throw new Error('Failed to fetch certificate');
      }
      return await response.json();
    } catch (error) {
      console.error(`Error fetching certificate from gateway ${i + 1}:`, error);
      if (i === gateways.length - 1) return null;
    }
  }
  return null;
}

// Fetch content from Pinata by CID (with timeout and multiple gateways)
export async function fetchContentFromIPFS(contentCID: string): Promise<string | Blob | null> {
  const gateways = [
    `https://gateway.pinata.cloud/ipfs/${contentCID}`,
    `https://ipfs.io/ipfs/${contentCID}`, // Fallback gateway
  ];
  
  for (let i = 0; i < gateways.length; i++) {
    try {
      const response = await fetchWithTimeout(gateways[i], 10000);
      if (!response.ok) {
        if (i < gateways.length - 1) continue; // Try next gateway
        throw new Error('Failed to fetch content');
      }
      
      const contentType = response.headers.get('content-type');
      if (contentType?.includes('image')) {
        return await response.blob();
      } else {
        return await response.text();
      }
    } catch (error) {
      console.error(`Error fetching content from gateway ${i + 1}:`, error);
      if (i === gateways.length - 1) return null;
    }
  }
  return null;
}

// Cache for fetched certificates (in-memory)
const certificateCache = new Map<string, StoredCertificate>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
const cacheTimestamps = new Map<string, number>();

// Fetch certificate with timeout
async function fetchWithTimeout(url: string, timeoutMs: number = 10000): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  
  try {
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);
    return response;
  } catch (error) {
    clearTimeout(timeout);
    throw error;
  }
}

// Fetch single certificate with caching
async function fetchSingleCertificate(ref: CertificateReference): Promise<StoredCertificate | null> {
  // Check cache first
  const cacheKey = ref.certificateCID;
  const cachedTime = cacheTimestamps.get(cacheKey);
  
  if (cachedTime && Date.now() - cachedTime < CACHE_DURATION) {
    const cached = certificateCache.get(cacheKey);
    if (cached) {
      console.log(`Using cached certificate ${ref.id}`);
      return cached;
    }
  }
  
  // Skip if no certificate CID
  if (!ref.certificateCID) {
    console.warn(`Skipping certificate ${ref.id} - no certificate CID`);
    return null;
  }
  
  console.log(`Fetching certificate ${ref.id} from IPFS:`, ref.certificateCID);
  
  try {
    const cert = await fetchCertificateFromIPFS(ref.certificateCID);
    if (!cert) return null;
    
    const storedCert: StoredCertificate = {
      ...cert,
      id: ref.id,
      certificateCID: ref.certificateCID,
    };
    
    // Fetch content preview with timeout
    console.log(`Fetching content for ${ref.id}:`, ref.contentCID);
    const content = await fetchContentFromIPFS(ref.contentCID);
    if (content) {
      if (typeof content === 'string') {
        storedCert.contentPreview = content.substring(0, 200);
      } else {
        storedCert.previewUrl = URL.createObjectURL(content);
      }
    }
    
    // Cache the result
    certificateCache.set(cacheKey, storedCert);
    cacheTimestamps.set(cacheKey, Date.now());
    
    console.log(`Successfully loaded certificate ${ref.id}`);
    return storedCert;
  } catch (error) {
    console.error(`Failed to fetch certificate ${ref.id}:`, error);
    return null;
  }
}

// Get all certificates with data from IPFS (parallel fetching)
export async function getCertificates(): Promise<StoredCertificate[]> {
  const refs = getCertificateReferences();
  console.log('Certificate references found:', refs.length);
  
  if (refs.length === 0) {
    console.log('No certificate references in localStorage');
    return [];
  }
  
  // Fetch all certificates in parallel
  console.log('Fetching certificates in parallel...');
  const startTime = Date.now();
  
  const certificatePromises = refs.map(ref => fetchSingleCertificate(ref));
  const results = await Promise.allSettled(certificatePromises);
  
  const certificates: StoredCertificate[] = [];
  results.forEach((result, index) => {
    if (result.status === 'fulfilled' && result.value) {
      certificates.push(result.value);
    } else if (result.status === 'rejected') {
      console.error(`Failed to fetch certificate ${refs[index].id}:`, result.reason);
    }
  });
  
  const duration = Date.now() - startTime;
  console.log(`Total certificates loaded: ${certificates.length}/${refs.length} in ${duration}ms`);
  
  return certificates;
}

// Get certificates with progressive loading callback
export async function getCertificatesProgressive(
  onProgress?: (current: number, total: number, cert: StoredCertificate) => void
): Promise<StoredCertificate[]> {
  const refs = getCertificateReferences();
  console.log('Certificate references found:', refs.length);
  
  if (refs.length === 0) {
    console.log('No certificate references in localStorage');
    return [];
  }
  
  console.log('Fetching certificates progressively...');
  const startTime = Date.now();
  
  const certificates: StoredCertificate[] = [];
  let loadedCount = 0;
  
  // Fetch in parallel but report progress as each one completes
  const promises = refs.map(async (ref, index) => {
    try {
      const cert = await fetchSingleCertificate(ref);
      if (cert) {
        certificates.push(cert);
        loadedCount++;
        if (onProgress) {
          onProgress(loadedCount, refs.length, cert);
        }
      }
    } catch (error) {
      console.error(`Failed to fetch certificate ${ref.id}:`, error);
      loadedCount++;
      if (onProgress) {
        onProgress(loadedCount, refs.length, null as any);
      }
    }
  });
  
  await Promise.allSettled(promises);
  
  const duration = Date.now() - startTime;
  console.log(`Total certificates loaded: ${certificates.length}/${refs.length} in ${duration}ms`);
  
  return certificates;
}

// Get certificate by ID
export async function getCertificateById(id: string): Promise<StoredCertificate | null> {
  const certs = await getCertificates();
  return certs.find(cert => cert.id === id) || null;
}

// Delete certificate reference
export function deleteCertificate(id: string): boolean {
  const refs = getCertificateReferences();
  const filtered = refs.filter(ref => ref.id !== id);
  
  if (filtered.length === refs.length) return false;
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  return true;
}

// Get certificates by wallet address
export async function getCertificatesByWallet(walletAddress: string): Promise<StoredCertificate[]> {
  const certs = await getCertificates();
  return certs.filter(
    cert => cert.walletAddress.toLowerCase() === walletAddress.toLowerCase()
  );
}

// Get certificates by type
export async function getCertificatesByType(type: 'text' | 'image' | 'music'): Promise<StoredCertificate[]> {
  const certs = await getCertificates();
  return certs.filter(cert => cert.modelInfo.type === type);
}

// Search certificates
export async function searchCertificates(query: string): Promise<StoredCertificate[]> {
  const lowerQuery = query.toLowerCase();
  const certs = await getCertificates();
  return certs.filter(cert => 
    cert.prompt?.toLowerCase().includes(lowerQuery) ||
    cert.contentPreview?.toLowerCase().includes(lowerQuery) ||
    cert.modelInfo.model.toLowerCase().includes(lowerQuery)
  );
}

// Legacy function for backward compatibility
export function saveCertificate(certificate: NotarizationCertificate, previewUrl?: string, contentPreview?: string): string {
  // This is now just a wrapper that saves references
  // The actual certificate is already on IPFS
  return saveCertificateReference(
    '', // Certificate CID will be set by NotarizationButton
    certificate.contentCID,
    certificate.walletAddress,
    certificate.modelInfo.type
  );
}
