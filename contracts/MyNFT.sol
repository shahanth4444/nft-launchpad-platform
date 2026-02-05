// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/common/ERC2981.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/cryptography/MerkleProof.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

/**
 * @title MyNFT
 * @dev ERC-721 NFT contract with Merkle tree allowlist, phased minting, and reveal mechanism
 * @notice This contract implements a production-grade NFT launchpad with gas optimizations
 */
contract MyNFT is ERC721, ERC2981, Ownable {
    using Strings for uint256;

    // Custom errors for gas optimization
    error InsufficientFunds();
    error ExceedsMaxSupply();
    error ExceedsMaxPerWallet();
    error InvalidMerkleProof();
    error InvalidSaleState();
    error WithdrawalFailed();
    error InvalidQuantity();

    // Constants
    uint256 public constant MAX_SUPPLY = 10000;
    uint256 public constant MAX_PER_WALLET = 5;

    // Sale state enum
    enum SaleState {
        Paused,
        Allowlist,
        Public
    }

    // State variables
    uint256 public price = 0.01 ether;
    uint256 private _tokenIdCounter;
    bytes32 public merkleRoot;
    SaleState public saleState = SaleState.Paused;
    
    string private _baseTokenURI;
    string private _revealedURI;
    bool public isRevealed = false;

    // Tracking mints per wallet
    mapping(address => uint256) public mintedPerWallet;

    // Events
    event Minted(address indexed to, uint256 quantity, uint256 startTokenId);
    event SaleStateChanged(SaleState newState);
    event Revealed(string revealedURI);
    event MerkleRootUpdated(bytes32 newRoot);
    event PriceUpdated(uint256 newPrice);

    constructor(
        string memory name,
        string memory symbol,
        string memory baseURI,
        uint96 royaltyFeeNumerator
    ) ERC721(name, symbol) Ownable(msg.sender) {
        _baseTokenURI = baseURI;
        _setDefaultRoyalty(msg.sender, royaltyFeeNumerator);
    }

    /**
     * @dev Allowlist minting with Merkle proof verification
     * @param merkleProof Merkle proof for the caller's address
     * @param quantity Number of NFTs to mint
     */
    function allowlistMint(bytes32[] calldata merkleProof, uint256 quantity) 
        external 
        payable 
    {
        if (saleState != SaleState.Allowlist) revert InvalidSaleState();
        if (quantity == 0) revert InvalidQuantity();
        if (_tokenIdCounter + quantity > MAX_SUPPLY) revert ExceedsMaxSupply();
        if (mintedPerWallet[msg.sender] + quantity > MAX_PER_WALLET) 
            revert ExceedsMaxPerWallet();
        if (msg.value < price * quantity) revert InsufficientFunds();

        // Verify Merkle proof
        bytes32 leaf = keccak256(abi.encodePacked(msg.sender));
        if (!MerkleProof.verify(merkleProof, merkleRoot, leaf)) 
            revert InvalidMerkleProof();

        // Update state before minting (Checks-Effects-Interactions)
        mintedPerWallet[msg.sender] += quantity;
        uint256 startTokenId = _tokenIdCounter;

        // Mint tokens
        for (uint256 i = 0; i < quantity; i++) {
            _tokenIdCounter++;
            _safeMint(msg.sender, _tokenIdCounter);
        }

        emit Minted(msg.sender, quantity, startTokenId + 1);
    }

    /**
     * @dev Public minting (no allowlist required)
     * @param quantity Number of NFTs to mint
     */
    function publicMint(uint256 quantity) external payable {
        if (saleState != SaleState.Public) revert InvalidSaleState();
        if (quantity == 0) revert InvalidQuantity();
        if (_tokenIdCounter + quantity > MAX_SUPPLY) revert ExceedsMaxSupply();
        if (mintedPerWallet[msg.sender] + quantity > MAX_PER_WALLET) 
            revert ExceedsMaxPerWallet();
        if (msg.value < price * quantity) revert InsufficientFunds();

        // Update state before minting (Checks-Effects-Interactions)
        mintedPerWallet[msg.sender] += quantity;
        uint256 startTokenId = _tokenIdCounter;

        // Mint tokens
        for (uint256 i = 0; i < quantity; i++) {
            _tokenIdCounter++;
            _safeMint(msg.sender, _tokenIdCounter);
        }

        emit Minted(msg.sender, quantity, startTokenId + 1);
    }

    /**
     * @dev Returns the total number of tokens minted
     */
    function totalSupply() public view returns (uint256) {
        return _tokenIdCounter;
    }

    /**
     * @dev Returns the token URI for a given token ID
     * @param tokenId Token ID to get URI for
     */
    function tokenURI(uint256 tokenId) 
        public 
        view 
        virtual 
        override 
        returns (string memory) 
    {
        _requireOwned(tokenId);

        if (isRevealed) {
            return string(abi.encodePacked(_revealedURI, tokenId.toString(), ".json"));
        } else {
            return string(abi.encodePacked(_baseTokenURI, tokenId.toString(), ".json"));
        }
    }

    // ============ Owner Functions ============

    /**
     * @dev Reveal the final metadata
     */
    function reveal() external onlyOwner {
        isRevealed = true;
        emit Revealed(_revealedURI);
    }

    /**
     * @dev Set the sale state
     * @param newState New sale state
     */
    function setSaleState(SaleState newState) external onlyOwner {
        saleState = newState;
        emit SaleStateChanged(newState);
    }

    /**
     * @dev Pause minting
     */
    function pause() external onlyOwner {
        saleState = SaleState.Paused;
        emit SaleStateChanged(SaleState.Paused);
    }

    /**
     * @dev Unpause minting to a specific state
     * @param targetState Target sale state (Allowlist or Public)
     */
    function unpause(SaleState targetState) external onlyOwner {
        if (targetState == SaleState.Paused) revert InvalidSaleState();
        saleState = targetState;
        emit SaleStateChanged(targetState);
    }

    /**
     * @dev Set the mint price
     * @param newPrice New price in wei
     */
    function setPrice(uint256 newPrice) external onlyOwner {
        price = newPrice;
        emit PriceUpdated(newPrice);
    }

    /**
     * @dev Set the Merkle root for allowlist
     * @param newMerkleRoot New Merkle root
     */
    function setMerkleRoot(bytes32 newMerkleRoot) external onlyOwner {
        merkleRoot = newMerkleRoot;
        emit MerkleRootUpdated(newMerkleRoot);
    }

    /**
     * @dev Set the base URI for unrevealed metadata
     * @param newBaseURI New base URI
     */
    function setBaseURI(string calldata newBaseURI) external onlyOwner {
        _baseTokenURI = newBaseURI;
    }

    /**
     * @dev Set the revealed URI for final metadata
     * @param newRevealedURI New revealed URI
     */
    function setRevealedURI(string calldata newRevealedURI) external onlyOwner {
        _revealedURI = newRevealedURI;
    }

    /**
     * @dev Withdraw contract balance to owner
     */
    function withdraw() external onlyOwner {
        uint256 balance = address(this).balance;
        (bool success, ) = payable(owner()).call{value: balance}("");
        if (!success) revert WithdrawalFailed();
    }

    /**
     * @dev Set default royalty for all tokens
     * @param receiver Royalty receiver address
     * @param feeNumerator Royalty fee numerator (denominator is 10000)
     */
    function setDefaultRoyalty(address receiver, uint96 feeNumerator) 
        external 
        onlyOwner 
    {
        _setDefaultRoyalty(receiver, feeNumerator);
    }

    // ============ Interface Support ============

    /**
     * @dev See {IERC165-supportsInterface}
     */
    function supportsInterface(bytes4 interfaceId)
        public
        view
        virtual
        override(ERC721, ERC2981)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
