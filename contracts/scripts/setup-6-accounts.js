const { ethers } = require("ethers");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const RPC_URL = "http://127.0.0.1:8545";
const MNEMONIC = "test test test test test test test test test test test junk";

const CONTRACT_DEPLOYMENTS = require("../deployments/localhost.json").contracts;
const AGRI_TOKEN_ADDR = CONTRACT_DEPLOYMENTS.AgriToken;
const CROP_BATCH_NFT_ADDR = CONTRACT_DEPLOYMENTS.CropBatchNFT;
const ORACLE_REGISTRY_ADDR = CONTRACT_DEPLOYMENTS.OracleRegistry;
const REPUTATION_SBT_ADDR = CONTRACT_DEPLOYMENTS.ReputationSBT;

const MINTER_ROLE_HASH = ethers.keccak256(ethers.toUtf8Bytes("MINTER_ROLE"));
const DEFAULT_ADMIN_ROLE = "0x0000000000000000000000000000000000000000000000000000000000000000";

const AGRI_TOKEN_ABI = [
  "function mint(address to, uint256 amount) external",
  "function balanceOf(address account) external view returns (uint256)"
];

const ACCESS_CONTROL_ABI = [
  "function grantRole(bytes32 role, address account) external",
  "function hasRole(bytes32 role, address account) external view returns (bool)"
];

const dbPath = path.resolve(__dirname, "../../backend/agrichain.sqlite");
const db = new sqlite3.Database(dbPath);

function runSql(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ changes: this.changes });
    });
  });
}

const SIX_ACCOUNTS_CONFIG = [
  {
    index: 1,
    name: "Admin 1 (Primary Admin)",
    role: "ADMIN",
    location: "New Delhi, India",
    contact: "admin1@agrichain.eth"
  },
  {
    index: 2,
    name: "Farmer Ramesh (GreenFields Organic)",
    role: "FARMER",
    location: "Nashik, Maharashtra",
    contact: "+91 00000 00000"
  },
  {
    index: 3,
    name: "Buyer Priya (FreshMart Retail)",
    role: "BUYER",
    location: "Mumbai, Maharashtra",
    contact: "+91 00000 00000"
  },
  {
    index: 4,
    name: "Farmer Suresh (Punjab Grain Farms)",
    role: "FARMER",
    location: "Ludhiana, Punjab",
    contact: "+91 00000 00000"
  },
  {
    index: 5,
    name: "Buyer Anil (AgroWholesale India)",
    role: "BUYER",
    location: "Bengaluru, Karnataka",
    contact: "+91 00000 00000"
  },
  {
    index: 6,
    name: "Admin 2 (Security Officer)",
    role: "ADMIN",
    location: "Hyderabad, India",
    contact: "admin2@agrichain.eth"
  }
];

