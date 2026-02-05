import hre from "hardhat";
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
    console.log("🚀 Starting NFT Contract Deployment...\n");

    // Contract parameters
    const NAME = "MyNFT Collection";
    const SYMBOL = "MNFT";
    const BASE_URI = "ipfs://QmUnrevealedCID/"; // Placeholder - replace with actual IPFS CID
    const ROYALTY_FEE = 500; // 5% royalty (500/10000)

    console.log("📋 Deployment Parameters:");
    console.log(`   Name: ${NAME}`);
    console.log(`   Symbol: ${SYMBOL}`);
    console.log(`   Base URI: ${BASE_URI}`);
    console.log(`   Royalty: ${ROYALTY_FEE / 100}%\n`);

    // Deploy contract
    console.log("⏳ Deploying MyNFT contract...");
    const MyNFT = await hre.ethers.getContractFactory("MyNFT");
    const nft = await MyNFT.deploy(NAME, SYMBOL, BASE_URI, ROYALTY_FEE);

    await nft.waitForDeployment();
    const contractAddress = await nft.getAddress();

    console.log(`✅ MyNFT deployed to: ${contractAddress}\n`);

    // Set initial configuration
    console.log("⚙️  Setting initial configuration...");

    // Set mint price (0.01 ETH)
    const price = hre.ethers.parseEther("0.01");
    await nft.setPrice(price);
    console.log(`   ✓ Price set to: 0.01 ETH`);

    // Set revealed URI (placeholder)
    const revealedURI = "ipfs://QmRevealedCID/"; // Replace with actual IPFS CID
    await nft.setRevealedURI(revealedURI);
    console.log(`   ✓ Revealed URI set`);

    // Load and set Merkle root if available
    const merkleTreePath = path.join(__dirname, '..', 'merkle-tree.json');
    if (fs.existsSync(merkleTreePath)) {
        const merkleData = JSON.parse(fs.readFileSync(merkleTreePath, 'utf8'));
        await nft.setMerkleRoot(merkleData.root);
        console.log(`   ✓ Merkle root set: ${merkleData.root}`);
    } else {
        console.log(`   ⚠️  No merkle-tree.json found. Run 'node scripts/generate-merkle.js' first.`);
    }

    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("✅ Deployment Complete!");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log(`📍 Contract Address: ${contractAddress}`);
    console.log(`🌐 Network: ${hre.network.name}`);
    console.log(`⛽ Gas Used: Check transaction receipt`);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

    // Save deployment info for frontend
    const deploymentInfo = {
        address: contractAddress,
        network: hre.network.name,
        chainId: hre.network.config.chainId,
        deployer: (await hre.ethers.getSigners())[0].address,
        timestamp: new Date().toISOString(),
        abi: JSON.parse(nft.interface.formatJson()),
    };

    const outputPath = path.join(__dirname, '..', 'frontend', 'contracts', 'MyNFT.json');
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, JSON.stringify(deploymentInfo, null, 2));
    console.log(`💾 Deployment info saved to: frontend/contracts/MyNFT.json\n`);

    // Verification instructions
    if (hre.network.name !== 'localhost' && hre.network.name !== 'hardhat') {
        console.log("📝 To verify on Etherscan, run:");
        console.log(`npx hardhat verify --network ${hre.network.name} ${contractAddress} "${NAME}" "${SYMBOL}" "${BASE_URI}" ${ROYALTY_FEE}\n`);
    }

    return contractAddress;
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });

export { main };
