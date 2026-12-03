import React, { useState } from 'react';
import { Wallet, AlertTriangle, RefreshCw, Award, Coins, Image, Receipt, Sprout, ShoppingCart, ShieldCheck, CheckCircle2, UserCheck, Lock, UserPlus, Truck } from 'lucide-react';
import { Reveal } from './Reveal';
import type { WalletProfile } from '../web3/wallet';
import { SUPPORTED_NETWORKS } from '../contracts';

interface WalletAuthProps {
  profile: WalletProfile | null;
  connecting: boolean;
  connectingRole?: 'farmer' | 'buyer' | 'logistics' | 'admin' | 'universal' | null;
  pendingSession: { address: string; displayName: string | null } | null;
  onContinueSession: () => void;
  onConnectUniversal: () => void;
  onConnectFarmer: () => void;
  onConnectBuyer: () => void;
  onConnectLogistics?: () => void;
  onConnectAdmin: () => void;
  onCredentialLogin?: (username: string, pass: string, role: 'FARMER' | 'BUYER' | 'LOGISTICS' | 'ADMIN') => Promise<void>;
  onCreateAccount?: (data: { username: string; password: string; role: 'FARMER' | 'BUYER' | 'LOGISTICS'; displayName: string; location: string; contact: string }) => Promise<void>;
  onSelectAccount?: (address: string) => void;
  onSwitchNetwork: () => void;
  onRefresh: () => void;
  onDisconnect: () => void;
}

