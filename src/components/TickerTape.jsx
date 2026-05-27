import React, { useEffect, useRef, useState } from 'react';
import { useTrading } from '../context/TradingContext';

// Helper component for blinking effect on price changes
const TickerItem = ({ asset, isActive, onClick }) => {
  const [blinkClass, setBlinkClass] = useState('');
  const prevPriceRef = useRef(asset.price);

  useEffect(() => {
    if (asset.price > prevPriceRef.current) {
      setBlinkClass('blink-up');
      const timer = setTimeout(() => setBlinkClass(''), 500);
      return () => clearTimeout(timer);
    } else if (asset.price < prevPriceRef.current) {
      setBlinkClass('blink-down');
      const timer = setTimeout(() => setBlinkClass(''), 500);
      return () => clearTimeout(timer);
    }
    prevPriceRef.current = asset.price;
  }, [asset.price]);

  const isPositive = asset.change24h >= 0;
  const changeColor = isPositive ? 'var(--color-success)' : 'var(--color-danger)';
  const changeSign = isPositive ? '+' : '';

  return (
    <div
      onClick={onClick}
      className={`ticker-item ${isActive ? 'active' : ''} ${blinkClass}`}
      style={{
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '10px 18px',
        minWidth: '150px'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#fff' }}>{asset.symbol}</span>
        <span style={{
          fontSize: '0.7rem',
          fontWeight: 600,
          color: changeColor,
          background: isPositive ? 'rgba(5, 205, 153, 0.08)' : 'rgba(255, 91, 91, 0.08)',
          padding: '2px 6px',
          borderRadius: '4px'
        }}>
          {changeSign}{asset.change24h.toFixed(2)}%
        </span>
      </div>
      <div style={{
        fontSize: '1rem',
        fontWeight: 700,
        marginTop: '6px',
        color: blinkClass === 'blink-up' 
          ? 'var(--color-success)' 
          : blinkClass === 'blink-down' 
            ? 'var(--color-danger)' 
            : '#fff',
        transition: 'color 0.15s ease'
      }}>
        {asset.price.toLocaleString('en-US', { minimumFractionDigits: asset.precision, maximumFractionDigits: asset.precision })}
      </div>
    </div>
  );
};

const TickerTape = () => {
  const { assets, activeSymbol, setActiveSymbol } = useTrading();

  // Separate assets into crypto and forex
  const cryptos = assets.filter(a => a.type === 'crypto');
  const forexes = assets.filter(a => a.type === 'forex');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', margin: '0' }}>
      {/* Category header labels */}
      <div style={{ display: 'flex', gap: '16px', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
        <span>Instrumen Pasar (Crypto & Forex)</span>
      </div>

      {/* Main scrolling tape */}
      <div className="ticker-tape" style={{ paddingBottom: '6px' }}>
        {assets.map(asset => (
          <TickerItem
            key={asset.symbol}
            asset={asset}
            isActive={asset.symbol === activeSymbol}
            onClick={() => setActiveSymbol(asset.symbol)}
          />
        ))}
      </div>
    </div>
  );
};

export default TickerTape;
