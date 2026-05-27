import React, { useState, useEffect } from 'react';
import { useTrading } from '../context/TradingContext';
import { Info, HelpCircle } from 'lucide-react';

const OrderForm = () => {
  const { activeAsset, placeOrder, marginAvailable } = useTrading();
  
  // Form states
  const [orderType, setOrderType] = useState('MARKET'); // 'MARKET' or 'LIMIT'
  const [tradeType, setTradeType] = useState('BUY'); // 'BUY' (Long) or 'SELL' (Short)
  const [amount, setAmount] = useState('1000'); // Trade size in USD
  const [leverage, setLeverage] = useState(20); // 1x to 100x
  const [limitPrice, setLimitPrice] = useState('');
  
  // SL/TP states
  const [hasSL, setHasSL] = useState(false);
  const [hasTP, setHasTP] = useState(false);
  const [stopLoss, setStopLoss] = useState('');
  const [takeProfit, setTakeProfit] = useState('');

  // Sync limit price with active asset price initially
  useEffect(() => {
    setLimitPrice(activeAsset.price.toString());
  }, [activeAsset.symbol]);

  // Handle asset changes to clear SL/TP or suggest bounds
  useEffect(() => {
    setStopLoss('');
    setTakeProfit('');
    setHasSL(false);
    setHasTP(false);
  }, [activeAsset.symbol]);

  // Calculations
  const parsedAmount = parseFloat(amount) || 0;
  const marginRequired = parsedAmount / leverage;
  const entryPrice = orderType === 'MARKET' ? activeAsset.price : (parseFloat(limitPrice) || activeAsset.price);
  
  // Liquidation Price calculation: assumes 90% margin loss causes liquidation
  let liquidationPrice = 0;
  if (tradeType === 'BUY') {
    liquidationPrice = entryPrice * (1 - 0.9 / leverage);
  } else {
    liquidationPrice = entryPrice * (1 + 0.9 / leverage);
  }

  // Quick percent buttons click
  const handleQuickPercent = (pct) => {
    // marginAvailable = Amount / leverage => Amount = marginAvailable * leverage
    const maxAmount = marginAvailable * leverage;
    const targetAmount = maxAmount * pct;
    // Format to rounded integer or decimal depending on size
    setAmount(Math.floor(targetAmount).toString());
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validations
    if (parsedAmount <= 0) {
      alert('Masukkan jumlah trading yang valid.');
      return;
    }

    if (orderType === 'LIMIT' && (!limitPrice || parseFloat(limitPrice) <= 0)) {
      alert('Masukkan harga limit yang valid.');
      return;
    }

    const slVal = hasSL && stopLoss ? stopLoss : null;
    const tpVal = hasTP && takeProfit ? takeProfit : null;

    // Place order
    const success = placeOrder(
      tradeType,
      parsedAmount,
      leverage,
      slVal,
      tpVal,
      orderType,
      limitPrice
    );

    if (success) {
      // Clear inputs
      setHasSL(false);
      setHasTP(false);
      setStopLoss('');
      setTakeProfit('');
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#fff' }}>Eksekusi Transaksi</h3>
        
        {/* Toggle Order Type (Market / Limit) */}
        <div style={{
          display: 'flex',
          background: 'var(--bg-input)',
          padding: '2px',
          borderRadius: '6px',
          border: '1px solid var(--border-color)'
        }}>
          {['MARKET', 'LIMIT'].map(t => (
            <button
              key={t}
              onClick={() => setOrderType(t)}
              style={{
                padding: '4px 10px',
                border: 'none',
                borderRadius: '4px',
                background: orderType === t ? 'rgba(255,255,255,0.08)' : 'transparent',
                color: orderType === t ? '#fff' : 'var(--text-muted)',
                fontSize: '0.75rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Buy (Long) / Sell (Short) Toggles */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
        <button
          onClick={() => setTradeType('BUY')}
          style={{
            padding: '12px',
            border: '1px solid ' + (tradeType === 'BUY' ? 'var(--color-success)' : 'var(--border-color)'),
            background: tradeType === 'BUY' ? 'rgba(5, 205, 153, 0.1)' : 'transparent',
            color: tradeType === 'BUY' ? 'var(--color-success)' : 'var(--text-muted)',
            borderRadius: '8px',
            fontWeight: 700,
            fontSize: '0.9rem',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
        >
          LONG (Beli)
        </button>
        <button
          onClick={() => setTradeType('SELL')}
          style={{
            padding: '12px',
            border: '1px solid ' + (tradeType === 'SELL' ? 'var(--color-danger)' : 'var(--border-color)'),
            background: tradeType === 'SELL' ? 'rgba(255, 91, 91, 0.1)' : 'transparent',
            color: tradeType === 'SELL' ? 'var(--color-danger)' : 'var(--text-muted)',
            borderRadius: '8px',
            fontWeight: 700,
            fontSize: '0.9rem',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
        >
          SHORT (Jual)
        </button>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {/* Limit Price Input if LIMIT selected */}
        {orderType === 'LIMIT' && (
          <div className="form-group">
            <label className="form-label">Harga Limit (USDT)</label>
            <div className="input-wrapper">
              <input
                type="number"
                step="any"
                required
                className="form-input"
                value={limitPrice}
                onChange={(e) => setLimitPrice(e.target.value)}
              />
              <span className="input-suffix">USDT</span>
            </div>
          </div>
        )}

        {/* Amount Input */}
        <div className="form-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
            <label className="form-label" style={{ margin: 0 }}>Nominal Kontrak</label>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Tersedia: ${marginAvailable.toLocaleString('en-US', { maximumFractionDigits: 2 })}
            </span>
          </div>
          <div className="input-wrapper">
            <input
              type="number"
              min="1"
              required
              className="form-input"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <span className="input-suffix">USD</span>
          </div>
          
          {/* Quick Percentage selection */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', marginTop: '8px' }}>
            {[0.1, 0.25, 0.5, 0.95].map((pct, idx) => {
              const pctLabels = ['10%', '25%', '50%', 'MAX'];
              return (
                <button
                  type="button"
                  key={idx}
                  onClick={() => handleQuickPercent(pct)}
                  style={{
                    padding: '6px',
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '4px',
                    color: 'var(--text-muted)',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.15s'
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--color-primary)'; e.currentTarget.style.color = '#fff'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border-color)'; e.currentTarget.style.color = 'var(--text-muted)'; }}
                >
                  {pctLabels[idx]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Leverage Slider */}
        <div className="form-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.85rem' }}>
            <label className="form-label" style={{ margin: 0 }}>Leverage (Daya Ungkit)</label>
            <span style={{ color: 'var(--color-primary)', fontWeight: 700 }}>{leverage}x</span>
          </div>
          <input
            type="range"
            min="1"
            max="100"
            className="leverage-slider"
            value={leverage}
            onChange={(e) => setLeverage(parseInt(e.target.value))}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
            <span>1x (Tanpa Leverage)</span>
            <span>50x</span>
            <span>100x (Maksimum)</span>
          </div>
        </div>

        {/* Dynamic margin cost / Liquidation price summary panel */}
        <div style={{
          background: 'rgba(255,255,255,0.02)',
          border: '1px solid var(--border-color)',
          borderRadius: '8px',
          padding: '12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          fontSize: '0.8rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)' }}>Kebutuhan Margin:</span>
            <span style={{ fontWeight: 600, color: '#fff' }}>
              ${marginRequired.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)' }}>Est. Harga Likuidasi:</span>
            <span style={{ fontWeight: 600, color: 'var(--color-warning)' }}>
              {liquidationPrice.toLocaleString('en-US', { minimumFractionDigits: activeAsset.precision, maximumFractionDigits: activeAsset.precision })} USDT
            </span>
          </div>
        </div>

        {/* Stop Loss (SL) Check and Form input */}
        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <input
              type="checkbox"
              id="sl-check"
              checked={hasSL}
              onChange={(e) => setHasSL(e.target.checked)}
              style={{ cursor: 'pointer', accentColor: 'var(--color-primary)' }}
            />
            <label htmlFor="sl-check" style={{ fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', color: '#fff' }}>
              Atur Stop Loss (SL)
            </label>
          </div>
          {hasSL && (
            <div className="input-wrapper">
              <input
                type="number"
                step="any"
                required
                placeholder={`Batasi kerugian di harga...`}
                className="form-input"
                value={stopLoss}
                onChange={(e) => setStopLoss(e.target.value)}
              />
              <span className="input-suffix">USDT</span>
            </div>
          )}
        </div>

        {/* Take Profit (TP) Check and Form input */}
        <div style={{ paddingTop: '4px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <input
              type="checkbox"
              id="tp-check"
              checked={hasTP}
              onChange={(e) => setHasTP(e.target.checked)}
              style={{ cursor: 'pointer', accentColor: 'var(--color-primary)' }}
            />
            <label htmlFor="tp-check" style={{ fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', color: '#fff' }}>
              Atur Take Profit (TP)
            </label>
          </div>
          {hasTP && (
            <div className="input-wrapper">
              <input
                type="number"
                step="any"
                required
                placeholder={`Ambil profit di harga...`}
                className="form-input"
                value={takeProfit}
                onChange={(e) => setTakeProfit(e.target.value)}
              />
              <span className="input-suffix">USDT</span>
            </div>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className={`btn-trade ${tradeType === 'BUY' ? 'btn-buy' : 'btn-sell'}`}
          style={{ marginTop: '6px' }}
        >
          {tradeType === 'BUY' ? 'Buka Posisi LONG' : 'Buka Posisi SHORT'}
        </button>
      </form>
    </div>
  );
};

export default OrderForm;