const FIVE_FARMERS = [
  { username: 'Aman', password: 'Aman123', name: 'Farmer Aman', note: 'Nashik Organic Wheat · 94.2% AI Grade A', addr: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8' },
  { username: 'Ramesh', password: 'Ramesh123', name: 'Farmer Ramesh', note: 'Shimla Crisp Apples · 96.5% AI Grade A', addr: '0x90F79bf6EB2c4f870365E785982E1f101E93b906' },
  { username: 'Suresh', password: 'Suresh123', name: 'Farmer Suresh', note: 'Punjab Potatoes · 88.0% AI Grade B', addr: '0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc' },
  { username: 'Vikram', password: 'Vikram123', name: 'Farmer Vikram', note: 'Ratnagiri Alphonso · 97.8% AI Grade A', addr: '0x14dC79964da2C08b23698B3D3cc7Ca32193d9955' },
  { username: 'Raj', password: 'Raj123', name: 'Farmer Raj', note: 'Haryana Fresh Tomatoes · 93.4% AI Grade A', addr: '0x2f0670b647632877af336e5229317714dfdb845b' },
];

const FIVE_BUYERS = [
  { username: 'Priya', password: 'Priya123', name: 'Buyer Priya', note: 'FreshMart Superstores, Mumbai', addr: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC' },
  { username: 'Anil', password: 'Anil123', name: 'Buyer Anil', note: 'AgroWholesale Logistics, Bengaluru', addr: '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65' },
  { username: 'Neha', password: 'Neha123', name: 'Buyer Neha', note: 'PureHarvest Organics, New Delhi', addr: '0x976EA74026E726554dB657fA54763abd0C3a0aa9' },
  { username: 'Rohit', password: 'Rohit123', name: 'Buyer Rohit', note: 'Apex Food Processing, Pune', addr: '0x23618e81E3f5cdF7f54C3d65f7FBc0aBf5B21E8f' },
  { username: 'Sneha', password: 'Sneha123', name: 'Buyer Sneha', note: 'Southern Retail Consortium, Chennai', addr: '0xa0Ee7A142d267C1f36714E4a8F75612F20a79720' },
];

const LOGISTICS_PROFILE = { username: 'Kabir', password: 'Kabir123', name: 'Carrier Kabir', note: 'Cold-Chain Logistics Hub, Mumbai', addr: '0xBcd4042DE499D14e55001CcbB24a551F3b954096' };

const ADMIN_PROFILE = { username: 'Admin', password: 'Admin123', name: 'Primary Admin', note: 'Protocol Governance & AI Quality Oversight', addr: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266' };

export const WalletAuth: React.FC<WalletAuthProps> = ({
  profile, connecting, connectingRole, pendingSession, onContinueSession, onConnectUniversal, onConnectFarmer, onConnectBuyer, onConnectLogistics, onConnectAdmin, onCredentialLogin, onCreateAccount, onSelectAccount, onSwitchNetwork, onRefresh, onDisconnect,
}) => {
  const [activeModalRole, setActiveModalRole] = useState<'FARMER' | 'BUYER' | 'LOGISTICS' | 'ADMIN' | null>(null);
  const [inputUsername, setInputUsername] = useState('');
  const [inputPassword, setInputPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createRole, setCreateRole] = useState<'FARMER' | 'BUYER' | 'LOGISTICS'>('FARMER');
  const [createUsername, setCreateUsername] = useState('');
  const [createPassword, setCreatePassword] = useState('');
  const [createDisplayName, setCreateDisplayName] = useState('');
  const [createLocation, setCreateLocation] = useState('');
  const [createContact, setCreateContact] = useState('');
  const [createError, setCreateError] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const openCreateModal = (defaultRole: 'FARMER' | 'BUYER' | 'LOGISTICS' = 'FARMER') => {
    setActiveModalRole(null);
    setCreateRole(defaultRole);
    setCreateUsername('');
    setCreatePassword('');
    setCreateDisplayName('');
    setCreateLocation('');
    setCreateContact('');
    setCreateError('');
    setShowCreateModal(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createUsername.trim() || !createPassword.trim()) {
      setCreateError('Username and password are required.');
      return;
    }
    if (createPassword.trim().length < 4) {
      setCreateError('Password must be at least 4 characters.');
      return;
    }
    try {
      setIsCreating(true);
      setCreateError('');
      if (onCreateAccount) {
        const prefix = createRole === 'FARMER' ? 'Farmer' : createRole === 'LOGISTICS' ? 'Carrier' : 'Buyer';
        const defLoc = createRole === 'FARMER' ? 'Registered Farm' : createRole === 'LOGISTICS' ? 'Logistics Hub' : 'Registered Buyer';
        await onCreateAccount({
          username: createUsername.trim(),
          password: createPassword.trim(),
          role: createRole,
          displayName: createDisplayName.trim() || `${prefix} ${createUsername.trim()}`,
          location: createLocation.trim() || defLoc,
          contact: createContact.trim() || `${createUsername.trim().toLowerCase()}@agrichain.eth`,
        });
        setShowCreateModal(false);
      }
    } catch (err: any) {
      setCreateError(err?.message || 'Account creation failed.');
    } finally {
      setIsCreating(false);
    }
  };

  const openModal = (role: 'FARMER' | 'BUYER' | 'LOGISTICS' | 'ADMIN') => {
    setActiveModalRole(role);
    setAuthError('');
    if (role === 'FARMER') {
      setInputUsername('Aman');
      setInputPassword('Aman123');
    } else if (role === 'BUYER') {
      setInputUsername('Priya');
      setInputPassword('Priya123');
    } else if (role === 'LOGISTICS') {
      setInputUsername('Kabir');
      setInputPassword('Kabir123');
    } else {
      setInputUsername('Admin');
      setInputPassword('Admin123');
    }
  };

  const handleCredentialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputUsername.trim() || !inputPassword.trim()) {
      setAuthError('Please enter both username and password.');
      return;
    }
    try {
      setIsAuthenticating(true);
      setAuthError('');
      if (onCredentialLogin && activeModalRole) {
        await onCredentialLogin(inputUsername.trim(), inputPassword.trim(), activeModalRole);
        setActiveModalRole(null);
      }
    } catch (err: any) {
      setAuthError(err.message || 'Login failed. Please verify username and password.');
    } finally {
      setIsAuthenticating(false);
    }
  };
  if (!profile) {
    return (
      <div id="section-wallet">
        <Reveal>
          <div className="glass-panel" style={{ padding: '48px 32px', textAlign: 'center' }}>
            <p className="ed-label">AgriChain Web3 Authentication</p>
            <h2 style={{ fontSize: '2.4rem', margin: '12px 0', letterSpacing: '-0.02em' }}>LOGIN TO AGRICHAIN</h2>
            <p className="ed-meta" style={{ maxWidth: '580px', margin: '0 auto 24px', fontSize: '0.95rem' }}>
              Connect your Web3 wallet on AgriChain Network (Chain ID 31337). AgriChain automatically identifies your account and opens your designated portal.
            </p>

            {pendingSession && (
              <div style={{ maxWidth: '540px', margin: '0 auto 28px', background: 'rgba(16, 185, 129, 0.08)', border: '1px solid var(--border-active)', borderRadius: '1rem', padding: '20px' }}>
                <p style={{ fontWeight: 700, color: '#01472e', fontSize: '1.05rem' }}>
                  Continue as {pendingSession.displayName || `${pendingSession.address.slice(0, 6)}…${pendingSession.address.slice(-4)}`}?
                </p>
                <p className="ed-meta" style={{ margin: '6px 0 14px' }}>Your wallet session is cached. Click below to continue seamlessly.</p>
                <button className="btn btn-primary" style={{ width: '100%', padding: '14px 20px', fontSize: '0.95rem' }} onClick={onContinueSession} disabled={connecting}>
                  <Wallet size={18} /> {connecting ? 'Signing in...' : 'Continue Sign-in'}
                </button>
              </div>
            )}

            {/* Primary One-Click Connect & Create Account */}
            <div style={{ maxWidth: '540px', margin: '0 auto 32px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <button
                className="btn btn-primary"
                style={{ width: '100%', padding: '16px 24px', fontSize: '1.05rem', fontWeight: 700, borderRadius: '9999px', boxShadow: '0 8px 24px rgba(1,71,46,0.18)' }}
                onClick={onConnectUniversal}
                disabled={connecting}
              >
                <Wallet size={20} /> {connectingRole === 'universal' ? 'Waiting for MetaMask…' : 'Connect Active Wallet (Auto-Detect Role)'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ width: '100%', padding: '13px 24px', fontSize: '0.95rem', fontWeight: 700, borderRadius: '9999px', borderColor: '#01472e', color: '#01472e', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                onClick={() => openCreateModal('FARMER')}
                disabled={connecting}
              >
                <UserPlus size={18} /> Create New Account (Farmer or Buyer)
              </button>
              <p className="ed-meta" style={{ marginTop: '2px', fontSize: '0.8rem' }}>
                Connect an existing wallet or create a new AgriChain account linked with MetaMask
              </p>
            </div>

            <div style={{ position: 'relative', margin: '32px 0 24px' }}>
              <hr style={{ border: 'none', borderTop: '1px solid var(--border-subtle)' }} />
              <span style={{ position: 'absolute', top: '-11px', left: '50%', transform: 'translateX(-50%)', background: '#fcfbf7', padding: '0 16px', fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Or select designated entry door
              </span>
            </div>

            {/* 3 Entry Doors: Farmer, Buyer, Admin */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', maxWidth: '820px', margin: '0 auto 36px', textAlign: 'left' }}>
              {/* Farmer Door */}
              <div style={{ background: 'rgba(1,71,46,0.04)', border: '1px solid rgba(1,71,46,0.12)', borderRadius: '1rem', padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <p style={{ display: 'flex', gap: '8px', alignItems: 'center', fontWeight: 700, color: '#01472e', fontSize: '1.05rem' }}>
                      <Sprout size={18} /> Farmer Door
                    </p>
                    <span className="badge" style={{ background: 'rgba(1,71,46,0.1)', color: '#01472e', fontSize: '0.7rem' }}>Account 2</span>
                  </div>
                  <p className="ed-meta" style={{ margin: '8px 0 16px', fontSize: '0.85rem' }}>
                    Mint harvest NFTs, inspect AI quality reports, escrow sales & dispatch shipments.
                  </p>
                </div>
                <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => openModal('FARMER')} disabled={connecting}>
                  <Sprout size={15} /> {connectingRole === 'farmer' ? 'Waiting for MetaMask…' : 'Login as Farmer'}
                </button>
              </div>

              {/* Buyer Door */}
              <div style={{ background: 'rgba(3,105,161,0.04)', border: '1px solid rgba(3,105,161,0.15)', borderRadius: '1rem', padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <p style={{ display: 'flex', gap: '8px', alignItems: 'center', fontWeight: 700, color: '#0369a1', fontSize: '1.05rem' }}>
                      <ShoppingCart size={18} /> Buyer Door
                    </p>
                    <span className="badge" style={{ background: 'rgba(3,105,161,0.1)', color: '#0369a1', fontSize: '0.7rem' }}>5 Buyers</span>
                  </div>
                  <p className="ed-meta" style={{ margin: '8px 0 16px', fontSize: '0.85rem' }}>
                    Browse verified lots, lock escrow payments, track delivery & raise DAO disputes.
                  </p>
                </div>
                <button className="btn btn-secondary" style={{ width: '100%', borderColor: '#0369a1', color: '#0369a1' }} onClick={() => openModal('BUYER')} disabled={connecting}>
                  <ShoppingCart size={15} /> {connectingRole === 'buyer' ? 'Waiting for MetaMask…' : 'Login as Buyer'}
                </button>
              </div>

              {/* Logistics / Carrier Door */}
              <div style={{ background: 'rgba(124,58,237,0.04)', border: '1px solid rgba(124,58,237,0.18)', borderRadius: '1rem', padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <p style={{ display: 'flex', gap: '8px', alignItems: 'center', fontWeight: 700, color: '#7c3aed', fontSize: '1.05rem' }}>
                      <Truck size={18} /> Logistics / Carrier Door
                    </p>
                    <span className="badge" style={{ background: 'rgba(124,58,237,0.1)', color: '#7c3aed', fontSize: '0.7rem' }}>Carrier</span>
                  </div>
                  <p className="ed-meta" style={{ margin: '8px 0 16px', fontSize: '0.85rem' }}>
                    Log cold-chain transit checkpoints, commit Merkle roots &amp; prove physical delivery on-chain.
                  </p>
                </div>
                <button className="btn btn-secondary" style={{ width: '100%', borderColor: '#7c3aed', color: '#7c3aed' }} onClick={() => openModal('LOGISTICS')} disabled={connecting}>
                  <Truck size={15} /> {connectingRole === 'logistics' ? 'Waiting for MetaMask…' : 'Login as Logistics'}
                </button>
              </div>

              {/* Admin Door */}
              <div style={{ background: 'rgba(180,83,9,0.04)', border: '1px solid rgba(180,83,9,0.15)', borderRadius: '1rem', padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <p style={{ display: 'flex', gap: '8px', alignItems: 'center', fontWeight: 700, color: '#b45309', fontSize: '1.05rem' }}>
                      <ShieldCheck size={18} /> Admin Door
                    </p>
                    <span className="badge" style={{ background: 'rgba(180,83,9,0.1)', color: '#b45309', fontSize: '0.7rem' }}>Account 1</span>
                  </div>
                  <p className="ed-meta" style={{ margin: '8px 0 16px', fontSize: '0.85rem' }}>
                    Verify users, configure AI oracles, supervise dispute governance & security.
                  </p>
                </div>
                <button className="btn btn-secondary" style={{ width: '100%', borderColor: '#b45309', color: '#b45309' }} onClick={() => openModal('ADMIN')} disabled={connecting}>
                  <ShieldCheck size={15} /> {connectingRole === 'admin' ? 'Waiting for MetaMask…' : 'Login as Admin'}
                </button>
              </div>
            </div>

            {/* Credential Login Modal */}
            {activeModalRole && (
              <div className="modal-overlay" onClick={() => setActiveModalRole(null)}>
                <div className="modal-content" style={{ maxWidth: '460px', padding: '32px', textAlign: 'left' }} onClick={(e) => e.stopPropagation()}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <h3 style={{ margin: 0, fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px', color: '#01472e' }}>
                      <Lock size={18} />
                      {activeModalRole === 'FARMER' ? 'Farmer Sign-In' : activeModalRole === 'BUYER' ? 'Buyer Sign-In' : activeModalRole === 'LOGISTICS' ? 'Logistics / Carrier Sign-In' : 'Admin Sign-In'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveModalRole(null)}
                      style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--text-muted)' }}
                    >
                      ×
                    </button>
                  </div>

                  <p className="ed-meta" style={{ marginBottom: '16px', fontSize: '0.85rem' }}>
                    {activeModalRole === 'FARMER'
                      ? 'Sign in as a farmer to mint harvest NFTs, dispatch shipments and view AI quality passports.'
                      : activeModalRole === 'BUYER'
                      ? 'Sign in as a buyer to browse multi-farmer crops, compare quality grades and order produce.'
                      : activeModalRole === 'LOGISTICS'
                      ? 'Sign in as a carrier to record transit checkpoints and commit delivery proofs on-chain.'
                      : 'Sign in to access protocol oversight, oracle bonds and administrative control.'}
                  </p>

                  {/* Profile Selection Autofill Chips */}
                  <div style={{ marginBottom: '18px' }}>
                    <p style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Quick Select {activeModalRole === 'FARMER' ? 'Farmer (5 Available)' : activeModalRole === 'BUYER' ? 'Buyer (5 Available)' : activeModalRole === 'LOGISTICS' ? 'Carrier' : 'Admin'}:
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {(activeModalRole === 'FARMER' ? FIVE_FARMERS : activeModalRole === 'BUYER' ? FIVE_BUYERS : activeModalRole === 'LOGISTICS' ? [LOGISTICS_PROFILE] : [ADMIN_PROFILE]).map((p) => (
                        <button
                          key={p.username}
                          type="button"
                          className="badge"
                          style={{
                            cursor: 'pointer',
                            padding: '6px 12px',
                            borderRadius: '9999px',
                            border: inputUsername === p.username ? '1.5px solid #01472e' : '1px solid var(--border-subtle)',
                            background: inputUsername === p.username ? 'rgba(1,71,46,0.12)' : '#ffffff',
                            color: inputUsername === p.username ? '#01472e' : 'var(--text-main)',
                            fontWeight: inputUsername === p.username ? 700 : 500,
                            fontSize: '0.78rem'
                          }}
                          onClick={() => {
                            setInputUsername(p.username);
                            setInputPassword(p.password);
                          }}
                        >
                          {p.username}
                        </button>
                      ))}
                    </div>
                  </div>

                  <form onSubmit={handleCredentialSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div>
                      <label className="form-label" style={{ fontSize: '0.82rem', fontWeight: 600 }}>Username</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Username"
                        value={inputUsername}
                        onChange={(e) => setInputUsername(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="form-label" style={{ fontSize: '0.82rem', fontWeight: 600 }}>Password</label>
                      <input
                        type="password"
                        className="form-input"
                        placeholder="Password"
                        value={inputPassword}
                        onChange={(e) => setInputPassword(e.target.value)}
                        required
                      />
                    </div>

                    <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: '8px', padding: '10px 12px', fontSize: '0.8rem', color: '#92400e', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Wallet size={16} />
                      <span>MetaMask will open to confirm this account. Please select and approve it in the extension popup.</span>
                    </div>

                    {authError && (
                      <p style={{ color: '#dc2626', fontSize: '0.82rem', margin: '4px 0 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <AlertTriangle size={14} /> {authError}
                      </p>
                    )}

                    <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ flex: 1 }}
                        onClick={() => setActiveModalRole(null)}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ flex: 1.4, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                        disabled={isAuthenticating}
                      >
                        <Wallet size={15} />
                        {isAuthenticating ? 'Confirming in MetaMask...' : 'Confirm in MetaMask & Sign In'}
                      </button>
                    </div>

                    {activeModalRole !== 'ADMIN' && (
                      <div style={{ textAlign: 'center', marginTop: '8px', paddingTop: '12px', borderTop: '1px solid var(--border-subtle)' }}>
                        <button
                          type="button"
                          onClick={() => openCreateModal(activeModalRole === 'BUYER' ? 'BUYER' : activeModalRole === 'LOGISTICS' ? 'LOGISTICS' : 'FARMER')}
                          style={{ background: 'none', border: 'none', color: '#01472e', fontWeight: 700, fontSize: '0.84rem', cursor: 'pointer', textDecoration: 'underline' }}
                        >
                          Don't have an account? Create a new {activeModalRole === 'BUYER' ? 'Buyer' : activeModalRole === 'LOGISTICS' ? 'Logistics' : 'Farmer'} account
                        </button>
                      </div>
                    )}
                  </form>
                </div>
              </div>
            )}

            {/* Create New Account Modal */}
            {showCreateModal && (
              <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
                <div className="modal-content" style={{ maxWidth: '480px', padding: '32px', textAlign: 'left' }} onClick={(e) => e.stopPropagation()}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <h3 style={{ margin: 0, fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px', color: '#01472e' }}>
                      <UserPlus size={18} /> Create AgriChain Account
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowCreateModal(false)}
                      style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--text-muted)' }}
                    >
                      ×
                    </button>
                  </div>

                  <p className="ed-meta" style={{ marginBottom: '16px', fontSize: '0.84rem' }}>
                    Register a new Farmer or Buyer profile. MetaMask will prompt you to confirm the wallet account for this profile.
                  </p>

                  <form onSubmit={handleCreateSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div>
                      <label className="form-label" style={{ fontSize: '0.82rem', fontWeight: 600 }}>Account Role</label>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginTop: '4px' }}>
                        <button
                          type="button"
                          className={`btn ${createRole === 'FARMER' ? 'btn-primary' : 'btn-secondary'}`}
                          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', fontSize: '0.82rem', padding: '8px 6px' }}
                          onClick={() => setCreateRole('FARMER')}
                        >
                          <Sprout size={14} /> Farmer
                        </button>
                        <button
                          type="button"
                          className={`btn ${createRole === 'BUYER' ? 'btn-primary' : 'btn-secondary'}`}
                          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', fontSize: '0.82rem', padding: '8px 6px' }}
                          onClick={() => setCreateRole('BUYER')}
                        >
                          <ShoppingCart size={14} /> Buyer
                        </button>
                        <button
                          type="button"
                          className={`btn ${createRole === 'LOGISTICS' ? 'btn-primary' : 'btn-secondary'}`}
                          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', fontSize: '0.82rem', padding: '8px 6px' }}
                          onClick={() => setCreateRole('LOGISTICS')}
                        >
                          <Truck size={14} /> Logistics
                        </button>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      <div>
                        <label className="form-label" style={{ fontSize: '0.82rem', fontWeight: 600 }}>Username *</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="e.g. Kiran"
                          value={createUsername}
                          onChange={(e) => setCreateUsername(e.target.value)}
                          required
                        />
                      </div>
                      <div>
                        <label className="form-label" style={{ fontSize: '0.82rem', fontWeight: 600 }}>Password *</label>
                        <input
                          type="password"
                          className="form-input"
                          placeholder="Min 4 chars"
                          value={createPassword}
                          onChange={(e) => setCreatePassword(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="form-label" style={{ fontSize: '0.82rem', fontWeight: 600 }}>Full / Business Name</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder={createRole === 'FARMER' ? 'e.g. Farmer Kiran Farms' : 'e.g. Kiran Fresh Mart'}
                        value={createDisplayName}
                        onChange={(e) => setCreateDisplayName(e.target.value)}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      <div>
                        <label className="form-label" style={{ fontSize: '0.82rem', fontWeight: 600 }}>Location / City</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="e.g. Pune, MH"
                          value={createLocation}
                          onChange={(e) => setCreateLocation(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="form-label" style={{ fontSize: '0.82rem', fontWeight: 600 }}>Contact Email</label>
                        <input
                          type="email"
                          className="form-input"
                          placeholder="name@agrichain.eth"
                          value={createContact}
                          onChange={(e) => setCreateContact(e.target.value)}
                        />
                      </div>
                    </div>

                    <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: '8px', padding: '10px 12px', fontSize: '0.8rem', color: '#92400e', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Wallet size={16} />
                      <span>MetaMask will open to confirm your wallet account. New accounts automatically receive gas ETH, AGRI tokens, and role permissions.</span>
                    </div>

                    {createError && (
                      <p style={{ color: '#dc2626', fontSize: '0.82rem', margin: '2px 0 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <AlertTriangle size={14} /> {createError}
                      </p>
                    )}

                    <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ flex: 1 }}
                        onClick={() => setShowCreateModal(false)}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ flex: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                        disabled={isCreating}
                      >
                        <Wallet size={15} />
                        {isCreating ? 'Confirming in MetaMask...' : 'Confirm in MetaMask & Create'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Multi-Profile Protocol Directory: 5 Farmers & 5 Buyers */}
            <div style={{ maxWidth: '960px', margin: '0 auto', textAlign: 'left', background: 'rgba(0,0,0,0.02)', border: '1px solid var(--border-subtle)', borderRadius: '1rem', padding: '24px' }}>
              <p style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-main)', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <CheckCircle2 size={18} color="#01472e" /> Active Multi-Farmer & Multi-Buyer Ecosystem
              </p>
              <p className="ed-meta" style={{ marginBottom: '20px', fontSize: '0.82rem' }}>
                Compare produce across 5 distinct farmers and 5 wholesale buyers. Click any profile to log in with their credentials.
              </p>

              {/* Farmers Section */}
              <div style={{ marginBottom: '24px' }}>
                <h4 style={{ fontSize: '0.85rem', color: '#01472e', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Sprout size={16} /> 5 Verified Farmers (Sellers)
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
                  {FIVE_FARMERS.map((f) => (
                    <div
                      key={f.username}
                      style={{
                        background: '#ffffff',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: '0.75rem',
                        padding: '12px 14px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '6px',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.02)'
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong style={{ fontSize: '0.88rem', color: 'var(--text-main)' }}>{f.name}</strong>
                          <span className="badge" style={{ background: 'rgba(1,71,46,0.1)', color: '#01472e', fontSize: '0.68rem', padding: '2px 8px' }}>FARMER</span>
                        </div>
                        <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', margin: '4px 0 2px' }}>{f.note}</p>
                        <code className="font-mono" style={{ fontSize: '0.72rem', color: '#01472e' }}>Login: {f.username} / {f.password}</code>
                      </div>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ width: '100%', fontSize: '0.74rem', padding: '6px 8px', marginTop: '4px', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                        onClick={() => {
                          if (onCredentialLogin) {
                            onCredentialLogin(f.username, f.password, 'FARMER');
                          } else {
                            setInputUsername(f.username);
                            setInputPassword(f.password);
                            setActiveModalRole('FARMER');
                          }
                        }}
                      >
                        <Wallet size={12} /> Sign in as {f.username} (MetaMask)
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Buyers Section */}
              <div style={{ marginBottom: '20px' }}>
                <h4 style={{ fontSize: '0.85rem', color: '#0369a1', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ShoppingCart size={16} /> 5 Active Buyers
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
                  {FIVE_BUYERS.map((b) => (
                    <div
                      key={b.username}
                      style={{
                        background: '#ffffff',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: '0.75rem',
                        padding: '12px 14px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '6px',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.02)'
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong style={{ fontSize: '0.88rem', color: 'var(--text-main)' }}>{b.name}</strong>
                          <span className="badge" style={{ background: 'rgba(3,105,161,0.1)', color: '#0369a1', fontSize: '0.68rem', padding: '2px 8px' }}>BUYER</span>
                        </div>
                        <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', margin: '4px 0 2px' }}>{b.note}</p>
                        <code className="font-mono" style={{ fontSize: '0.72rem', color: '#0369a1' }}>Login: {b.username} / {b.password}</code>
                      </div>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ width: '100%', fontSize: '0.74rem', padding: '6px 8px', marginTop: '4px', fontWeight: 600, color: '#0369a1', borderColor: 'rgba(3,105,161,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                        onClick={() => {
                          if (onCredentialLogin) {
                            onCredentialLogin(b.username, b.password, 'BUYER');
                          } else {
                            setInputUsername(b.username);
                            setInputPassword(b.password);
                            setActiveModalRole('BUYER');
                          }
                        }}
                      >
                        <Wallet size={12} /> Sign in as {b.username} (MetaMask)
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Logistics & Admin Section */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
                <div>
                  <h4 style={{ fontSize: '0.85rem', color: '#7c3aed', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Truck size={16} /> Logistics / Carrier
                  </h4>
                  <div
                    style={{
                      background: '#ffffff',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '0.75rem',
                      padding: '12px 14px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.02)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: '0.88rem', color: 'var(--text-main)' }}>{LOGISTICS_PROFILE.name}</strong>
                      <span className="badge" style={{ background: 'rgba(124,58,237,0.1)', color: '#7c3aed', fontSize: '0.68rem', padding: '2px 8px' }}>LOGISTICS</span>
                    </div>
                    <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', margin: '4px 0 2px' }}>{LOGISTICS_PROFILE.note}</p>
                    <code className="font-mono" style={{ fontSize: '0.72rem', color: '#7c3aed' }}>Login: {LOGISTICS_PROFILE.username} / {LOGISTICS_PROFILE.password}</code>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      style={{ width: '100%', fontSize: '0.74rem', padding: '6px 8px', marginTop: '4px', fontWeight: 600, color: '#7c3aed', borderColor: 'rgba(124,58,237,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                      onClick={() => {
                        if (onCredentialLogin) {
                          onCredentialLogin(LOGISTICS_PROFILE.username, LOGISTICS_PROFILE.password, 'LOGISTICS');
                        } else {
                          setInputUsername(LOGISTICS_PROFILE.username);
                          setInputPassword(LOGISTICS_PROFILE.password);
                          setActiveModalRole('LOGISTICS');
                        }
                      }}
                    >
                      <Wallet size={12} /> Sign in as {LOGISTICS_PROFILE.username} (MetaMask)
                    </button>
                  </div>
                </div>

                <div>
                  <h4 style={{ fontSize: '0.85rem', color: '#b45309', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <ShieldCheck size={16} /> Protocol Admin
                  </h4>
                  <div
                    style={{
                      background: '#ffffff',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '0.75rem',
                      padding: '12px 14px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.02)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: '0.88rem', color: 'var(--text-main)' }}>{ADMIN_PROFILE.name}</strong>
                      <span className="badge" style={{ background: 'rgba(180,83,9,0.1)', color: '#b45309', fontSize: '0.68rem', padding: '2px 8px' }}>ADMIN</span>
                    </div>
                    <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', margin: '4px 0 2px' }}>{ADMIN_PROFILE.note}</p>
                    <code className="font-mono" style={{ fontSize: '0.72rem', color: '#b45309' }}>Login: {ADMIN_PROFILE.username} / {ADMIN_PROFILE.password}</code>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      style={{ width: '100%', fontSize: '0.74rem', padding: '6px 8px', marginTop: '4px', fontWeight: 600, color: '#b45309', borderColor: 'rgba(180,83,9,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                      onClick={() => {
                        if (onCredentialLogin) {
                          onCredentialLogin(ADMIN_PROFILE.username, ADMIN_PROFILE.password, 'ADMIN');
                        } else {
                          setInputUsername(ADMIN_PROFILE.username);
                          setInputPassword(ADMIN_PROFILE.password);
                          setActiveModalRole('ADMIN');
                        }
                      }}
                    >
                      <Wallet size={12} /> Sign in as Admin (MetaMask)
                    </button>
                  </div>
                </div>
              </div>

            </div>

          </div>
        </Reveal>
      </div>
    );
  }

  const netName = SUPPORTED_NETWORKS[profile.chainId]?.chainName || `Chain ${profile.chainId}`;

  return (
    <div id="section-wallet">
      <Reveal><p className="ed-label">00 — Wallet Profile · {profile.roles.length ? profile.roles.join(' · ') : 'Active Account'}</p></Reveal>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '24px', marginTop: '16px' }}>
        {/* Identity + network */}
        <div className="glass-panel" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.4rem' }}>WALLET</h3>
            <span className="badge" style={{ background: profile.networkOk ? '#01472e' : '#7f1d1d', color: '#fefae0' }}>
              {profile.networkOk ? 'AgriChain Network (31337)' : 'Wrong Network'}
            </span>
          </div>
          <code className="font-mono" style={{ fontSize: '0.82rem', wordBreak: 'break-all', color: '#01472e', display: 'block', background: 'rgba(1,71,46,0.05)', padding: '8px 12px', borderRadius: '6px' }}>
            {profile.address}
          </code>
          <p className="ed-meta" style={{ marginTop: '10px' }}>{netName} · Chain ID {profile.chainId} · Transactions: {profile.txCount}</p>
          {!profile.networkOk && (
            <div style={{ marginTop: '16px', background: 'rgba(127,29,29,0.08)', borderRadius: '1rem', padding: '14px' }}>
              <p style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '0.85rem', fontWeight: 700 }}>
                <AlertTriangle size={15} /> Wrong network. Please switch to AgriChain Network.
              </p>
              <button className="btn btn-primary" style={{ marginTop: '12px', width: '100%' }} onClick={onSwitchNetwork}>
                Switch Network
              </button>
            </div>
          )}
          <div style={{ display: 'flex', gap: '10px', marginTop: '20px', flexWrap: 'wrap' }}>
            <button className="btn btn-secondary btn-sm" onClick={onRefresh}><RefreshCw size={13} /> Refresh Data</button>
            <button className="btn btn-secondary btn-sm" onClick={onDisconnect}>Sign out</button>
          </div>
        </div>

        {/* Balances + reputation */}
        <div className="glass-panel" style={{ padding: '28px' }}>
          <h3 style={{ fontSize: '1.4rem', marginBottom: '14px' }}>PROFILE & BALANCES</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div style={{ background: 'rgba(1,71,46,0.06)', borderRadius: '1rem', padding: '12px' }}>
              <p className="ed-meta">Network Gas (ETH)</p>
              <strong style={{ fontSize: '1.2rem', color: '#01472e' }}>{Number(profile.ethBalance).toFixed(4)} ETH</strong>
            </div>
            <div style={{ background: 'rgba(1,71,46,0.06)', borderRadius: '1rem', padding: '12px' }}>
              <p className="ed-meta"><Coins size={12} /> AGRI Tokens</p>
              <strong style={{ fontSize: '1.2rem', color: '#01472e' }}>{parseFloat(profile.agriBalance).toLocaleString()}</strong>
            </div>
            <div style={{ background: 'rgba(1,71,46,0.06)', borderRadius: '1rem', padding: '12px' }}>
              <p className="ed-meta"><Image size={12} /> Harvest NFTs</p>
              <strong style={{ fontSize: '1.2rem', color: '#01472e' }}>{profile.nftCount}</strong>
            </div>
            <div style={{ background: 'rgba(1,71,46,0.06)', borderRadius: '1rem', padding: '12px' }}>
              <p className="ed-meta"><Award size={12} /> Reputation</p>
              <strong style={{ fontSize: '1.2rem', color: '#01472e' }}>{profile.reputation.score}</strong>
              <p className="ed-meta">trades {profile.reputation.trades} · W{profile.reputation.won}/L{profile.reputation.lost}</p>
            </div>
            <div style={{ background: 'rgba(1,71,46,0.06)', borderRadius: '1rem', padding: '12px' }}>
              <p className="ed-meta">DAO Staked</p>
              <strong style={{ fontSize: '1.2rem', color: '#01472e' }}>{parseFloat(profile.stakedBalance).toLocaleString()}</strong>
              <p className="ed-meta">oracle {parseFloat(profile.oracle.staked).toLocaleString()}</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px', marginTop: '14px', flexWrap: 'wrap' }}>
            {profile.roles.map((r) => (
              <span key={r} className="badge badge-grade-a">{r}</span>
            ))}
          </div>
        </div>

        {/* History */}
        <div className="glass-panel" style={{ padding: '28px' }}>
          <h3 style={{ fontSize: '1.4rem', marginBottom: '14px' }}><Receipt size={16} /> HISTORY</h3>
          {profile.history.orders.length === 0 ? (
            <p className="ed-meta">No on-chain-indexed trades yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '220px', overflowY: 'auto' }}>
              {profile.history.orders.slice(0, 8).map((o: any) => (
                <div key={o.order_id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', background: 'rgba(1,71,46,0.05)', padding: '8px 12px', borderRadius: '0.8rem' }}>
                  <span>Order #{o.order_id} · {o.status}</span>
                  <strong>{(parseFloat(o.total_amount) / 1e18).toFixed(1)} AGRI</strong>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
