import React from 'react';
import { useTrading } from '../context/TradingContext';
import { TrendingUp, TrendingDown } from 'lucide-react';

const OrderBook = () => {
  const { orderBook, activeAsset } = useTrading();

  // Find max total to scale depth bars
  const maxBidTotal = Math.max(...orderBook.bids.map(b => b.total), 1);
  const maxAskTotal = Math.max(...orderBook.asks.map(a => a.total), 1);
  const maxTotal = Math.max(maxBidTotal, maxAskTotal);

  const isUp = activeAsset.price >= activeAsset.prevPrice;
  const priceColor = isUp ? 'var(--color-success)' : 'var(--color-danger)';
  const ArrowIcon = isUp ? TrendingUp : TrendingDown;

  return (
    <div className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', height: '100%', minHeight: '380px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
        <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff' }}>Buku Order (Live)</h3>
        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
          Spread: {((orderBook.asks[0]?.price - orderBook.bids[0]?.price) || 0).toLocaleString('en-US', { minimumFractionDigits: activeAsset.precision })}
        </span>
      </div>

      {/* Grid Headers */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', paddingBottom: '6px', borderBottom: '1px solid var(--border-color)', fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
        <span>Harga (USDT)</span>
        <span style={{ textAlign: 'right' }}>Jumlah</span>
        <span style={{ textAlign: 'right' }}>Total (USDT)</span>
      </div>

      {/* ASKS (Sells) - Top list (descending) */}
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'flex-end', overflow: 'hidden', padding: '4px 0' }}>
        {orderBook.asks.map((ask, idx) => {
          const depthPercent = Math.min(100, (ask.total / maxTotal) * 100);
          return (
            <div
              key={`ask-${idx}`}
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                fontSize: '0.8rem',
                padding: '4px 0',
                position: 'relative',
                zIndex: 1
              }}
            >
              {/* Depth bar visual indicator */}
              <div style={{
                position: 'absolute',
                top: 0,
                right: 0,
                bottom: 0,
                width: `${depthPercent}%`,
                backgroundColor: 'rgba(255, 91, 91, 0.05)',
                zIndex: -1,
                transition: 'width 0.3s ease'
              }}></div>
              
              <span style={{ color: 'var(--color-danger)', fontWeight: 600 }}>
                {ask.price.toLocaleString('en-US', { minimumFractionDigits: activeAsset.precision, maximumFractionDigits: activeAsset.precision })}
              </span>
              <span style={{ textAlign: 'right', color: 'var(--text-main)' }}>
                {ask.amount.toLocaleString('en-US', { minimumFractionDigits: 3 })}
              </span>
              <span style={{ textAlign: 'right', color: 'var(--text-muted)' }}>
                {ask.total.toLocaleString('en-US', { maximumFractionDigits: 0 })}
              </span>
            </div>
          );
        })}
      </div>

      {/* MID SECTION: Ticking Price */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        padding: '12px 0',
        margin: '8px 0',
        borderTop: '1px solid var(--border-color)',
        borderBottom: '1px solid var(--border-color)',
        background: isUp ? 'rgba(5, 205, 153, 0.03)' : 'rgba(255, 91, 91, 0.03)',
        borderRadius: '6px',
        transition: 'background 0.3s'
      }}>
        <ArrowIcon size={16} color={priceColor} />
        <span style={{
          fontSize: '1.25rem',
          fontWeight: 800,
          color: priceColor,
          letterSpacing: '0.5px',
          transition: 'color 0.2s'
        }}>
          {activeAsset.price.toLocaleString('en-US', { minimumFractionDigits: activeAsset.precision, maximumFractionDigits: activeAsset.precision })}
        </span>
        <span style={{ fontSize: '0.75rem', color: priceColor }}>
          {isUp ? 'UP' : 'DOWN'}
        </span>
      </div>

      {/* BIDS (Buys) - Bottom list (ascending) */}
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden', padding: '4px 0' }}>
        {orderBook.bids.map((bid, idx) => {
          const depthPercent = Math.min(100, (bid.total / maxTotal) * 100);
          return (
            <div
              key={`bid-${idx}`}
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                fontSize: '0.8rem',
                padding: '4px 0',
                position: 'relative',
                zIndex: 1
              }}
            >
              {/* Depth bar visual indicator */}
              <div style={{
                position: 'absolute',
                top: 0,
                right: 0,
                bottom: 0,
                width: `${depthPercent}%`,
                backgroundColor: 'rgba(5, 205, 153, 0.05)',
                zIndex: -1,
                transition: 'width 0.3s ease'
              }}></div>

              <span style={{ color: 'var(--color-success)', fontWeight: 600 }}>
                {bid.price.toLocaleString('en-US', { minimumFractionDigits: activeAsset.precision, maximumFractionDigits: activeAsset.precision })}
              </span>
              <span style={{ textAlign: 'right', color: 'var(--text-main)' }}>
                {bid.amount.toLocaleString('en-US', { minimumFractionDigits: 3 })}
              </span>
              <span style={{ textAlign: 'right', color: 'var(--text-muted)' }}>
                {bid.total.toLocaleString('en-US', { maximumFractionDigits: 0 })}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OrderBook;
