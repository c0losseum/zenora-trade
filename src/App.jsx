import React, { useState, useEffect, useRef } from 'react';
import { TradingProvider, useTrading } from './context/TradingContext';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import TickerTape from './components/TickerTape';
import TradingChart from './components/TradingChart';
import OrderForm from './components/OrderForm';
import OrderBook from './components/OrderBook';
import PositionManager from './components/PositionManager';
import AuthPage from './components/AuthPage';
import { Wallet, BarChart3, ArrowUpRight, ArrowDownRight, Award, Flame, Zap, ArrowLeft, TrendingUp } from 'lucide-react';

// Sparkline component to render miniature SVG trend lines
const Sparkline = ({ candles }) => {
  if (!candles || candles.length === 0) return null;
  
  // Extract close prices (take last 20 ticks)
  const prices = candles.slice(-20).map(c => c.close);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const diff = max - min || 1;
  
  const width = 100;
  const height = 30;
  const points = prices.map((p, idx) => {
    const x = (idx / (prices.length - 1)) * width;
    const y = height - ((p - min) / diff) * height;
    return `${x},${y}`;
  }).join(' ');

  const isBullish = prices[prices.length - 1] >= prices[0];
  const strokeColor = isBullish ? 'var(--color-success)' : 'var(--color-danger)';

  return (
    <svg width={width} height={height} style={{ overflow: 'visible' }}>
      <polyline
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.8"
        points={points}
      />
    </svg>
  );
};

// Range 24h visual indicator slider
const Range24h = ({ price, low, high, precision }) => {
  const percent = Math.max(0, Math.min(100, ((price - low) / (high - low || 1)) * 100));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', width: '130px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: 'var(--text-muted)' }}>
        <span>${low.toLocaleString('en-US', { minimumFractionDigits: precision })}</span>
        <span>${high.toLocaleString('en-US', { minimumFractionDigits: precision })}</span>
      </div>
      <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.06)', borderRadius: '2px', position: 'relative' }}>
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          bottom: 0,
          right: `${100 - percent}%`,
          background: 'var(--color-primary)',
          borderRadius: '2px',
          boxShadow: '0 0 4px var(--color-primary)'
        }}></div>
      </div>
    </div>
  );
};

// Blinking price cell for real-time table ticks
const LivePriceCell = ({ price, prevPrice, precision }) => {
  const [blinkClass, setBlinkClass] = useState('');
  const prevPriceRef = useRef(price);

  useEffect(() => {
    if (price > prevPriceRef.current) {
      setBlinkClass('blink-up');
      const timer = setTimeout(() => setBlinkClass(''), 500);
      return () => clearTimeout(timer);
    } else if (price < prevPriceRef.current) {
      setBlinkClass('blink-down');
      const timer = setTimeout(() => setBlinkClass(''), 500);
      return () => clearTimeout(timer);
    }
    prevPriceRef.current = price;
  }, [price]);

  const textColor = blinkClass === 'blink-up' 
    ? 'var(--color-success)' 
    : blinkClass === 'blink-down' 
      ? 'var(--color-danger)' 
      : '#fff';

  return (
    <span style={{ 
      fontWeight: 700, 
      color: textColor,
      transition: 'color 0.2s',
      fontSize: '0.95rem'
    }} className={blinkClass}>
      ${price.toLocaleString('en-US', { minimumFractionDigits: precision, maximumFractionDigits: precision })}
    </span>
  );
};