async function main() {
  console.log("=================================================");
  console.log("   AgriChain 6-Account Factory & Clean Reset     ");
  console.log("=================================================\n");

  const provider = new ethers.JsonRpcProvider(RPC_URL);

  // Derive the 6 accounts
  const derivedAccounts = [];
  for (let i = 0; i < 6; i++) {
    const pathDeriv = `m/44'/60'/0'/0/${i}`;
    const wallet = ethers.HDNodeWallet.fromPhrase(MNEMONIC, "", pathDeriv).connect(provider);
    const meta = SIX_ACCOUNTS_CONFIG[i];
    derivedAccounts.push({
      ...meta,
      address: wallet.address,
      privateKey: wallet.privateKey,
      wallet
    });
  }

  const admin1Wallet = derivedAccounts[0].wallet;
  const tokenContract = new ethers.Contract(AGRI_TOKEN_ADDR, AGRI_TOKEN_ABI, admin1Wallet);
  const nftContract = new ethers.Contract(CROP_BATCH_NFT_ADDR, ACCESS_CONTROL_ABI, admin1Wallet);
  const oracleContract = new ethers.Contract(ORACLE_REGISTRY_ADDR, ACCESS_CONTROL_ABI, admin1Wallet);
  const repContract = new ethers.Contract(REPUTATION_SBT_ADDR, ACCESS_CONTROL_ABI, admin1Wallet);

  let currentNonce = await provider.getTransactionCount(admin1Wallet.address, "latest");

  const sendTx = async (txFn) => {
    const tx = await txFn({ nonce: currentNonce++ });
    await tx.wait(1);
    return tx;
  };

  console.log("1. Setting up on-chain roles & token balances...");

  for (const acc of derivedAccounts) {
    console.log(`
Account ${acc.index} [${acc.role}]: ${acc.name}`);
    console.log(` Address: ${acc.address}`);

    // Check ETH balance
    const ethBal = await provider.getBalance(acc.address);
    if (ethBal < ethers.parseEther("10.0")) {
      await sendTx((opts) => admin1Wallet.sendTransaction({
        to: acc.address,
        value: ethers.parseEther("50.0"),
        ...opts
      }));
      console.log(`   ✓ Funded with 50.0 ETH for gas`);
    } else {
      console.log(`   ✓ ETH Balance: ${ethers.formatEther(ethBal)} ETH`);
    }

    // Mint 10,000 AGRI tokens if balance is low
    try {
      const tokenBal = await tokenContract.balanceOf(acc.address);
      if (tokenBal < ethers.parseEther("1000.0")) {
        await sendTx((opts) => tokenContract.mint(acc.address, ethers.parseEther("10000.0"), opts));
        console.log(`   ✓ Minted 10,000 AGRI tokens`);
      } else {
        console.log(`   ✓ AGRI Balance: ${ethers.formatEther(tokenBal)} AGRI`);
      }
    } catch (e) {
      console.log(`   - AGRI balance check: ${e.message}`);
    }

    // Role Assignments
    if (acc.role === "FARMER" || acc.role === "ADMIN") {
      const hasMinter = await nftContract.hasRole(MINTER_ROLE_HASH, acc.address);
      if (!hasMinter) {
        await sendTx((opts) => nftContract.grantRole(MINTER_ROLE_HASH, acc.address, opts));
        console.log(`   ✓ Granted MINTER_ROLE on CropBatchNFT`);
      } else {
        console.log(`   ✓ Already has MINTER_ROLE on CropBatchNFT`);
      }
    }

    if (acc.role === "ADMIN" && acc.index === 6) {
      for (const [name, contract] of [["CropBatchNFT", nftContract], ["OracleRegistry", oracleContract], ["ReputationSBT", repContract]]) {
        const isAdmin = await contract.hasRole(DEFAULT_ADMIN_ROLE, acc.address);
        if (!isAdmin) {
          await sendTx((opts) => contract.grantRole(DEFAULT_ADMIN_ROLE, acc.address, opts));
          console.log(`   ✓ Granted DEFAULT_ADMIN_ROLE on ${name}`);
        } else {
          console.log(`   ✓ Already has DEFAULT_ADMIN_ROLE on ${name}`);
        }
      }
    }
  }

  // 2. Clean and populate SQLite database
  console.log("\n2. Resetting SQLite database users table to clean 6 accounts...");
  await runSql("DELETE FROM users");
  const now = Math.floor(Date.now() / 1000);

  for (const acc of derivedAccounts) {
    await runSql(
      `INSERT INTO users (wallet_address, role, display_name, location, contact, verified, reputation_score, successful_trades, created_at)
       VALUES (?, ?, ?, ?, ?, 1, 100, 0, ?)`,
      [acc.address, acc.role, acc.name, acc.location, acc.contact, now]
    );
  }
  console.log("   ✓ SQLite users table refreshed with exactly 6 verified accounts.");

  console.log("\n=================================================");
  console.log("           SETUP COMPLETED SUCCESSFULLY!         ");
  console.log("=================================================\n");

  db.close();
}

main().catch(console.error);
