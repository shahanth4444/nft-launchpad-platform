# NFT Launchpad - Generative NFT Collection Platform

[![Solidity](https://img.shields.io/badge/Solidity-0.8.20-blue?style=for-the-badge&logo=solidity)](https://soliditylang.org/)
[![Hardhat](https://img.shields.io/badge/Hardhat-2.19.0-yellow?style=for-the-badge&logo=ethereum)](https://hardhat.org/)
[![Next.js](https://img.shields.io/badge/Next.js-16.1-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker)](https://www.docker.com/)

A production-grade NFT launchpad featuring **ERC-721** smart contracts with **ERC-2981 royalties**, **Merkle tree allowlist** verification, phased minting, reveal mechanism, and a modern **Next.js** minting DApp with **RainbowKit** wallet integration.

## 🚀 Features

- ✅ **ERC-721 + ERC-2981** - NFT standard with built-in royalty support
- ✅ **Merkle Tree Allowlist** - Gas-efficient whitelist verification
- ✅ **Phased Minting** - Allowlist → Public sale progression
- ✅ **Reveal Mechanism** - Post-mint metadata reveal for excitement
- ✅ **Gas Optimized** - Custom errors, no ERC721Enumerable, batch minting
- ✅ **RainbowKit Integration** - Seamless wallet connection
- ✅ **Real-time Data** - Live contract stats and transaction feedback
- ✅ **Docker Orchestration** - One-command deployment
- ✅ **Comprehensive Testing** - 90%+ test coverage

## 📋 Table of Contents

- [System Architecture](#-system-architecture)
- [Project Structure](#-project-structure)
- [Quick Start](#-quick-start)
- [Docker Deployment](#-docker-deployment)
- [Development](#-development)
- [Testing](#-testing)
- [Deployment](#-deployment)
- [Core Requirements](#-core-requirements)

## 🏗️ System Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph "Frontend Layer"
        Browser[Web Browser]
        Wallet[MetaMask/Wallet]
    end
    
    subgraph "Application Layer"
        NextJS[Next.js DApp]
        RainbowKit[RainbowKit]
        Wagmi[Wagmi Hooks]
    end
    
    subgraph "Blockchain Layer"
        Hardhat[Hardhat Node]
        Contract[MyNFT Contract]
    end
    
    subgraph "Off-Chain Services"
        Merkle[Merkle Tree Generator]
        IPFS[IPFS/Pinata]
    end
    
    Browser --> NextJS
    Wallet --> RainbowKit
    RainbowKit --> Wagmi
    Wagmi --> Hardhat
    Hardhat --> Contract
    Merkle --> Contract
    Contract --> IPFS
    
    style Contract fill:#8b5cf6,color:#fff
    style NextJS fill:#0070f3,color:#fff
    style Hardhat fill:#f0b90b,color:#000
```

### Smart Contract Flow

```mermaid
sequenceDiagram
    participant User
    participant DApp
    participant Wallet
    participant Contract
    participant MerkleTree
    
    User->>DApp: Connect Wallet
    DApp->>Wallet: Request Connection
    Wallet-->>DApp: Address Connected
    
    DApp->>MerkleTree: Generate Proof(address)
    MerkleTree-->>DApp: Merkle Proof
    
    User->>DApp: Click Mint (quantity)
    DApp->>Wallet: Request Transaction
    Wallet->>Contract: allowlistMint(proof, quantity)
    
    Contract->>Contract: Verify Merkle Proof
    Contract->>Contract: Check Supply & Limits
    Contract->>Contract: Mint NFTs
    Contract-->>Wallet: Transaction Receipt
    Wallet-->>DApp: Success
    DApp-->>User: Minted Successfully!
```

### Docker Architecture

```mermaid
graph LR
    subgraph "Docker Compose"
        HardhatNode[Hardhat Node<br/>Port 8545]
        Frontend[Next.js Frontend<br/>Port 3000]
    end
    
    subgraph "Health Checks"
        HC1[HTTP Check<br/>localhost:8545]
        HC2[Service Dependency]
    end
    
    HardhatNode --> HC1
    HC1 --> HC2
    HC2 --> Frontend
    
    style HardhatNode fill:#f0b90b,color:#000
    style Frontend fill:#0070f3,color:#fff
```

## 📁 Project Structure

```
nft-launchpad/
├── contracts/                    # Solidity smart contracts
│   └── MyNFT.sol                # ERC-721 + ERC-2981 contract
│
├── scripts/                      # Deployment and utility scripts
│   ├── deploy.js                # Contract deployment
│   └── generate-merkle.js       # Merkle tree generation
│
├── test/                         # Smart contract tests
│   └── MyNFT.test.js            # Comprehensive test suite
│
├── frontend/                     # Frontend application
│   ├── components/              # React components
│   │   ├── Providers.tsx        # Web3 providers
│   │   ├── WalletConnect.tsx    # Wallet connection
│   │   └── MintInterface.tsx    # Minting UI
│   ├── lib/                     # Utility libraries
│   │   └── merkle.ts            # Merkle proof generation
│   └── contracts/               # Contract ABIs
│       └── MyNFT.json           # Deployed contract info
│
├── app/                          # Next.js app router
│   ├── layout.tsx               # Root layout
│   ├── page.tsx                 # Homepage
│   └── globals.css              # Global styles
│
├── metadata/                     # NFT metadata
│   ├── unrevealed/              # Placeholder metadata
│   └── revealed/                # Final metadata with traits
│
├── docker-compose.yml           # Multi-service orchestration
├── Dockerfile                   # Multi-stage build
├── hardhat.config.js            # Hardhat configuration
├── allowlist.json               # Allowlisted addresses
├── .env.example                 # Environment variables template
└── README.md                    # This file
```

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18.x or higher
- **Docker Desktop** (for containerized deployment)
- **MetaMask** or compatible Web3 wallet

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd week-10
   ```

2. **Install dependencies**
   ```bash
   npm install --legacy-peer-deps
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```

4. **Generate Merkle tree**
   ```bash
   npm run merkle
   ```

5. **Compile contracts**
   ```bash
   npm run compile
   ```

## 🐳 Docker Deployment

### One-Command Deployment

The easiest way to run the entire stack:

```bash
docker-compose up --build
```

This command will:
- ✅ Build the Hardhat node container
- ✅ Compile smart contracts
- ✅ Start local blockchain on port 8545
- ✅ Build the Next.js frontend
- ✅ Start the DApp on port 3000
- ✅ Configure health checks and service dependencies

### Access the Application

- **Frontend DApp**: http://localhost:3000
- **Hardhat Node**: http://localhost:8545

### Deploy Contract

In a new terminal (while Docker is running):

```bash
docker-compose exec hardhat-node npx hardhat run scripts/deploy.js --network localhost
```

The deployment script will:
- Deploy the MyNFT contract
- Set initial configuration (price, Merkle root, URIs)
- Save contract address and ABI to `frontend/contracts/MyNFT.json`

## 💻 Development

### Available Scripts

```bash
# Development server
npm run dev

# Compile smart contracts
npm run compile

# Run tests
npm run test

# Start Hardhat node
npm run node

# Deploy contract
npm run deploy

# Generate Merkle tree
npm run merkle

# Build frontend
npm run build
```

### Local Development Workflow

1. **Start Hardhat node**
   ```bash
   npm run node
   ```

2. **Deploy contract** (in new terminal)
   ```bash
   npm run deploy
   ```

3. **Start frontend** (in new terminal)
   ```bash
   npm run dev
   ```

4. **Connect MetaMask**
   - Network: Localhost 8545
   - Chain ID: 31337
   - Import test account from Hardhat node output

## 🧪 Testing

### Run Smart Contract Tests

```bash
npm run test
```

### Test Coverage

The test suite includes:
- ✅ Deployment verification
- ✅ Access control (owner-only functions)
- ✅ Allowlist minting with Merkle proofs
- ✅ Public minting
- ✅ Reveal mechanism
- ✅ Pause/unpause functionality
- ✅ Withdrawal
- ✅ Royalty configuration
- ✅ Event emissions

**Coverage**: 90%+ of contract code

### Frontend Testing

All required DOM elements include `data-testid` attributes:
- `connect-wallet-button` - Wallet connection button
- `connected-address` - Connected wallet address
- `quantity-input` - NFT quantity selector
- `mint-button` - Mint transaction button
- `mint-count` - Current minted supply
- `total-supply` - Maximum supply
- `sale-status` - Current sale state

## 🌐 Deployment

### Deploy to Sepolia Testnet

1. **Get Sepolia ETH**
   - Visit https://sepoliafaucet.com

2. **Configure environment**
   ```bash
   # .env
   SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_ID
   PRIVATE_KEY=your_private_key_here
   ```

3. **Deploy contract**
   ```bash
   npx hardhat run scripts/deploy.js --network sepolia
   ```

4. **Verify on Etherscan**
   ```bash
   npx hardhat verify --network sepolia <CONTRACT_ADDRESS> "MyNFT Collection" "MNFT" "ipfs://QmUnrevealedCID/" 500
   ```

5. **Update frontend**
   ```bash
   # Update .env
   NEXT_PUBLIC_CONTRACT_ADDRESS=<deployed_address>
   NEXT_PUBLIC_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_ID
   ```

## ✅ Core Requirements

All 12 core requirements are implemented and verified:

| # | Requirement | Status | Implementation |
|---|-------------|--------|----------------|
| 1 | Docker & Docker Compose | ✅ | Multi-service orchestration with health checks |
| 2 | Smart Contract Compilation | ✅ | Hardhat 2.19.0, Solidity 0.8.20 |
| 3 | Owner-Only Functions | ✅ | Ownable pattern for admin functions |
| 4 | Merkle Tree Generation | ✅ | `scripts/generate-merkle.js` |
| 5 | Allowlist Minting | ✅ | Merkle proof verification in contract |
| 6 | Public Minting | ✅ | `publicMint()` function |
| 7 | Reveal Mechanism | ✅ | `tokenURI()` switches after `reveal()` |
| 8 | Security Features | ✅ | Pause/unpause, withdrawal, access control |
| 9 | Wallet Connection | ✅ | RainbowKit with `data-testid` attributes |
| 10 | Minting Interface | ✅ | Quantity selector, mint button, proofs |
| 11 | Real-Time Data | ✅ | Supply, status, price display |
| 12 | Environment Variables | ✅ | `.env.example` with all variables |

## 🛠️ Technology Stack

### Smart Contracts
- **Solidity** 0.8.20 - Smart contract language
- **Hardhat** 2.19.0 - Development environment
- **OpenZeppelin** 5.4.0 - Secure contract libraries
- **MerkleTree.js** - Allowlist verification

### Frontend
- **Next.js** 16.1 - React framework
- **RainbowKit** 2.2 - Wallet connection
- **Wagmi** 3.4 - React hooks for Ethereum
- **Viem** 2.45 - TypeScript Ethereum library
- **TypeScript** 5.x - Type safety

### Infrastructure
- **Docker** - Containerization
- **Docker Compose** - Multi-service orchestration

## 🔒 Security Features

- ✅ **Ownable Pattern** - Access control for admin functions
- ✅ **Checks-Effects-Interactions** - Prevents re-entrancy
- ✅ **Custom Errors** - Gas-efficient error handling
- ✅ **Pausable Minting** - Emergency stop mechanism
- ✅ **Supply Limits** - Max supply and per-wallet limits
- ✅ **Merkle Proof Verification** - Secure allowlist

## ⚡ Gas Optimizations

- ✅ **No ERC721Enumerable** - Saves ~50k gas per mint
- ✅ **Custom Errors** - Instead of require strings
- ✅ **Batch Minting** - Mint multiple NFTs in one transaction
- ✅ **Efficient Storage** - Optimized state variable packing
- ✅ **Merkle Trees** - O(log n) verification vs O(n) storage

## 📝 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- OpenZeppelin for secure contract libraries
- Hardhat team for the development environment
- RainbowKit for wallet integration
- Next.js team for the React framework

---

**Built with ❤️ for Web3 developers**
