import React from 'react';
import { Wallet, Bell, Sprout, LogOut, ShieldCheck, Coins } from 'lucide-react';
import type { WalletRole } from '../web3/wallet';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  viewMode: 'buyer' | 'farmer' | 'logistics';
  setViewMode: (m: 'buyer' | 'farmer' | 'logistics') => void;
  walletAddress: string | null;
  displayName: string | null;
  verified: boolean;
  agriBalance: string;
  ethBalance?: string;
  reputationScore: number;
  cartCount: number;
  unreadNotificationsCount?: number;
  networkOk: boolean;
  roles: WalletRole[];
  onConnectWallet: () => void;
  onConnectAdmin?: () => void;
  onDisconnect?: () => void;
  onClaimFaucet: () => void;
  onOpenNotifications?: () => void;
  isFauceting: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  viewMode,
  setViewMode,
  walletAddress,
  displayName,
  verified,
  agriBalance,
  ethBalance,
  reputationScore,
  cartCount,
  unreadNotificationsCount,
  networkOk,
  roles,
  onConnectWallet,
  onConnectAdmin,
  onDisconnect,
  onClaimFaucet,
  onOpenNotifications,
  isFauceting,
}) => {
  const isAdmin = roles.includes('Admin') || (displayName && displayName.toLowerCase().includes('admin'));
  const isLogisticsMode = viewMode === 'logistics';
  const activeRoleName = isAdmin ? 'Admin' : isLogisticsMode ? 'Logistics' : (viewMode === 'farmer' ? 'Farmer' : 'Buyer');

  const tabs = !walletAddress
    ? [
        { id: 'marketplace', label: 'Market' },
        { id: 'audit', label: 'Audit' },
        { id: 'admin', label: 'Gov' },
      ]
    : isAdmin
    ? [
        { id: 'admin', label: 'Gov' },
        { id: 'marketplace', label: 'Market' },
        { id: 'farmer', label: 'Sell' },
        { id: 'shipments', label: 'Ship' },
        { id: 'wallet', label: 'Wallet' },
        { id: 'oracle', label: 'Oracle' },
        { id: 'juror', label: 'DAO' },
        { id: 'audit', label: 'Audit' },
      ]
    : isLogisticsMode
    ? [
        { id: 'shipments', label: 'Ship' },
        { id: 'marketplace', label: 'Market' },
        { id: 'audit', label: 'Audit' },
        { id: 'wallet', label: 'Wallet' },
      ]
    : viewMode === 'farmer'
    ? [
        { id: 'marketplace', label: 'Market' },
        { id: 'farmer', label: 'Sell' },
        { id: 'shipments', label: 'Ship' },
        { id: 'wallet', label: 'Wallet' },
        { id: 'oracle', label: 'Oracle' },
        { id: 'juror', label: 'DAO' },
        { id: 'audit', label: 'Audit' },
        { id: 'admin', label: 'Gov' },
      ]
    : [
        { id: 'marketplace', label: 'Market' },
        { id: 'wallet', label: 'Wallet' },
        { id: 'juror', label: 'DAO' },
        { id: 'audit', label: 'Audit' },
        { id: 'admin', label: 'Gov' },
      ];

  const go = (id: string) => {
    setCurrentTab(id);
    window.scrollTo({ top: 0 });
  };

  return (
    <header className="ed-nav">
      <div className="ed-logo" onClick={() => go('marketplace')} style={{ cursor: 'pointer' }} title="AgriChain Home">
        <span className="logo-icon-box">
          <Sprout size={18} />
        </span>
        <span className="logo-brand">
          Agri<span className="logo-brand-accent">Chain</span>
        </span>
      </div>

      {/* Locked active role display when logged in; no direct switching without logging out */}
      {walletAddress ? (
        <div className="ed-pill" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 14px' }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>
            Role:
          </span>
          <span
            style={{
              fontWeight: 700,
              fontSize: '0.84rem',
              color: activeRoleName === 'Admin' ? '#b45309' : isLogisticsMode ? '#7c3aed' : (viewMode === 'farmer' ? '#01472e' : '#0369a1'),
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px'
            }}
            title="Role is locked to your authenticated session. To switch roles, log out first."
          >
            {activeRoleName}
          </span>
        </div>
      ) : (
        <div className="ed-pill" style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 14px' }}>
          <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 500 }}>
            Decentralized Agritech Network
          </span>
        </div>
      )}

      <nav className="ed-pill">
        {tabs.map((t) => (
          <button
            key={t.id}
            className={currentTab === t.id ? 'active' : ''}
            onClick={() => go(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        {onOpenNotifications && (
          <button className="ed-cart" onClick={onOpenNotifications} title="Activity & Notifications">
            <Bell size={14} />
            {unreadNotificationsCount !== undefined && unreadNotificationsCount > 0 && (
              <span className="ed-cart-badge" style={{ background: '#0284c7' }}>{unreadNotificationsCount}</span>
            )}
          </button>
        )}
        <button className="ed-cart" onClick={() => go('marketplace')} title="Orders / Cart">
          Cart
          <span className="ed-cart-badge">{cartCount}</span>
        </button>
        {walletAddress ? (
          <>
            {!networkOk && (
              <span className="ed-cart" style={{ background: '#7f1d1d', color: '#fefae0', borderColor: '#7f1d1d' }}>
                Wrong Network
              </span>
            )}
            {roles.slice(0, 2).map((r) => (
              <span key={r} className="ed-cart" style={{ padding: '8px 12px' }} title={`Detected role: ${r}`}>
                {r}
              </span>
            ))}
            <div
              className="ed-cart"
              onClick={() => go('wallet')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: 'rgba(1, 71, 46, 0.08)',
                borderColor: 'rgba(1, 71, 46, 0.25)',
                color: '#01472e',
                fontWeight: 700,
                fontSize: '0.84rem',
                cursor: 'pointer'
              }}
              title="Your Connected Wallet Funds (AGRI Tokens & ETH for Gas)"
            >
              <Coins size={14} color="#01472e" />
              <span>{parseFloat(agriBalance || '0').toLocaleString()} AGRI</span>
              <span style={{ color: 'var(--text-muted)', fontWeight: 400, margin: '0 2px' }}>·</span>
              <span style={{ fontSize: '0.78rem', color: '#0369a1' }}>{parseFloat(ethBalance || '0').toFixed(2)} ETH</span>
            </div>
            <button
              className="ed-cart"
              onClick={() => go('wallet')}
              title={`AGRI ${agriBalance} | ETH ${ethBalance || '0'} | Trust ${reputationScore}`}
            >
              <Wallet size={14} />
              {isFauceting ? '...' : displayName ? `${displayName}${verified ? ' ✓' : ''}` : `${walletAddress!.slice(0, 4)}..${walletAddress!.slice(-2)}`}
            </button>
            <button className="ed-cart" onClick={onClaimFaucet} title="Claim 1,000 AGRI tokens">
              {isFauceting ? '...' : '+1,000 AGRI'}
            </button>
            {onDisconnect && (
              <button
                className="ed-cart"
                onClick={onDisconnect}
                title="Log out of current wallet"
                style={{ color: '#dc2626', borderColor: 'rgba(220,38,38,0.25)', background: 'rgba(220,38,38,0.06)', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}
              >
                <LogOut size={13} /> Log Out
              </button>
            )}
          </>
        ) : (
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {onConnectAdmin && (
              <button
                className="btn btn-secondary btn-sm"
                onClick={onConnectAdmin}
                title="Login with Admin (triggers MetaMask extension popup)"
                style={{ borderColor: '#b45309', color: '#b45309', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}
              >
                <ShieldCheck size={14} /> Login with Admin
              </button>
            )}
            <button
              className="btn btn-primary btn-sm"
              onClick={onConnectWallet}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}
            >
              <Wallet size={14} /> Log In
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
