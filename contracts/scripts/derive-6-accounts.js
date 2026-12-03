const { ethers } = require("ethers");

const mnemonic = "test test test test test test test test test test test junk";

console.log("=== The 6 Standard Accounts from the Ganache Mnemonic (BIP-44) ===");
for (let i = 0; i < 6; i++) {
  const path = `m/44'/60'/0'/0/${i}`;
  const wallet = ethers.HDNodeWallet.fromPhrase(mnemonic, "", path);
  console.log(`Account ${i + 1}:`);
  console.log(`  Address:    ${wallet.address}`);
  console.log(`  PrivateKey: ${wallet.privateKey}`);
}
