const { ethers } = require("ethers");

const RPC_URL = "http://127.0.0.1:8545";
const CROP_BATCH_NFT_ADDR = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
const MINTER_ROLE_HASH = ethers.keccak256(ethers.toUtf8Bytes("MINTER_ROLE"));

const CROP_BATCH_NFT_ABI = [
  "function hasRole(bytes32 role, address account) external view returns (bool)"
];

async function main() {
  const provider = new ethers.JsonRpcProvider(RPC_URL);
  const nft = new ethers.Contract(CROP_BATCH_NFT_ADDR, CROP_BATCH_NFT_ABI, provider);

  const accounts = [
    "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
    "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
    "0x90F79bf6EB2c4f870365E785982E1f101E93b906",
    "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65",
    "0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc",
    "0x976EA74026E726554dB657fA54763abd0C3a0aa9",
    "0x14dC79964da2C08b23698B3D3cc7Ca32193d9955",
    "0x23618e81E3f5cdF7f54C3d65f7FBc0aBf5B21E8f",
    "0xa0Ee7A142d267C1f36714E4a8F75612F20a79720",
    "0xbE5568EdE05d84b65CD84c9e064C13104EB3457A"
  ];

  console.log("=== MINTER_ROLE Verification Status ===");
  for (const acc of accounts) {
    const hasRole = await nft.hasRole(MINTER_ROLE_HASH, acc);
    console.log(`${acc}: ${hasRole ? "CAN MINT (OK)" : "NO PERMISSION"}`);
  }
}

main().catch(console.error);
