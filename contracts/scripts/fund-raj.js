const { ethers } = require("ethers");
const RPC_URL = "http://127.0.0.1:8545";
const ADMIN_PK = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";

async function main() {
  const provider = new ethers.JsonRpcProvider(RPC_URL);
  const target = "0xbE5568EdE05d84b65CD84c9e064C13104EB3457A";
  const bal = await provider.getBalance(target);
  console.log(`Balance of ${target}: ${ethers.formatEther(bal)} ETH`);

  if (bal < ethers.parseEther("1.0")) {
    console.log("Funding account with 50.0 test ETH for gas...");
    const admin = new ethers.Wallet(ADMIN_PK, provider);
    const tx = await admin.sendTransaction({
      to: target,
      value: ethers.parseEther("50.0")
    });
    await tx.wait(1);
    console.log("Funded 50.0 ETH! tx:", tx.hash);
  }
}

main().catch(console.error);
