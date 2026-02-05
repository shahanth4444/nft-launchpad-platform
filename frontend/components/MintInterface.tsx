'use client';

import { useState, useEffect } from 'react';
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther, formatEther } from 'viem';
import { generateMerkleProof, isAddressAllowlisted } from '../lib/merkle';
import contractData from '../contracts/MyNFT.json';

const CONTRACT_ADDRESS = (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || contractData.address) as `0x${string}`;

export default function MintInterface() {
    const { address, isConnected } = useAccount();
    const [quantity, setQuantity] = useState(1);
    const [status, setStatus] = useState('');
    const [isAllowlisted, setIsAllowlisted] = useState(false);

    // Read contract data
    const { data: totalSupply } = useReadContract({
        address: CONTRACT_ADDRESS,
        abi: contractData.abi,
        functionName: 'totalSupply',
    });

    const { data: maxSupply } = useReadContract({
        address: CONTRACT_ADDRESS,
        abi: contractData.abi,
        functionName: 'MAX_SUPPLY',
    });

    const { data: price } = useReadContract({
        address: CONTRACT_ADDRESS,
        abi: contractData.abi,
        functionName: 'price',
    });

    const { data: saleState } = useReadContract({
        address: CONTRACT_ADDRESS,
        abi: contractData.abi,
        functionName: 'saleState',
    });

    const { data: mintedPerWallet } = useReadContract({
        address: CONTRACT_ADDRESS,
        abi: contractData.abi,
        functionName: 'mintedPerWallet',
        args: address ? [address] : undefined,
    });

    // Write contract functions
    const { data: hash, writeContract, isPending } = useWriteContract();

    const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
        hash,
    });

    // Check if address is allowlisted
    useEffect(() => {
        if (address) {
            setIsAllowlisted(isAddressAllowlisted(address));
        }
    }, [address]);

    // Update status based on transaction state
    useEffect(() => {
        if (isPending) {
            setStatus('Waiting for wallet confirmation...');
        } else if (isConfirming) {
            setStatus('Transaction pending...');
        } else if (isSuccess) {
            setStatus('Successfully minted!');
            setTimeout(() => setStatus(''), 3000);
        }
    }, [isPending, isConfirming, isSuccess]);

    const handleMint = async () => {
        if (!isConnected || !address) {
            setStatus('Please connect your wallet');
            return;
        }

        try {
            const totalPrice = price ? BigInt(price as bigint) * BigInt(quantity) : 0n;

            // Check sale state and mint accordingly
            if (saleState === 1) { // Allowlist
                if (!isAllowlisted) {
                    setStatus('You are not on the allowlist');
                    return;
                }

                const proof = generateMerkleProof(address);

                writeContract({
                    address: CONTRACT_ADDRESS,
                    abi: contractData.abi,
                    functionName: 'allowlistMint',
                    args: [proof, quantity],
                    value: totalPrice,
                });
            } else if (saleState === 2) { // Public
                writeContract({
                    address: CONTRACT_ADDRESS,
                    abi: contractData.abi,
                    functionName: 'publicMint',
                    args: [quantity],
                    value: totalPrice,
                });
            } else {
                setStatus('Minting is currently paused');
            }
        } catch (error: any) {
            setStatus(`Error: ${error.message}`);
        }
    };

    const getSaleStatus = () => {
        if (saleState === 0) return 'Paused';
        if (saleState === 1) return 'Allowlist';
        if (saleState === 2) return 'Public';
        return 'Unknown';
    };

    const isMintDisabled = () => {
        return !isConnected || saleState === 0 || isPending || isConfirming;
    };

    return (
        <div className="mint-interface">
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-label">Minted</div>
                    <div className="stat-value" data-testid="mint-count">
                        {totalSupply ? String(totalSupply) : '0'}
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-label">Total Supply</div>
                    <div className="stat-value" data-testid="total-supply">
                        {maxSupply ? String(maxSupply) : '10000'}
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-label">Sale Status</div>
                    <div className="stat-value" data-testid="sale-status">
                        {getSaleStatus()}
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-label">Price</div>
                    <div className="stat-value">
                        {price ? formatEther(price as bigint) : '0'} ETH
                    </div>
                </div>
            </div>

            {isConnected && (
                <div className="user-stats">
                    <p>Your Minted: {mintedPerWallet ? String(mintedPerWallet) : '0'} / 5</p>
                    {isAllowlisted && saleState === 1 && (
                        <p className="allowlist-badge">✓ You are allowlisted!</p>
                    )}
                </div>
            )}

            <div className="mint-controls">
                <div className="quantity-selector">
                    <label htmlFor="quantity">Quantity</label>
                    <input
                        id="quantity"
                        type="number"
                        min="1"
                        max="5"
                        value={quantity}
                        onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                        data-testid="quantity-input"
                        disabled={!isConnected}
                    />
                </div>

                <button
                    onClick={handleMint}
                    disabled={isMintDisabled()}
                    data-testid="mint-button"
                    className="mint-button"
                >
                    {isPending || isConfirming ? 'Minting...' : `Mint ${quantity} NFT${quantity > 1 ? 's' : ''}`}
                </button>
            </div>

            {status && (
                <div className={`status-message ${isSuccess ? 'success' : 'info'}`}>
                    {status}
                </div>
            )}

            <div className="total-cost">
                <strong>Total Cost:</strong> {price ? formatEther(BigInt(price as bigint) * BigInt(quantity)) : '0'} ETH
            </div>
        </div>
    );
}

