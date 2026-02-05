const { expect } = require("chai");
const { ethers } = require("hardhat");
const { MerkleTree } = require("merkletreejs");
const keccak256 = require("keccak256");


describe("MyNFT", function () {
    let nft;
    let owner, addr1, addr2, addr3, addr4, addr5;
    let merkleTree;
    let merkleRoot;
    let allowlist;

    const NAME = "MyNFT Collection";
    const SYMBOL = "MNFT";
    const BASE_URI = "ipfs://QmUnrevealedCID/";
    const REVEALED_URI = "ipfs://QmRevealedCID/";
    const ROYALTY_FEE = 500; // 5%
    const PRICE = ethers.parseEther("0.01");
    const MAX_SUPPLY = 10000;
    const MAX_PER_WALLET = 5;

    beforeEach(async function () {
        [owner, addr1, addr2, addr3, addr4, addr5] = await ethers.getSigners();

        // Create allowlist and Merkle tree
        allowlist = [addr1.address, addr2.address, addr3.address];
        const leafNodes = allowlist.map(addr => keccak256(addr));
        merkleTree = new MerkleTree(leafNodes, keccak256, { sortPairs: true });
        merkleRoot = merkleTree.getRoot();

        // Deploy contract
        const MyNFT = await ethers.getContractFactory("MyNFT");
        nft = await MyNFT.deploy(NAME, SYMBOL, BASE_URI, ROYALTY_FEE);
        await nft.waitForDeployment();

        // Set initial configuration
        await nft.setPrice(PRICE);
        await nft.setMerkleRoot("0x" + merkleRoot.toString("hex"));
        await nft.setRevealedURI(REVEALED_URI);
    });

    describe("Deployment", function () {
        it("Should set the correct name and symbol", async function () {
            expect(await nft.name()).to.equal(NAME);
            expect(await nft.symbol()).to.equal(SYMBOL);
        });

        it("Should set the correct owner", async function () {
            expect(await nft.owner()).to.equal(owner.address);
        });

        it("Should set the correct max supply", async function () {
            expect(await nft.MAX_SUPPLY()).to.equal(MAX_SUPPLY);
        });

        it("Should set the correct max per wallet", async function () {
            expect(await nft.MAX_PER_WALLET()).to.equal(MAX_PER_WALLET);
        });

        it("Should start in Paused state", async function () {
            expect(await nft.saleState()).to.equal(0); // Paused
        });

        it("Should support ERC721 interface", async function () {
            expect(await nft.supportsInterface("0x80ac58cd")).to.be.true;
        });

        it("Should support ERC2981 interface", async function () {
            expect(await nft.supportsInterface("0x2a55205a")).to.be.true;
        });
    });

    describe("Access Control", function () {
        it("Should allow only owner to set price", async function () {
            await expect(
                nft.connect(addr1).setPrice(ethers.parseEther("0.02"))
            ).to.be.revertedWithCustomError(nft, "OwnableUnauthorizedAccount");

            await nft.setPrice(ethers.parseEther("0.02"));
            expect(await nft.price()).to.equal(ethers.parseEther("0.02"));
        });

        it("Should allow only owner to set Merkle root", async function () {
            const newRoot = "0x" + Buffer.alloc(32, 1).toString("hex");
            await expect(
                nft.connect(addr1).setMerkleRoot(newRoot)
            ).to.be.revertedWithCustomError(nft, "OwnableUnauthorizedAccount");

            await nft.setMerkleRoot(newRoot);
            expect(await nft.merkleRoot()).to.equal(newRoot);
        });

        it("Should allow only owner to set sale state", async function () {
            await expect(
                nft.connect(addr1).setSaleState(1)
            ).to.be.revertedWithCustomError(nft, "OwnableUnauthorizedAccount");

            await nft.setSaleState(1);
            expect(await nft.saleState()).to.equal(1);
        });

        it("Should allow only owner to reveal", async function () {
            await expect(
                nft.connect(addr1).reveal()
            ).to.be.revertedWithCustomError(nft, "OwnableUnauthorizedAccount");

            await nft.reveal();
            expect(await nft.isRevealed()).to.be.true;
        });

        it("Should allow only owner to withdraw", async function () {
            await expect(
                nft.connect(addr1).withdraw()
            ).to.be.revertedWithCustomError(nft, "OwnableUnauthorizedAccount");
        });
    });

    describe("Allowlist Minting", function () {
        beforeEach(async function () {
            await nft.setSaleState(1); // Allowlist
        });

        it("Should mint with valid proof", async function () {
            const leaf = keccak256(addr1.address);
            const proof = merkleTree.getHexProof(leaf);

            await nft.connect(addr1).allowlistMint(proof, 1, { value: PRICE });

            expect(await nft.balanceOf(addr1.address)).to.equal(1);
            expect(await nft.totalSupply()).to.equal(1);
            expect(await nft.ownerOf(1)).to.equal(addr1.address);
        });

        it("Should revert with invalid proof", async function () {
            const leaf = keccak256(addr4.address); // Not in allowlist
            const proof = merkleTree.getHexProof(leaf);

            await expect(
                nft.connect(addr4).allowlistMint(proof, 1, { value: PRICE })
            ).to.be.revertedWithCustomError(nft, "InvalidMerkleProof");
        });

        it("Should revert when not in allowlist", async function () {
            const leaf = keccak256(addr1.address);
            const proof = merkleTree.getHexProof(leaf);

            await expect(
                nft.connect(addr4).allowlistMint(proof, 1, { value: PRICE })
            ).to.be.revertedWithCustomError(nft, "InvalidMerkleProof");
        });

        it("Should revert with insufficient payment", async function () {
            const leaf = keccak256(addr1.address);
            const proof = merkleTree.getHexProof(leaf);

            await expect(
                nft.connect(addr1).allowlistMint(proof, 1, { value: ethers.parseEther("0.005") })
            ).to.be.revertedWithCustomError(nft, "InsufficientFunds");
        });

        it("Should revert when exceeding max per wallet", async function () {
            const leaf = keccak256(addr1.address);
            const proof = merkleTree.getHexProof(leaf);

            await expect(
                nft.connect(addr1).allowlistMint(proof, 6, { value: PRICE * 6n })
            ).to.be.revertedWithCustomError(nft, "ExceedsMaxPerWallet");
        });

        it("Should allow minting up to max per wallet", async function () {
            const leaf = keccak256(addr1.address);
            const proof = merkleTree.getHexProof(leaf);

            await nft.connect(addr1).allowlistMint(proof, 3, { value: PRICE * 3n });
            await nft.connect(addr1).allowlistMint(proof, 2, { value: PRICE * 2n });

            expect(await nft.balanceOf(addr1.address)).to.equal(5);
            expect(await nft.mintedPerWallet(addr1.address)).to.equal(5);
        });

        it("Should revert when sale state is not Allowlist", async function () {
            await nft.setSaleState(0); // Paused
            const leaf = keccak256(addr1.address);
            const proof = merkleTree.getHexProof(leaf);

            await expect(
                nft.connect(addr1).allowlistMint(proof, 1, { value: PRICE })
            ).to.be.revertedWithCustomError(nft, "InvalidSaleState");
        });

        it("Should revert with zero quantity", async function () {
            const leaf = keccak256(addr1.address);
            const proof = merkleTree.getHexProof(leaf);

            await expect(
                nft.connect(addr1).allowlistMint(proof, 0, { value: 0 })
            ).to.be.revertedWithCustomError(nft, "InvalidQuantity");
        });
    });

    describe("Public Minting", function () {
        beforeEach(async function () {
            await nft.setSaleState(2); // Public
        });

        it("Should mint in public sale", async function () {
            await nft.connect(addr4).publicMint(1, { value: PRICE });

            expect(await nft.balanceOf(addr4.address)).to.equal(1);
            expect(await nft.totalSupply()).to.equal(1);
        });

        it("Should mint multiple tokens", async function () {
            await nft.connect(addr4).publicMint(3, { value: PRICE * 3n });

            expect(await nft.balanceOf(addr4.address)).to.equal(3);
            expect(await nft.totalSupply()).to.equal(3);
        });

        it("Should revert with insufficient payment", async function () {
            await expect(
                nft.connect(addr4).publicMint(1, { value: ethers.parseEther("0.005") })
            ).to.be.revertedWithCustomError(nft, "InsufficientFunds");
        });

        it("Should revert when exceeding max per wallet", async function () {
            await expect(
                nft.connect(addr4).publicMint(6, { value: PRICE * 6n })
            ).to.be.revertedWithCustomError(nft, "ExceedsMaxPerWallet");
        });

        it("Should revert when sale state is not Public", async function () {
            await nft.setSaleState(0); // Paused

            await expect(
                nft.connect(addr4).publicMint(1, { value: PRICE })
            ).to.be.revertedWithCustomError(nft, "InvalidSaleState");
        });

        it("Should revert with zero quantity", async function () {
            await expect(
                nft.connect(addr4).publicMint(0, { value: 0 })
            ).to.be.revertedWithCustomError(nft, "InvalidQuantity");
        });
    });

    describe("Reveal Mechanism", function () {
        beforeEach(async function () {
            await nft.setSaleState(2);
            await nft.connect(addr1).publicMint(1, { value: PRICE });
        });

        it("Should return unrevealed URI before reveal", async function () {
            const uri = await nft.tokenURI(1);
            expect(uri).to.equal(BASE_URI + "1.json");
        });

        it("Should return revealed URI after reveal", async function () {
            await nft.reveal();
            const uri = await nft.tokenURI(1);
            expect(uri).to.equal(REVEALED_URI + "1.json");
        });

        it("Should emit Revealed event", async function () {
            await expect(nft.reveal())
                .to.emit(nft, "Revealed")
                .withArgs(REVEALED_URI);
        });

        it("Should only allow owner to reveal", async function () {
            await expect(
                nft.connect(addr1).reveal()
            ).to.be.revertedWithCustomError(nft, "OwnableUnauthorizedAccount");
        });
    });

    describe("Pause/Unpause", function () {
        it("Should pause minting", async function () {
            await nft.setSaleState(2); // Public
            await nft.pause();

            expect(await nft.saleState()).to.equal(0); // Paused

            await expect(
                nft.connect(addr1).publicMint(1, { value: PRICE })
            ).to.be.revertedWithCustomError(nft, "InvalidSaleState");
        });

        it("Should unpause to Allowlist", async function () {
            await nft.unpause(1); // Allowlist
            expect(await nft.saleState()).to.equal(1);
        });

        it("Should unpause to Public", async function () {
            await nft.unpause(2); // Public
            expect(await nft.saleState()).to.equal(2);
        });

        it("Should revert when unpausing to Paused", async function () {
            await expect(
                nft.unpause(0)
            ).to.be.revertedWithCustomError(nft, "InvalidSaleState");
        });
    });

    describe("Withdrawal", function () {
        beforeEach(async function () {
            await nft.setSaleState(2);
            await nft.connect(addr1).publicMint(5, { value: PRICE * 5n });
        });

        it("Should withdraw funds to owner", async function () {
            const initialBalance = await ethers.provider.getBalance(owner.address);
            const contractBalance = await ethers.provider.getBalance(await nft.getAddress());

            const tx = await nft.withdraw();
            const receipt = await tx.wait();
            const gasCost = receipt.gasUsed * receipt.gasPrice;

            const finalBalance = await ethers.provider.getBalance(owner.address);
            expect(finalBalance).to.equal(initialBalance + contractBalance - gasCost);
        });

        it("Should only allow owner to withdraw", async function () {
            await expect(
                nft.connect(addr1).withdraw()
            ).to.be.revertedWithCustomError(nft, "OwnableUnauthorizedAccount");
        });

        it("Should set contract balance to zero", async function () {
            await nft.withdraw();
            const balance = await ethers.provider.getBalance(await nft.getAddress());
            expect(balance).to.equal(0);
        });
    });

    describe("Royalty", function () {
        it("Should return correct royalty info", async function () {
            const salePrice = ethers.parseEther("1");
            const [receiver, royaltyAmount] = await nft.royaltyInfo(1, salePrice);

            expect(receiver).to.equal(owner.address);
            expect(royaltyAmount).to.equal(salePrice * 500n / 10000n); // 5%
        });

        it("Should allow owner to update royalty", async function () {
            await nft.setDefaultRoyalty(addr1.address, 1000); // 10%

            const salePrice = ethers.parseEther("1");
            const [receiver, royaltyAmount] = await nft.royaltyInfo(1, salePrice);

            expect(receiver).to.equal(addr1.address);
            expect(royaltyAmount).to.equal(salePrice * 1000n / 10000n);
        });
    });

    describe("Events", function () {
        beforeEach(async function () {
            await nft.setSaleState(2);
        });

        it("Should emit Minted event", async function () {
            await expect(nft.connect(addr1).publicMint(2, { value: PRICE * 2n }))
                .to.emit(nft, "Minted")
                .withArgs(addr1.address, 2, 1);
        });

        it("Should emit SaleStateChanged event", async function () {
            await expect(nft.setSaleState(1))
                .to.emit(nft, "SaleStateChanged")
                .withArgs(1);
        });

        it("Should emit PriceUpdated event", async function () {
            const newPrice = ethers.parseEther("0.02");
            await expect(nft.setPrice(newPrice))
                .to.emit(nft, "PriceUpdated")
                .withArgs(newPrice);
        });

        it("Should emit MerkleRootUpdated event", async function () {
            const newRoot = "0x" + Buffer.alloc(32, 1).toString("hex");
            await expect(nft.setMerkleRoot(newRoot))
                .to.emit(nft, "MerkleRootUpdated")
                .withArgs(newRoot);
        });
    });
});
