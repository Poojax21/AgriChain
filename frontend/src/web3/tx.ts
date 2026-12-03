import { ethers } from 'ethers';
import {
  CONTRACT_ADDRESSES,
  AGRI_TOKEN_ABI,
  CROP_BATCH_NFT_ABI,
  ORACLE_REGISTRY_ABI,
  AGRI_MARKETPLACE_ABI,
  DISPUTE_DAO_ABI,
  SUPPLY_CHAIN_TRACKER_ABI,
  ERC721_APPROVE_ABI,
  ACCESS_CONTROL_ABI,
  RPC_URL,
  SUPPORTED_CHAIN_ID,
} from '../contracts';
import { getInjectedProvider, lastWallet } from './wallet';

export type TxStage = 'idle' | 'waiting' | 'submitted' | 'confirming' | 'confirmed' | 'failed';
export interface TxState { stage: TxStage; label: string; hash: string; error: string; }

export const idleTx: TxState = { stage: 'idle', label: '', hash: '', error: '' };

export function parseTxError(err: any): string {
  const msg = err?.reason || err?.shortMessage || err?.message || 'Transaction failed';
  if (err?.code === 4001 || /rejected/i.test(msg)) return 'Wallet rejected the transaction in MetaMask.';
  if (/insufficient funds|gas/i.test(msg)) return 'Insufficient ETH balance for transaction gas.';
  if (/insufficient allowance|allowance|approve/i.test(msg)) return 'Token approval missing. Approve AgriToken spending first.';
  if (/FaucetCooldownActive/i.test(msg)) return 'Token cooldown active for this wallet. Please try again later.';
  if (/AccessControl|missing role|MINTER|OPERATOR/i.test(msg)) return 'Missing on-chain role (e.g. MINTER_ROLE). Ask admin to grant it.';
  if (/VotingPeriodActive/i.test(msg)) return 'Voting period still active (2 days on-chain). Resolve later.';
  if (/ListingNotActive|OrderNot/i.test(msg)) return 'Order/listing is not in the right state for this action.';
  if (/network|chain|chainId/i.test(msg)) return 'Wrong network. Please switch to AgriChain Network (31337).';
  if (/no EVM|MetaMask/i.test(msg)) return 'Web3 wallet unavailable. Please connect your wallet.';
  // Ganache strips custom-error data on reverts, surfacing as dataless CALL_EXCEPTION.
  // That almost always means wrong account role or wrong order/listing state.
  if (/missing revert data/i.test(msg)) return 'Contract rejected this transaction — verify the connected account permissions and order state.';
  const short = String(msg).split('\n')[0];
  return short.length > 220 ? short.slice(0, 220) + '…' : short;
}

export async function getSigner(preferredAddress?: string): Promise<ethers.Signer> {
  const eth = getInjectedProvider();
  if (eth) {
    try {
      const provider = new ethers.BrowserProvider(eth);
      const accounts: string[] = await provider.send('eth_accounts', []);
      if (preferredAddress && accounts.length > 0 && accounts[0].toLowerCase() === preferredAddress.toLowerCase()) {
        const network = await provider.getNetwork();
        if (Number(network.chainId) === SUPPORTED_CHAIN_ID) {
          return await provider.getSigner();
        }
      } else if (!preferredAddress && accounts.length > 0) {
        const network = await provider.getNetwork();
        if (Number(network.chainId) === SUPPORTED_CHAIN_ID) {
          return await provider.getSigner();
        }
      }
    } catch (e) {
      console.warn('Injected provider signer check note:', e);
    }
  }

  // Fallback to local chain RPC signer for the active or selected account
  const localProvider = new ethers.JsonRpcProvider(RPC_URL);
  const target = preferredAddress || lastWallet();
  if (target) {
    try {
      return await localProvider.getSigner(target);
    } catch {
      // fallback to account 0
    }
  }
  return await localProvider.getSigner(0);
}

export function readContracts(provider: ethers.Provider) {
  return {
    agri: new ethers.Contract(CONTRACT_ADDRESSES.AgriToken, AGRI_TOKEN_ABI, provider),
    nft: new ethers.Contract(CONTRACT_ADDRESSES.CropBatchNFT, [...CROP_BATCH_NFT_ABI, ...ERC721_APPROVE_ABI, ...ACCESS_CONTROL_ABI], provider),
    oracle: new ethers.Contract(CONTRACT_ADDRESSES.OracleRegistry, ORACLE_REGISTRY_ABI, provider),
    market: new ethers.Contract(CONTRACT_ADDRESSES.AgriMarketplace, AGRI_MARKETPLACE_ABI, provider),
    dao: new ethers.Contract(CONTRACT_ADDRESSES.DisputeDAO, DISPUTE_DAO_ABI, provider),
    tracker: new ethers.Contract(CONTRACT_ADDRESSES.SupplyChainTracker, SUPPLY_CHAIN_TRACKER_ABI, provider),
  };
}

export function writeContracts(signer: ethers.Signer) {
  return {
    agri: new ethers.Contract(CONTRACT_ADDRESSES.AgriToken, AGRI_TOKEN_ABI, signer),
    nft: new ethers.Contract(CONTRACT_ADDRESSES.CropBatchNFT, [...CROP_BATCH_NFT_ABI, ...ERC721_APPROVE_ABI, ...ACCESS_CONTROL_ABI], signer),
    oracle: new ethers.Contract(CONTRACT_ADDRESSES.OracleRegistry, ORACLE_REGISTRY_ABI, signer),
    market: new ethers.Contract(CONTRACT_ADDRESSES.AgriMarketplace, AGRI_MARKETPLACE_ABI, signer),
    dao: new ethers.Contract(CONTRACT_ADDRESSES.DisputeDAO, DISPUTE_DAO_ABI, signer),
    tracker: new ethers.Contract(CONTRACT_ADDRESSES.SupplyChainTracker, SUPPLY_CHAIN_TRACKER_ABI, signer),
  };
}

export function readOnlyProvider(): ethers.Provider {
  return new ethers.JsonRpcProvider(RPC_URL);
}

/** Runs a real signer tx with lifecycle callbacks. Never marks success before receipt. */
export async function runTx(
  label: string,
  fn: (contracts: ReturnType<typeof writeContracts>) => Promise<ethers.TransactionResponse>,
  onUpdate: (s: TxState) => void,
  preferredAddress?: string
): Promise<ethers.TransactionReceipt> {
  onUpdate({ stage: 'waiting', label, hash: '', error: '' });
  let res: ethers.TransactionResponse;
  try {
    const signer = await getSigner(preferredAddress);
    const contracts = writeContracts(signer);
    res = await fn(contracts);
  } catch (e: any) {
    onUpdate({ stage: 'failed', label, hash: '', error: parseTxError(e) });
    throw e;
  }
  onUpdate({ stage: 'submitted', label, hash: res.hash, error: '' });
  onUpdate({ stage: 'confirming', label, hash: res.hash, error: '' });
  try {
    const receipt = await res.wait();
    if (!receipt || receipt.status !== 1) throw new Error('Transaction reverted on-chain.');
    onUpdate({ stage: 'confirmed', label, hash: res.hash, error: '' });
    return receipt;
  } catch (e: any) {
    onUpdate({ stage: 'failed', label, hash: res.hash, error: parseTxError(e) });
    throw e;
  }
}
