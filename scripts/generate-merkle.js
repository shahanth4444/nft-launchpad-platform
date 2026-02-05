import { MerkleTree } from 'merkletreejs';
import keccak256 from 'keccak256';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Generate Merkle tree from allowlist addresses
 * Reads allowlist.json and outputs the Merkle root
 */
async function main() {
    // Read allowlist
    const allowlistPath = path.join(__dirname, '..', 'allowlist.json');

    if (!fs.existsSync(allowlistPath)) {
        console.error('❌ allowlist.json not found!');
        console.log('Creating sample allowlist.json...');

        // Create sample allowlist with Hardhat test accounts
        const sampleAllowlist = [
            "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266", // Hardhat account 0
            "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", // Hardhat account 1
            "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", // Hardhat account 2
            "0x90F79bf6EB2c4f870365E785982E1f101E93b906", // Hardhat account 3
            "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65", // Hardhat account 4
        ];

        fs.writeFileSync(allowlistPath, JSON.stringify(sampleAllowlist, null, 2));
        console.log('✅ Created sample allowlist.json with 5 addresses');
    }

    const allowlist = JSON.parse(fs.readFileSync(allowlistPath, 'utf8'));

    if (!Array.isArray(allowlist) || allowlist.length === 0) {
        throw new Error('Allowlist must be a non-empty array of addresses');
    }

    console.log(`📋 Processing ${allowlist.length} addresses...`);

    // Create leaf nodes by hashing addresses
    const leafNodes = allowlist.map(addr => keccak256(addr));

    // Create Merkle tree
    const merkleTree = new MerkleTree(leafNodes, keccak256, { sortPairs: true });

    // Get Merkle root
    const root = merkleTree.getRoot();
    const rootHex = '0x' + root.toString('hex');

    console.log('\n✅ Merkle Tree Generated Successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`📊 Total Addresses: ${allowlist.length}`);
    console.log(`🌳 Merkle Root: ${rootHex}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // Save Merkle tree data for frontend
    const merkleData = {
        root: rootHex,
        allowlist: allowlist,
        tree: merkleTree.getHexLayers(),
    };

    const outputPath = path.join(__dirname, '..', 'merkle-tree.json');
    fs.writeFileSync(outputPath, JSON.stringify(merkleData, null, 2));
    console.log(`💾 Merkle tree data saved to: merkle-tree.json\n`);

    // Generate sample proofs for verification
    console.log('📝 Sample Proofs:');
    allowlist.slice(0, 3).forEach((addr, idx) => {
        const leaf = keccak256(addr);
        const proof = merkleTree.getHexProof(leaf);
        console.log(`\nAddress ${idx + 1}: ${addr}`);
        console.log(`Proof: ${JSON.stringify(proof)}`);
    });

    return rootHex;
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });

export { main };

