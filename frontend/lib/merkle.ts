import { MerkleTree } from 'merkletreejs';
import keccak256 from 'keccak256';

// Import allowlist data
const allowlistData: string[] = require('../../allowlist.json');

export function generateMerkleProof(address: string): string[] {
    // Create leaf nodes from allowlist
    const leafNodes = allowlistData.map((addr: string) => keccak256(addr));

    // Create Merkle tree
    const merkleTree = new MerkleTree(leafNodes, keccak256, { sortPairs: true });

    // Generate proof for the given address
    const leaf = keccak256(address);
    const proof = merkleTree.getHexProof(leaf);

    return proof;
}

export function getMerkleRoot(): string {
    const leafNodes = allowlistData.map((addr: string) => keccak256(addr));
    const merkleTree = new MerkleTree(leafNodes, keccak256, { sortPairs: true });
    return '0x' + merkleTree.getRoot().toString('hex');
}

export function isAddressAllowlisted(address: string): boolean {
    return allowlistData.map(a => a.toLowerCase()).includes(address.toLowerCase());
}

