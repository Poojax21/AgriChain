const { ethers } = require("ethers");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const RPC_URL = "http://127.0.0.1:8545";
const ADMIN_PK = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
const CROP_BATCH_NFT_ADDR = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
const MINTER_ROLE_HASH = ethers.keccak256(ethers.toUtf8Bytes("MINTER_ROLE"));

const CROP_BATCH_NFT_ABI = [
  "function grantRole(bytes32 role, address account) external",
  "function hasRole(bytes32 role, address account) external view returns (bool)"
];

const dbPath = path.resolve(__dirname, "../../backend/agrichain.sqlite");
const db = new sqlite3.Database(dbPath);

function queryAll(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => (err ? reject(err) : resolve(rows)));
  });
}

function runSql(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ changes: this.changes });
    });
  });
}

async function main() {
  console.log("=== AgriChain Auto Role Grant & Account Verification Tool ===");
  const provider = new ethers.JsonRpcProvider(RPC_URL);
  const adminSigner = new ethers.Wallet(ADMIN_PK, provider);
  console.log("Admin deployer address:", adminSigner.address);

  const nft = new ethers.Contract(CROP_BATCH_NFT_ADDR, CROP_BATCH_NFT_ABI, adminSigner);

  // 1. Fetch all accounts from Ganache
  const ganacheAccounts = await provider.listAccounts();
  const ganacheAddresses = ganacheAccounts.map((a) => (typeof a === "string" ? a : a.address));

  // 2. Fetch all registered users in database
  const dbUsers = await queryAll("SELECT wallet_address, display_name, role, verified FROM users");

  // Combine unique addresses to grant MINTER_ROLE
  const targetAddresses = new Set();
  for (const addr of ganacheAddresses) {
    if (addr && ethers.isAddress(addr)) targetAddresses.add(ethers.getAddress(addr));
  }
  for (const u of dbUsers) {
    if (u.wallet_address && ethers.isAddress(u.wallet_address)) {
      targetAddresses.add(ethers.getAddress(u.wallet_address));
    }
  }

  console.log(`\nGranting MINTER_ROLE to ${targetAddresses.size} unique addresses...`);
  for (const target of targetAddresses) {
    try {
      const alreadyHas = await nft.hasRole(MINTER_ROLE_HASH, target);
      if (alreadyHas) {
        console.log(` [ALREADY HAS] ${target}`);
      } else {
        process.stdout.write(` [GRANTING]    ${target} ... `);
        const nonce = await provider.getTransactionCount(adminSigner.address, "latest");
        const tx = await nft.grantRole(MINTER_ROLE_HASH, target, { nonce });
        await tx.wait(1);
        console.log(`DONE (tx: ${tx.hash.slice(0, 16)}...)`);
      }
    } catch (e) {
      console.error(` [FAILED]      ${target}: ${e.message}`);
    }
  }

  // Auto-verify all registered accounts in SQLite DB
  console.log("\nVerifying all registered accounts in SQLite database (setting verified = 1)...");
  const updateResult = await runSql("UPDATE users SET verified = 1 WHERE verified = 0");
  console.log(`Updated ${updateResult.changes} user(s) to verified = 1.`);

  console.log("\nAll accounts are now authorized with MINTER_ROLE and verified!");
  db.close();
}

main().catch(console.error);
