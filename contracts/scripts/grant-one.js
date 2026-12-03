const { ethers } = require("ethers");

const RPC_URL = "http://127.0.0.1:8545";
const ADMIN_PK = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
const CROP_BATCH_NFT_ADDR = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
const MINTER_ROLE_HASH = ethers.keccak256(ethers.toUtf8Bytes("MINTER_ROLE"));

const CROP_BATCH_NFT_ABI = [
  "function grantRole(bytes32 role, address account) external",
  "function hasRole(bytes32 role, address account) external view returns (bool)"
];

async function grantOne(target) {
  const provider = new ethers.JsonRpcProvider(RPC_URL);
  const adminSigner = new ethers.Wallet(ADMIN_PK, provider);
  const nft = new ethers.Contract(CROP_BATCH_NFT_ADDR, CROP_BATCH_NFT_ABI, adminSigner);

  const has = await nft.hasRole(MINTER_ROLE_HASH, target);
  if (has) {
    console.log(`Address ${target} already has MINTER_ROLE!`);
    return;
  }
  const nonce = await provider.getTransactionCount(adminSigner.address, "pending");
  console.log(`Granting to ${target} with nonce ${nonce}...`);
  const tx = await nft.grantRole(MINTER_ROLE_HASH, target, { nonce });
  await tx.wait(1);
  console.log(`Successfully granted MINTER_ROLE to ${target}! tx: ${tx.hash}`);
}

async function main() {
  await grantOne("0xbE5568EdE05d84b65CD84c9e064C13104EB3457A");
  await grantOne("0x976EA74026E726554dB657fA54763abd0C3a0aa9");
}

main().catch(console.error);
