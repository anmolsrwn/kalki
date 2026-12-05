# User Guide: Steganographic Certificate Embedding & Verification

## 🎨 For Artists: Embedding Certificates in Your Artwork

### Step 1: Generate Your AI Art
1. Navigate to the **Image** page
2. Enter your creative prompt
3. Generate your artwork
4. **Important**: Capture your biometric image when prompted
5. Sign the certificate with MetaMask

### Step 2: View Your Certificate
1. Go to **Certificates** page
2. Find your artwork in the list
3. Click the **View** button
4. Your certificate viewer will open

### Step 3: Create Embedded Image
In the certificate viewer, scroll down to find the **"Steganography-based Integrity"** section (purple/blue gradient box).

**Option A: Invisible Embedding**
1. Click the **"Embedded Image"** button
2. Wait for processing (usually 2-5 seconds)
3. Your image downloads automatically as PNG
4. ✅ Certificate is now invisibly embedded in the image!

**Option B: Visual Proof**
1. Click the **"Visual Proof"** button
2. Wait for processing
3. Downloads image with visible certificate metadata panel
4. Perfect for sharing on social media or presentations

### What Gets Embedded?
The embedded data includes:
- 🔐 Your content hash
- 👤 Your wallet address (creator identity)
- ⏰ Creation timestamp
- 🔗 Chain of trust hash
- ✍️ MetaMask signature
- 🌲 Merkle tree of image chunks
- 🎯 Individual chunk integrity hashes

### Important Notes
- ⚠️ **Always save as PNG** - JPEG compression destroys embedded data
- ⚠️ **Don't resize or edit** the embedded image
- ✅ **Share freely** - anyone can verify your authorship
- ✅ **No blockchain needed** for verification

---

## 🔍 For Collectors: Verifying Artwork Authenticity

### Step 1: Get the Image
- Download the artwork from the artist
- Ensure it's in PNG format
- Make sure it claims to have an embedded certificate

### Step 2: Navigate to Verify Page
1. Go to **Verify** in the navigation menu
2. You'll see the verification interface

### Step 3: Upload Image
1. Click **"Select Image"** button (or drag and drop)
2. Choose the image file
3. Preview appears below

### Step 4: Verify
1. Click the **"Verify Certificate"** button
2. Wait 2-5 seconds for processing
3. View the results!

### Understanding Results

**✅ Green "Certificate Verified"**
- Image contains valid embedded certificate
- Merkle tree is intact
- No tampering detected
- Creator identity confirmed

**❌ Red "Verification Failed"**
- No embedded certificate found, OR
- Image has been tampered with, OR
- Embedded data is corrupted

### What You Can See

If verification passes, you'll see:
- **Merkle Root Hash** - Overall integrity fingerprint
- **Content Hash** - Original content identifier
- **Wallet Address** - Creator's verified identity
- **Timestamp** - When art was created
- **Chain of Trust Hash** - Links all components
- **Chunk Verification** - Sample of individual chunks

### Copy & Verify
- Click "Copy" next to any hash
- Verify on blockchain explorers
- Share with others for independent verification

---

## 🛡️ Security Best Practices

### For Artists
1. **Keep Original Embedded Image**
   - This is your proof of authorship
   - Store securely (cloud backup recommended)

2. **Share Wisely**
   - Share embedded image publicly
   - Keep your biometric image private
   - Never share your MetaMask private key

3. **Version Control**
   - Name files descriptively: `art-embedded-2025-11-06.png`
   - Track which version has embedding

### For Collectors
1. **Verify Before Purchase**
   - Always verify authenticity first
   - Check wallet address matches claimed artist

2. **Ask for Embedded Version**
   - Request PNG with embedded certificate
   - Don't accept JPEG or compressed versions

3. **Independent Verification**
   - Use the /verify page yourself
   - Don't trust screenshots of verification

---

## 🔧 Technical Details

### How It Works (Simple Explanation)

**Embedding:**
1. Image is split into tiny 64×64 pixel chunks
2. Each chunk gets a unique fingerprint (hash)
3. All fingerprints form a tree structure (Merkle tree)
4. Certificate data + tree stored invisibly in pixels
5. Uses Least Significant Bit (LSB) modification
6. Changes are invisible to human eye

**Verification:**
1. Hidden data extracted from pixels
2. Merkle tree rebuilt from chunks
3. Root hash compared with embedded one
4. If match: ✅ Valid, If different: ❌ Tampered

### What Makes It Secure?
- 🔐 **Cryptographic Hashing** (SHA-256)
- ✍️ **MetaMask Signatures** (EIP-191)
- 🌲 **Merkle Tree** (tamper detection)
- 👤 **Wallet Verification** (creator proof)
- 🔗 **Chain of Trust** (links all components)

---

## ❓ Common Questions

### Q: Can someone steal my embedded image and claim it's theirs?
**A:** No! The embedded certificate contains YOUR wallet signature. They can't forge your MetaMask signature without your private key.

### Q: What happens if I resize the image?
**A:** The embedded data will be lost. Always keep the original embedded version.

### Q: Can I embed a certificate after downloading from IPFS?
**A:** Yes! As long as you have the certificate data and the original image.

### Q: Does this work with JPEG?
**A:** No. JPEG compression destroys the embedded data. Must use PNG (lossless).

### Q: How big can the image be?
**A:** Recommended max: 2048×2048 pixels. Larger images take longer to process.

### Q: Can I see the embedded data?
**A:** Not with the naked eye - it's invisible! Use the /verify page to extract and view it.

### Q: Is my biometric image embedded?
**A:** No. Only the certificate hashes are embedded. Your biometric stays on IPFS.

### Q: Can someone verify my art without blockchain?
**A:** Yes! The embedded data is self-contained. Internet connection only needed to check IPFS links.

---

## 🚀 Quick Start Checklist

### Artists:
- [ ] Generate art with certificate
- [ ] Open certificate viewer
- [ ] Click "Embedded Image"
- [ ] Download PNG
- [ ] Keep original safe
- [ ] Share embedded version publicly

### Collectors:
- [ ] Get artwork from artist
- [ ] Ensure PNG format
- [ ] Go to /verify page
- [ ] Upload image
- [ ] Click verify
- [ ] Check results
- [ ] Verify wallet address

---

## 📞 Support

If verification fails unexpectedly:
1. Check file format (must be PNG)
2. Ensure image hasn't been edited
3. Try re-downloading from artist
4. Contact artist for original embedded version

If embedding fails:
1. Check image size (max 2048×2048 recommended)
2. Ensure browser supports OffscreenCanvas
3. Try refreshing the page
4. Clear browser cache and retry

---

## 🎓 Learn More

- Read `STEGANOGRAPHY.md` for technical deep-dive
- Review `IMPLEMENTATION_SUMMARY.md` for architecture
- Check certificate viewer for live examples
- Explore /verify page for hands-on learning

---

**Remember**: This system provides cryptographic proof of authorship that travels with your artwork. No centralized service required. Your art, your proof, your control! 🎨🔐