const AppContent = () => {
  const { activeTab, setActiveTab, balance, equity, marginUsed, positions, tradeHistory, assets, activeSymbol, setActiveSymbol, allPriceHistory, currentUser } = useTrading();
  
  const [marketFilter, setMarketFilter] = useState('ALL'); // 'ALL', 'CRYPTO', 'FOREX'

  const filteredAssets = assets.filter(asset => {
    if (marketFilter === 'ALL') return true;
    if (marketFilter === 'CRYPTO') return asset.type === 'crypto';
    if (marketFilter === 'FOREX') return asset.type === 'forex';
    return true;
  });

  // Helper stats calculations for portfolio & analytics
  const totalTrades = tradeHistory.length;
  const profitableTrades = tradeHistory.filter(t => t.pnl > 0).length;
  const winRate = totalTrades > 0 ? (profitableTrades / totalTrades) * 100 : 0;
  
  const netPnL = tradeHistory.reduce((sum, t) => sum + t.pnl, 0);
  const totalPnL = positions.reduce((sum, pos) => sum + (pos.unrealizedPnL || 0), 0);

  const bestTrade = totalTrades > 0 ? Math.max(...tradeHistory.map(t => t.pnl)) : 0;
  const worstTrade = totalTrades > 0 ? Math.min(...tradeHistory.map(t => t.pnl)) : 0;

  if (!currentUser) {
    return <AuthPage />;
  }

  return (
    <div className="app-container">
      {/* Sidebar navigation */}
      <Sidebar />

      {/* Main layout container */}
      <main className="main-content">
        <Header />

        {/* 1. TREN PASAR (MAIN MARKET TRENDS VIEW) */}
        {activeTab === 'Markets' && (
          <div style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* Header section with page descriptive details */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fff', letterSpacing: '0.2px' }}>Tren Pasar Real-Time</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '2px' }}>
                  Pilih aset dari daftar tren pasar kripto maupun valuta asing di bawah untuk mulai menganalisis grafik & trading.
                </p>
              </div>

              {/* Category Filter buttons */}
              <div style={{
                display: 'flex',
                background: 'var(--bg-input)',
                padding: '4px',
                borderRadius: '8px',
                border: '1px solid var(--border-color)'
              }}>
                {['ALL', 'CRYPTO', 'FOREX'].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setMarketFilter(cat)}
                    style={{
                      padding: '6px 14px',
                      border: 'none',
                      borderRadius: '6px',
                      background: marketFilter === cat ? 'rgba(255,255,255,0.08)' : 'transparent',
                      color: marketFilter === cat ? 'var(--color-primary)' : 'var(--text-muted)',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Main Markets Table grid */}
            <div className="glass-panel" style={{ overflow: 'hidden', padding: '0px' }}>
              <table className="custom-table" style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th>Instrumen</th>
                    <th>Kategori</th>
                    <th style={{ textAlign: 'right' }}>Harga Terkini</th>
                    <th>Perubahan 24 Jam</th>
                    <th>Rentang Harian (L/H)</th>
                    <th style={{ paddingLeft: '32px' }}>Tren Terakhir</th>
                    <th style={{ textAlign: 'center' }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAssets.map(asset => {
                    const isCrypto = asset.type === 'crypto';
                    const isPositive = asset.change24h >= 0;
                    
                    // Fetch historical data for sparkline
                    const history = allPriceHistory[asset.symbol] || [];

                    return (
                      <tr key={asset.symbol}>
                        {/* Asset symbol details */}
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.95rem' }}>{asset.symbol}</div>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{asset.name}</span>
                          </div>
                        </td>

                        {/* Category tag */}
                        <td>
                          <span style={{
                            padding: '3px 8px',
                            borderRadius: '4px',
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            background: isCrypto ? 'rgba(0, 240, 255, 0.08)' : 'rgba(140, 82, 255, 0.08)',
                            color: isCrypto ? 'var(--color-primary)' : 'var(--color-secondary)'
                          }}>
                            {isCrypto ? 'Crypto' : 'Forex'}
                          </span>
                        </td>

                        {/* Live ticking price */}
                        <td style={{ textAlign: 'right' }}>
                          <LivePriceCell 
                            price={asset.price} 
                            prevPrice={asset.prevPrice} 
                            precision={asset.precision} 
                          />
                        </td>

                        {/* 24h change percentage badge */}
                        <td>
                          <span style={{
                            padding: '4px 8px',
                            borderRadius: '4px',
                            fontSize: '0.8rem',
                            fontWeight: 700,
                            background: isPositive ? 'var(--color-success-bg)' : 'var(--color-danger-bg)',
                            color: isPositive ? 'var(--color-success)' : 'var(--color-danger)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '2px'
                          }}>
                            {isPositive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                            {isPositive ? '+' : ''}{asset.change24h.toFixed(2)}%
                          </span>
                        </td>

                        {/* 24h high/low range slider */}
                        <td>
                          <Range24h 
                            price={asset.price} 
                            low={asset.low24h} 
                            high={asset.high24h} 
                            precision={asset.precision} 
                          />
                        </td>

                        {/* Sparkline mini-trends */}
                        <td style={{ paddingLeft: '32px', verticalAlign: 'middle' }}>
                          <Sparkline candles={history} />
                        </td>

                        {/* Action buttons to trigger the specific trade terminal bundle */}
                        <td style={{ textAlign: 'center' }}>
                          <button
                            onClick={() => {
                              setActiveSymbol(asset.symbol);
                              setActiveTab('Trade');
                            }}
                            style={{
                              background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
                              border: 'none',
                              color: 'var(--text-inverse)',
                              padding: '8px 16px',
                              borderRadius: '6px',
                              fontSize: '0.8rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              transition: 'all 0.2s',
                              boxShadow: '0 2px 10px rgba(0, 240, 255, 0.2)'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.boxShadow = '0 0 15px var(--color-primary)';
                              e.currentTarget.style.transform = 'translateY(-1px)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.boxShadow = '0 2px 10px rgba(0, 240, 255, 0.2)';
                              e.currentTarget.style.transform = 'translateY(0)';
                            }}
                          >
                            <Zap size={12} fill="var(--text-inverse)" />
                            <span>Mulai Trading</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Quick portfolio overview below the list */}
            <div className="portfolio-grid" style={{ padding: 0 }}>
              <div className="glass-panel" style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <TrendingUp size={20} color="var(--color-primary)" />
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Total Ekuitas Akun Latihan</span>
                    <h4 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#fff' }}>
                      ${equity.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </h4>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '20px' }}>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Saldo Kas:</span>
                    <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                      ${balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </div>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Posisi Terbuka:</span>
                    <div style={{ fontSize: '0.95rem', fontWeight: 600, color: '#fff', textAlign: 'right' }}>
                      {positions.length}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. TERMINAL TRADING VIEW (SPECIFIC MARKET BUNDLE + CHART) */}
        {activeTab === 'Trade' && (
          <div style={{ padding: '24px', maxWidth: '1600px', margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            {/* Top Navigation banner back link */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 24px',
              borderBottom: '1px solid var(--border-color)',
              background: 'rgba(255,255,255,0.01)'
            }}>
              <button
                onClick={() => setActiveTab('Markets')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  transition: 'color 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-primary)'}
                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
              >
                <ArrowLeft size={16} />
                <span>Kembali ke Tren Pasar</span>
              </button>

              <span style={{ color: 'var(--border-color)' }}>|</span>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{
                  padding: '2px 6px',
                  borderRadius: '4px',
                  background: 'var(--color-primary-glow)',
                  color: 'var(--color-primary)',
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  textTransform: 'uppercase'
                }}>
                  Market Terpilih
                </span>
                <span style={{ color: '#fff', fontWeight: 700, fontSize: '0.9rem' }}>{activeSymbol}</span>
              </div>
            </div>

            {/* Price Ticker Tape rendered outside the grid */}
            <TickerTape />

            {/* Assembled layout bundle grid containing exactly 2 columns */}
            <div className="dashboard-grid" style={{ padding: 0, margin: 0, width: '100%', maxWidth: 'none' }}>
              {/* Left Column: Candlestick canvas chart & Positions */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0 }}>
                <TradingChart />
                <PositionManager />
              </div>

              {/* Right Column: Execution Form & Order Book */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <OrderForm />
                <OrderBook />
              </div>
            </div>
          </div>
        )}

        {/* 3. PORTFOLIO & ASSETS VIEW */}
        {activeTab === 'Portfolio' && (
          <div style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* Page Header */}
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#fff' }}>Ikhtisar Portofolio</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Status kepemilikan aset dan saldo akun trading Anda</p>
            </div>

            {/* Performance Grid Cards */}
            <div className="portfolio-grid" style={{ padding: 0 }}>
              <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>Total Kekayaan Bersih (Equity)</span>
                <span style={{ fontSize: '1.75rem', fontWeight: 700, color: '#fff' }}>
                  ${equity.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Kas + Floating Profit/Loss</span>
              </div>

              <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>Saldo Tunai (Available Cash)</span>
                <span style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--color-primary)' }}>
                  ${balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Siap digunakan untuk membuka posisi</span>
              </div>

              <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>Floating Profit / Loss</span>
                <span style={{
                  fontSize: '1.75rem',
                  fontWeight: 700,
                  color: totalPnL > 0 ? 'var(--color-success)' : totalPnL < 0 ? 'var(--color-danger)' : 'var(--text-muted)'
                }}>
                  {totalPnL > 0 ? '+' : ''}${totalPnL.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Dari {positions.length} posisi yang sedang berjalan</span>
              </div>

              <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>Realisasi Profit Bersih (Nett)</span>
                <span style={{
                  fontSize: '1.75rem',
                  fontWeight: 700,
                  color: netPnL > 0 ? 'var(--color-success)' : netPnL < 0 ? 'var(--color-danger)' : 'var(--text-muted)'
                }}>
                  {netPnL > 0 ? '+' : ''}${netPnL.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Dari {totalTrades} transaksi yang sudah ditutup</span>
              </div>
            </div>

            {/* Asset Allocation & Holdings */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              {/* Left Column: Holdings breakdown */}
              <div className="glass-panel" style={{ padding: '20px' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#fff', marginBottom: '16px' }}>Daftar Aset Dipantau</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {assets.map(asset => {
                    const isCrypto = asset.type === 'crypto';
                    return (
                      <div key={asset.symbol} style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '12px',
                        background: 'rgba(255,255,255,0.02)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '8px'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <span style={{
                            padding: '4px 8px',
                            borderRadius: '6px',
                            background: isCrypto ? 'rgba(0, 240, 255, 0.08)' : 'rgba(140, 82, 255, 0.08)',
                            color: isCrypto ? 'var(--color-primary)' : 'var(--color-secondary)',
                            fontSize: '0.7rem',
                            fontWeight: 700
                          }}>
                            {isCrypto ? 'CRYPTO' : 'FOREX'}
                          </span>
                          <div>
                            <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.9rem' }}>{asset.symbol}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{asset.name}</div>
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.95rem' }}>
                            ${asset.price.toLocaleString('en-US', { minimumFractionDigits: asset.precision })}
                          </div>
                          <div style={{
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            color: asset.change24h >= 0 ? 'var(--color-success)' : 'var(--color-danger)'
                          }}>
                            {asset.change24h >= 0 ? '+' : ''}{asset.change24h.toFixed(2)}%
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Positions & History */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <PositionManager />
              </div>
            </div>
          </div>
        )}

        {/* 4. PERFORMANCE ANALYTICS VIEW */}
        {activeTab === 'Analytics' && (
          <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* Page Header */}
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#fff' }}>Analisis Trading & Kinerja</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Analisis data historis trading untuk meningkatkan rasio profitabilitas Anda</p>
            </div>

            {totalTrades === 0 ? (
              <div className="glass-panel" style={{
                padding: '60px 20px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '16px',
                textAlign: 'center'
              }}>
                <div style={{
                  background: 'var(--color-primary-glow)',
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--color-primary)',
                  boxShadow: 'var(--shadow-neon)'
                }}>
                  <BarChart3 size={28} />
                </div>
                <div>
                  <h3 style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 700, marginBottom: '6px' }}>Data Analisis Belum Tersedia</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', maxWidth: '380px', margin: '0 auto' }}>
                    Silakan buka posisi di **Tren Pasar** dan lakukan transaksi di **Terminal Trading**, lalu tutup posisi tersebut untuk melihat laporan performa trading lengkap di halaman ini.
                  </p>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                
                {/* Win rate dashboard gauge card */}
                <div className="glass-panel" style={{ padding: '24px', display: 'grid', gridTemplateColumns: '300px 1fr', gap: '24px', alignItems: 'center' }}>
                  
                  {/* Win rate graphic ring */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderRight: '1px solid var(--border-color)', paddingRight: '24px' }}>
                    <div style={{
                      width: '140px',
                      height: '140px',
                      borderRadius: '50%',
                      background: `conic-gradient(var(--color-success) ${winRate}%, var(--bg-main) ${winRate}% 100%)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative',
                      boxShadow: 'inset 0 0 10px rgba(0,0,0,0.5)'
                    }}>
                      {/* Inner circle mask */}
                      <div style={{
                        width: '110px',
                        height: '110px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--bg-panel)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <span style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff' }}>
                          {winRate.toFixed(1)}%
                        </span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.5px' }}>
                          WIN RATE
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Summary performance statement */}
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                      <Award size={20} color="var(--color-warning)" />
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff' }}>
                        {winRate >= 70 ? 'Trader Professional (Expert)' : winRate >= 50 ? 'Trader Konsisten (Profitable)' : 'Evaluasi Strategi Trading Anda'}
                      </h3>
                    </div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: '1.4' }}>
                      Rasio kemenangan Anda saat ini berada pada angka **{winRate.toFixed(1)}%** dengan total **{totalTrades} kali eksekusi**. 
                      {winRate >= 50 ? ' Kinerja yang stabil, pertahankan rasio RR (Risk/Reward) yang konsisten agar portofolio terus bertumbuh.' : ' Coba untuk lebih disiplin membatasi kerugian (Stop Loss) dan biarkan profit Anda berlari (Let profits run) untuk meningkatkan rasio profit.'}
                    </p>

                    {/* Progress representation ratio */}
                    <div style={{ marginTop: '20px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '6px', fontWeight: 600 }}>
                        <span style={{ color: 'var(--color-success)' }}>Profit: {profitableTrades} Transaksi</span>
                        <span style={{ color: 'var(--color-danger)' }}>Loss: {totalTrades - profitableTrades} Transaksi</span>
                      </div>
                      <div style={{ width: '100%', height: '8px', background: 'var(--bg-input)', borderRadius: '4px', overflow: 'hidden', display: 'flex' }}>
                        <div style={{ width: `${winRate}%`, backgroundColor: 'var(--color-success)', transition: 'width 0.5s' }}></div>
                        <div style={{ width: `${100 - winRate}%`, backgroundColor: 'var(--color-danger)', transition: 'width 0.5s' }}></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Analytical breakdown grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  
                  {/* Left panel: Profit/Loss stats details */}
                  <div className="glass-panel" style={{ padding: '20px' }}>
                    <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff', marginBottom: '16px' }}>Statistik Kunci</h3>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Total Profit Bersih:</span>
                        <span style={{ fontWeight: 700, color: netPnL >= 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>
                          {netPnL >= 0 ? '+' : ''}${netPnL.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Transaksi Terbaik (Max Win):</span>
                        <span style={{ fontWeight: 700, color: 'var(--color-success)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <ArrowUpRight size={14} />
                          ${bestTrade.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Transaksi Terburuk (Max Loss):</span>
                        <span style={{ fontWeight: 700, color: 'var(--color-danger)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <ArrowDownRight size={14} />
                          ${worstTrade.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '4px' }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Rata-rata Hasil Per Transaksi:</span>
                        <span style={{ fontWeight: 700, color: (netPnL / totalTrades) >= 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>
                          ${(netPnL / totalTrades).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right panel: Psychological rating or tips */}
                  <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifycontent: 'space-between' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                        <Flame size={18} color="var(--color-primary)" />
                        <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff' }}>Karakteristik Trading</h3>
                      </div>
                      
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: '1.45' }}>
                        <p>
                          • **Tipe Strategi**: {bestTrade > 500 ? 'Agresif (High-Risk/High-Reward)' : 'Konservatif (Low-Risk/Stable)'}
                        </p>
                        <p>
                          • **Faktor Keuntungan**: Dengan rata-rata profit sebesar **${(netPnL / totalTrades).toFixed(2)}**, Anda disarankan untuk konsisten menjaga target ratio RR minimal **1:2** di setiap transaksi terminal Anda.
                        </p>
                        <p>
                          • **Rekomendasi Aset**: Aset Forex seperti **EUR/USD** memiliki pergerakan yang stabil, sangat cocok untuk pemula. Sedangkan aset Crypto seperti **BTC/USDT** atau **SOL/USDT** memiliki volatilitas tinggi untuk profit cepat namun berisiko likuidasi tinggi.
                        </p>
                      </div>
                    </div>

                    <div style={{
                      marginTop: '16px',
                      background: 'rgba(0, 240, 255, 0.03)',
                      border: '1px dashed var(--color-primary-glow)',
                      borderRadius: '8px',
                      padding: '10px',
                      fontSize: '0.75rem',
                      color: 'var(--text-muted)'
                    }}>
                      💡 *Tips Latihan: Gunakan leverage di bawah 10x dan selalu aktifkan Stop Loss (SL) untuk membiasakan pengelolaan manajemen risiko yang aman.*
                    </div>
                  </div>

                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

function App() {
  return (
    <TradingProvider>
      <AppContent />
    </TradingProvider>
  );
}

export default App;
