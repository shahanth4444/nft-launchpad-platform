import WalletConnect from '../frontend/components/WalletConnect';
import MintInterface from '../frontend/components/MintInterface';

export default function Home() {
  return (
    <main className="container">
      <header className="header">
        <div className="logo">
          <h1>🎨 NFT Launchpad</h1>
          <p>Generative NFT Collection</p>
        </div>
        <WalletConnect />
      </header>

      <section className="hero">
        <h2>Mint Your Unique NFT</h2>
        <p className="subtitle">
          Join our exclusive collection of 10,000 unique generative NFTs.
          Early access for allowlisted members!
        </p>
      </section>

      <section className="mint-section">
        <MintInterface />
      </section>

      <section className="features">
        <div className="feature-card">
          <div className="feature-icon">🔐</div>
          <h3>Secure Minting</h3>
          <p>Merkle tree allowlist verification for fair distribution</p>
        </div>

        <div className="feature-card">
          <div className="feature-icon">✨</div>
          <h3>Reveal Mechanism</h3>
          <p>Metadata reveals after minting for maximum excitement</p>
        </div>

        <div className="feature-card">
          <div className="feature-icon">💎</div>
          <h3>ERC-2981 Royalties</h3>
          <p>Built-in royalty support for secondary sales</p>
        </div>

        <div className="feature-card">
          <div className="feature-icon">⚡</div>
          <h3>Gas Optimized</h3>
          <p>Efficient smart contract design to minimize gas costs</p>
        </div>
      </section>

      <footer className="footer">
        <p>© 2026 NFT Launchpad. Built with Next.js, Hardhat, and RainbowKit.</p>
      </footer>
    </main>
  );
}
