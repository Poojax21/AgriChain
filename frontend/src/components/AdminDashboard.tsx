import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { Settings, Shield, Percent, Clock, PlusCircle, CheckCircle2, Truck, BadgeCheck, UserCheck, AlertCircle, ShieldCheck } from 'lucide-react';
import { CONTRACT_ADDRESSES, BACKEND_URL } from '../contracts';
import { getAuthHeaders } from '../web3/wallet';

interface AdminDashboardProps {
  walletAddress: string | null;
  onWhitelistOracle: (oracleAddress: string) => Promise<void>;
  onGrantLogistics: (account: string, action?: 'grant' | 'revoke') => Promise<void>;
  onSwitchToAdmin?: () => void;
  addToast?: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  walletAddress,
  onWhitelistOracle,
  onGrantLogistics,
  onSwitchToAdmin,
  addToast,
}) => {
  const [candidateAddress, setCandidateAddress] = useState('');
  const [logisticsAddress, setLogisticsAddress] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGrantingLogistics, setIsGrantingLogistics] = useState(false);
  const [pendingUsers, setPendingUsers] = useState<any[]>([]);
  const [verifying, setVerifying] = useState('');
  const [oraclesList, setOraclesList] = useState<Array<{ address: string; active: boolean; staked: string; whitelisted: boolean }>>([]);
  const [logisticsRoleStatus, setLogisticsRoleStatus] = useState<boolean | null>(null);

  const loadPending = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/users`).then((r) => r.json());
      setPendingUsers(res?.users || []);
    } catch { /* indexer offline */ }
  };

  const loadOracles = async () => {
    try {
      const eth = (window as any).ethereum;
      const provider = eth ? new ethers.BrowserProvider(eth) : new ethers.JsonRpcProvider('http://127.0.0.1:8545');
      const oracleReg = new ethers.Contract(CONTRACT_ADDRESSES.OracleRegistry, [
        'function totalOracles() view returns (uint256)',
        'function oracleAddresses(uint256) view returns (address)',
        'function oracleNodes(address) view returns (tuple(bool isWhitelisted, bool isActive, uint256 stakedAmount, uint16 reputationScore, uint256 totalVerifications, uint256 successfulVerifications, uint256 lastActiveTimestamp))'
      ], provider);
      const total = Number(await oracleReg.totalOracles());
      const list = [];
      for (let i = 0; i < total; i++) {
        const addr = await oracleReg.oracleAddresses(i);
        const node = await oracleReg.oracleNodes(addr);
        list.push({
          address: addr,
          whitelisted: Boolean(node[0] ?? (node as any).isWhitelisted),
          active: Boolean(node[1] ?? (node as any).isActive),
          staked: ethers.formatEther(node[2] ?? (node as any).stakedAmount ?? 0n),
        });
      }
      setOraclesList(list);
    } catch (e) {
      console.warn('Failed to load on-chain oracles:', e);
    }
  };

  useEffect(() => {
    loadPending();
    loadOracles();
  }, []);

  // Check logistics role dynamically when address is entered
  useEffect(() => {
    let active = true;
    if (/^0x[a-fA-F0-9]{40}$/.test(logisticsAddress.trim())) {
      const check = async () => {
        try {
          const eth = (window as any).ethereum;
          const provider = eth ? new ethers.BrowserProvider(eth) : new ethers.JsonRpcProvider('http://127.0.0.1:8545');
          const tracker = new ethers.Contract(CONTRACT_ADDRESSES.SupplyChainTracker, [
            'function LOGISTICS_ROLE() view returns (bytes32)',
            'function hasRole(bytes32, address) view returns (bool)'
          ], provider);
          const role = await tracker.LOGISTICS_ROLE();
          const has = await tracker.hasRole(role, logisticsAddress.trim());
          if (active) setLogisticsRoleStatus(has);
        } catch {
          if (active) setLogisticsRoleStatus(null);
        }
      };
      check();
    } else {
      setLogisticsRoleStatus(null);
    }
    return () => { active = false; };
  }, [logisticsAddress]);

  const handleVerify = async (addr: string, v: boolean) => {
    try {
      setVerifying(addr);
      const res = await fetch(`${BACKEND_URL}/api/admin/verify-user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(walletAddress ? { 'x-admin-address': walletAddress } : {}),
          ...getAuthHeaders(),
        },
        body: JSON.stringify({ walletAddress: addr, verified: v }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || (data && !data.success)) {
        const errMsg = data?.error || res.statusText || 'Failed to update verification status';
        console.error('Failed to update verification:', errMsg);
        if (addToast) addToast(`Verification failed: ${errMsg}`, 'error');
      } else {
        if (addToast) {
          addToast(`Verification ${v ? 'approved' : 'revoked'} for ${addr.slice(0, 6)}...${addr.slice(-4)}`, 'success');
        }
      }
      await loadPending();
    } catch (err: any) {
      console.error('Error updating verification:', err);
      if (addToast) addToast(`Error updating verification: ${err.message || err}`, 'error');
    } finally {
      setVerifying('');
    }
  };

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px 60px' }}>
      
      {/* Header Banner */}
      <div className="glass-panel" style={{ padding: '32px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', marginBottom: '8px' }}>
          <Settings size={20} />
          <span style={{ fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Platform Administration
          </span>
        </div>
        <h2 style={{ fontSize: '1.8rem', color: '#01472e' }}>Protocol Governance & Security</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '6px' }}>
          Manage AI oracle whitelist registries, protocol fees, and review on-chain contract deployments.
        </p>
      </div>

      {/* Admin Privilege Banner if not logged in as Admin */}
      {(!walletAddress || !['0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266', '0x9965507d1a55bcc2695c58ba16fb37d819b0a4dc'].includes(walletAddress.toLowerCase())) && (
        <div className="glass-panel" style={{ padding: '20px 24px', marginBottom: '28px', background: 'rgba(180,83,9,0.06)', border: '1px solid rgba(180,83,9,0.25)', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
          <div>
            <p style={{ fontWeight: 700, color: '#b45309', fontSize: '0.98rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Shield size={18} /> Administrative Privileges Required
            </p>
            <p className="ed-meta" style={{ margin: '4px 0 0', fontSize: '0.84rem' }}>
              Active account {walletAddress ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}` : 'is not connected'}. Governance operations (verifying users, whitelisting oracles, granting logistics) require Account 1 (0xf39F...) or Account 6.
            </p>
          </div>
          {onSwitchToAdmin && (
            <button
              className="btn btn-primary btn-sm"
              onClick={onSwitchToAdmin}
              style={{ background: '#b45309', borderColor: '#b45309', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}
            >
              <ShieldCheck size={14} /> Connect Admin in MetaMask
            </button>
          )}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '28px' }}>

        <div className="glass-panel" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <Truck size={20} color="var(--primary)" />
            <h3 style={{ fontSize: '1.25rem', color: '#01472e' }}>Authorize Shipment Recorder</h3>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '16px' }}>
            Grant or revoke LOGISTICS_ROLE to allow carriers or farmers to commit cold-chain transit checkpoint roots.
          </p>
          <div style={{ position: 'relative' }}>
            <input
              type="text"
              className="form-input font-mono"
              placeholder="0x..."
              value={logisticsAddress}
              onChange={(e) => setLogisticsAddress(e.target.value.trim())}
            />
            {logisticsRoleStatus !== null && (
              <div style={{ marginTop: '6px' }}>
                {logisticsRoleStatus ? (
                  <span className="badge badge-grade-a" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <CheckCircle2 size={12} /> Active on-chain (LOGISTICS_ROLE granted)
                  </span>
                ) : (
                  <span className="badge badge-neutral" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <AlertCircle size={12} /> Role not granted yet
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Quick Account Fillers */}
          <div style={{ marginTop: '10px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {[
              { label: 'Farmer (Account 2)', addr: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8' },
              { label: 'Buyer (Account 3)', addr: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC' },
            ].map((p) => (
              <button
                key={p.addr}
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '0.7rem', padding: '2px 8px' }}
                onClick={() => setLogisticsAddress(p.addr)}
              >
                {p.label}
              </button>
            ))}
          </div>

          <button
            className={`btn ${logisticsRoleStatus ? 'btn-secondary' : 'btn-primary'}`}
            style={{ width: '100%', marginTop: '14px' }}
            disabled={!/^0x[a-fA-F0-9]{40}$/.test(logisticsAddress) || isGrantingLogistics}
            onClick={async () => {
              try {
                setIsGrantingLogistics(true);
                const target = logisticsAddress;
                const action = logisticsRoleStatus ? 'revoke' : 'grant';
                await onGrantLogistics(target, action);
                // Refresh local status for the address
                setLogisticsRoleStatus(action === 'grant');
              } finally {
                setIsGrantingLogistics(false);
              }
            }}
          >
            {isGrantingLogistics
              ? 'Updating on-chain…'
              : logisticsRoleStatus
              ? 'Revoke shipment logging role'
              : 'Grant shipment logging role'}
          </button>
        </div>
        
        {/* Whitelist Oracle Tool */}
        <div className="glass-panel" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <Shield size={20} color="var(--primary)" />
            <h3 style={{ fontSize: '1.25rem', color: '#01472e' }}>Whitelist Oracle Node</h3>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '16px' }}>
            Authorize a candidate node to stake AGRI bond and submit cryptographically verified quality ratings.
          </p>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!candidateAddress.startsWith('0x') || candidateAddress.length !== 42) {
                alert('Please enter a valid Ethereum address!');
                return;
              }
              try {
                setIsSubmitting(true);
                await onWhitelistOracle(candidateAddress);
                setCandidateAddress('');
                await loadOracles();
              } finally {
                setIsSubmitting(false);
              }
            }}
          >
            <div style={{ marginBottom: '16px' }}>
              <label className="form-label">Oracle Node EVM Address</label>
              <input
                type="text"
                placeholder="0x..."
                className="form-input font-mono"
                value={candidateAddress}
                onChange={(e) => setCandidateAddress(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={isSubmitting}>
              <PlusCircle size={15} />
              {isSubmitting ? 'Whitelisting on-chain...' : 'Whitelist Oracle Node'}
            </button>
          </form>

          {/* Whitelisted Oracles On-Chain Registry */}
          <div style={{ marginTop: '20px', borderTop: '1px solid var(--border-subtle)', paddingTop: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                Whitelisted Oracles ({oraclesList.length})
              </span>
              <button className="btn btn-secondary btn-sm" style={{ padding: '2px 8px', fontSize: '0.72rem' }} onClick={loadOracles}>
                Refresh
              </button>
            </div>
            {oraclesList.length === 0 ? (
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>No oracles whitelisted on-chain yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '140px', overflowY: 'auto' }}>
                {oraclesList.map((o) => (
                  <div key={o.address} style={{ background: 'rgba(1,71,46,0.05)', padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                    <div style={{ overflow: 'hidden' }}>
                      <code className="font-mono" style={{ fontSize: '0.75rem', color: '#01472e', display: 'block' }}>
                        {o.address.slice(0, 10)}…{o.address.slice(-6)}
                      </code>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{parseFloat(o.staked).toLocaleString()} AGRI staked</span>
                    </div>
                    <span className={`badge ${o.active ? 'badge-grade-a' : 'badge-grade-c'}`} style={{ fontSize: '0.65rem' }}>
                      {o.active ? 'Active & Bonded' : 'Bond Required'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Protocol Settings */}
        <div className="glass-panel" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <Percent size={20} color="var(--accent-gold)" />
            <h3 style={{ fontSize: '1.25rem', color: '#01472e' }}>Protocol Parameters</h3>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '20px' }}>
            Active smart contract constants and escrow timeout safeguards.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ background: 'rgba(1,71,46,0.06)', padding: '14px', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Marketplace Fee:</span>
              <strong style={{ color: 'var(--primary)', fontSize: '1.1rem' }}>2.0% (200 bps)</strong>
            </div>

            <div style={{ background: 'rgba(1,71,46,0.06)', padding: '14px', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Auto-Release Timeout:</span>
              <strong style={{ color: '#01472e', fontSize: '1.1rem' }}>3 Days (72 hrs)</strong>
            </div>

            <div style={{ background: 'rgba(1,71,46,0.06)', padding: '14px', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Minimum Oracle Bond:</span>
              <strong style={{ color: 'var(--accent-gold)', fontSize: '1.1rem' }}>5,000 AGRI</strong>
            </div>

            <div style={{ background: 'rgba(1,71,46,0.06)', padding: '14px', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Minimum Juror Stake:</span>
              <strong style={{ color: '#01472e', fontSize: '1.1rem' }}>1,000 AGRI</strong>
            </div>
          </div>
        </div>

      </div>

      {/* Account verification queue */}
      <div className="glass-panel" style={{ padding: '28px', marginTop: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
          <BadgeCheck size={20} color="var(--primary)" />
          <h3 style={{ fontSize: '1.25rem', color: '#01472e' }}>Farmer & Buyer Verification</h3>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '20px' }}>
          Review registered identities and grant the verification badge shown on listings and orders.
          Revoking removes the badge (off-chain trust flag only — never touches chain state).
        </p>
        {pendingUsers.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No registered accounts yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {pendingUsers.map((u) => {
              const verified = Number(u.verified) === 1;
              return (
              <div key={u.wallet_address} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', background: 'rgba(1,71,46,0.05)', padding: '12px 16px', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <div>
                  <strong style={{ color: '#01472e' }}>{u.display_name || '(unnamed)'}</strong>
                  <span className="badge badge-neutral" style={{ marginLeft: '8px', fontSize: '0.7rem' }}>{u.role}</span>
                  {verified && <span className="badge badge-grade-a" style={{ marginLeft: '6px', fontSize: '0.7rem' }}>Verified</span>}
                  <p className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    {u.wallet_address} {[u.location, u.contact].filter(Boolean).join(' · ')}
                  </p>
                </div>
                {u.display_name && (
                  <button
                    className={`btn ${verified ? 'btn-secondary' : 'btn-primary'} btn-sm`}
                    disabled={verifying === u.wallet_address}
                    onClick={() => handleVerify(u.wallet_address, !verified)}
                  >
                    <BadgeCheck size={14} /> {verifying === u.wallet_address ? 'Updating…' : verified ? 'Revoke badge' : 'Verify identity'}
                  </button>
                )}
              </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Deployed Smart Contract Registry */}
      <div className="glass-panel" style={{ padding: '28px', marginTop: '28px' }}>
        <h3 style={{ fontSize: '1.25rem', color: '#01472e', marginBottom: '14px' }}>
          Deployed Smart Contract Registry (AgriChain Protocol Network · Chain ID 31337)
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
          {Object.entries(CONTRACT_ADDRESSES).map(([name, address]) => (
            <div key={name} style={{ background: 'rgba(1,71,46,0.05)', padding: '12px 16px', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <strong style={{ color: 'var(--primary)', fontSize: '0.88rem' }}>{name}</strong>
                <span className="badge badge-grade-a" style={{ fontSize: '0.65rem' }}>Active On-Chain</span>
              </div>
              <code className="font-mono" style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', wordBreak: 'break-all' }}>
                {address}
              </code>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
