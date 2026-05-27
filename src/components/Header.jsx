import React, { useState } from 'react';
import { useTrading } from '../context/TradingContext';
import { TrendingUp, Wallet, Activity, RefreshCw } from 'lucide-react';
import DepositModal from './DepositModal';

const Header = () => {
  const { balance, equity, marginUsed, marginAvailable, positions } = useTrading();
  const [isDepositOpen, setIsDepositOpen] = useState(false);

  // Calculate total unrealized profit/loss
  const totalPnL = positions.reduce((sum, pos) => sum + (pos.unrealizedPnL || 0), 0);
  const pnlClass = totalPnL > 0 ? 'text-success' : totalPnL < 0 ? 'text-danger' : 'text-muted';
  const pnlSign = totalPnL > 0 ? '+' : '';

  return (
    <>
      <header className="glass-panel" style={{
        margin: '16px 16px 0 16px',
        padding: '16px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderRadius: 'var(--border-radius)',
        zIndex: 10
      }}>
        {/* Left Side: Brand Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
            width: '40px',
            height: '40px',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 15px rgba(0, 240, 255, 0.4)'
          }}>
            <TrendingUp size={22} color="#060913" strokeWidth={2.5} />
          </div>
          <div>
            <h1 style={{
              fontSize: '1.4rem',
              fontWeight: 700,
              letterSpacing: '0.5px',
              background: 'linear-gradient(90deg, #fff, #a5b4fc)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              margin: 0
            }}>
              ZENORA <span style={{ color: 'var(--color-primary)' }}>TRADE</span>
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '2px' }}>
              <span style={{
                display: 'inline-block',
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-success)',
                boxShadow: '0 0 8px var(--color-success)'
              }}></span>
              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.5px' }}>
                SIMULATOR LIVE
              </span>
            </div>
          </div>
        </div>

        {/* Center/Right: Account Statistics Summary */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }} className="header-stats">
          {/* Equity */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>Net Equity</span>
            <span style={{ fontSize: '1.15rem', fontWeight: 700, color: '#fff', letterSpacing: '0.2px' }}>
              ${equity.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>

          {/* Cash Balance */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>Saldo Tunai</span>
            <span style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-main)' }}>
              ${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>

          {/* Margin info */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>Margin Terpakai</span>
            <span style={{ fontSize: '1.1rem', fontWeight: 600, color: marginUsed > 0 ? 'var(--color-warning)' : 'var(--text-main)' }}>
              ${marginUsed.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>

          {/* Real-time Unrealized PnL */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>Floating P&L</span>
            <span style={{
              fontSize: '1.1rem',
              fontWeight: 700,
              transition: 'color 0.2s'
            }} className={pnlClass}>
              {pnlSign}${totalPnL.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>

          {/* Deposit Button */}
          <button 
            onClick={() => setIsDepositOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: 'linear-gradient(135deg, rgba(0, 240, 255, 0.1), rgba(140, 82, 255, 0.1))',
              border: '1px solid rgba(0, 240, 255, 0.3)',
              color: 'var(--color-primary)',
              padding: '10px 18px',
              borderRadius: '8px',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 0 12px rgba(0, 240, 255, 0.2)';
              e.currentTarget.style.borderColor = 'var(--color-primary)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.borderColor = 'rgba(0, 240, 255, 0.3)';
            }}
          >
            <Wallet size={16} />
            <span>Dompet Virtual</span>
          </button>
        </div>
      </header>

      {/* Wallet Deposit Modal */}
      {isDepositOpen && (
        <DepositModal onClose={() => setIsDepositOpen(false)} />
      )}

      {/* Embedded CSS style overrides for Header metrics layout */}
      <style>{`
        @media (max-width: 900px) {
          .header-stats {
            display: none !important;
          }
        }
      `}</style>
    </>
  );
};

export default Header;
