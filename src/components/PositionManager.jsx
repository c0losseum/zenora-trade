import React, { useState } from 'react';
import { useTrading } from '../context/TradingContext';
import { XCircle, Trash2, Calendar, ClipboardList } from 'lucide-react';

const PositionManager = () => {
  const { positions, pendingOrders, tradeHistory, closePosition, cancelPendingOrder } = useTrading();
  const [managerTab, setManagerTab] = useState('active'); // 'active', 'pending', or 'history'

  const activeCount = positions.length;
  const pendingCount = pendingOrders.length;
  const historyCount = tradeHistory.length;

  return (
    <div className="glass-panel" style={{ padding: '0px', width: '100%', minHeight: '280px', overflow: 'hidden' }}>
      {/* Position Header Tabs */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid var(--border-color)',
        padding: '0 16px',
        background: 'rgba(255,255,255,0.01)'
      }}>
        <div style={{ display: 'flex' }}>
          {/* Active positions tab */}
          <button
            onClick={() => setManagerTab('active')}
            className={`tab-btn ${managerTab === 'active' ? 'active' : ''}`}
            style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <span>Posisi Aktif</span>
            <span style={{
              fontSize: '0.7rem',
              background: activeCount > 0 ? 'var(--color-primary)' : 'var(--bg-input)',
              color: activeCount > 0 ? 'var(--text-inverse)' : 'var(--text-muted)',
              padding: '2px 6px',
              borderRadius: '10px',
              fontWeight: 700
            }}>
              {activeCount}
            </span>
          </button>

          {/* Pending Limit Orders tab */}
          <button
            onClick={() => setManagerTab('pending')}
            className={`tab-btn ${managerTab === 'pending' ? 'active' : ''}`}
            style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <span>Order Pending</span>
            <span style={{
              fontSize: '0.7rem',
              background: pendingCount > 0 ? 'var(--color-warning)' : 'var(--bg-input)',
              color: pendingCount > 0 ? 'var(--text-inverse)' : 'var(--text-muted)',
              padding: '2px 6px',
              borderRadius: '10px',
              fontWeight: 700
            }}>
              {pendingCount}
            </span>
          </button>
          
          {/* Trade History tab */}
          <button
            onClick={() => setManagerTab('history')}
            className={`tab-btn ${managerTab === 'history' ? 'active' : ''}`}
            style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <span>Riwayat Transaksi</span>
            <span style={{
              fontSize: '0.7rem',
              background: 'var(--bg-input)',
              color: 'var(--text-muted)',
              padding: '2px 6px',
              borderRadius: '10px',
              fontWeight: 700
            }}>
              {historyCount}
            </span>
          </button>
        </div>
      </div>

      {/* TABS CONTENT */}
      <div style={{ padding: '16px', overflowX: 'auto' }}>
        
        {/* 1. ACTIVE POSITIONS */}
        {managerTab === 'active' && (
          <>
            {positions.length === 0 ? (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '48px 0',
                color: 'var(--text-muted)',
                gap: '12px'
              }}>
                <Calendar size={32} strokeWidth={1.5} />
                <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>Tidak ada posisi trading yang aktif saat ini.</span>
              </div>
            ) : (
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Instrumen</th>
                    <th>Tipe</th>
                    <th>Leverage</th>
                    <th style={{ textAlign: 'right' }}>Harga Masuk</th>
                    <th style={{ textAlign: 'right' }}>Harga Sekarang</th>
                    <th style={{ textAlign: 'right' }}>Margin</th>
                    <th style={{ textAlign: 'center' }}>SL / TP</th>
                    <th style={{ textAlign: 'right' }}>Floating P&L</th>
                    <th style={{ textAlign: 'center' }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {positions.map(pos => {
                    const isLong = pos.type === 'BUY';
                    const pnlVal = pos.unrealizedPnL || 0;
                    const pnlClass = pnlVal > 0 ? 'text-success' : pnlVal < 0 ? 'text-danger' : 'text-muted';
                    const pnlSign = pnlVal > 0 ? '+' : '';
                    const returnPct = pos.margin > 0 ? ((pnlVal) / pos.margin) * 100 : 0;

                    return (
                      <tr key={pos.id}>
                        <td>
                          <div style={{ fontWeight: 700, color: '#fff' }}>{pos.symbol}</div>
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{pos.openTime}</div>
                        </td>
                        <td>
                          <span style={{
                            padding: '3px 8px',
                            borderRadius: '4px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            background: isLong ? 'var(--color-success-bg)' : 'var(--color-danger-bg)',
                            color: isLong ? 'var(--color-success)' : 'var(--color-danger)'
                          }}>
                            {isLong ? 'LONG' : 'SHORT'}
                          </span>
                        </td>
                        <td style={{ fontWeight: 600 }}>{pos.leverage}x</td>
                        <td style={{ textAlign: 'right', fontWeight: 500 }}>
                          ${pos.entryPrice.toLocaleString('en-US')}
                        </td>
                        <td style={{ textAlign: 'right', fontWeight: 500, color: '#fff' }}>
                          ${pos.currentPrice.toLocaleString('en-US')}
                        </td>
                        <td style={{ textAlign: 'right', fontWeight: 500 }}>
                          ${pos.margin.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          <div>SL: {pos.stopLoss ? `$${pos.stopLoss.toLocaleString()}` : '-'}</div>
                          <div>TP: {pos.takeProfit ? `$${pos.takeProfit.toLocaleString()}` : '-'}</div>
                        </td>
                        <td style={{
                          textAlign: 'right',
                          fontWeight: 700,
                          transition: 'color 0.15s'
                        }} className={pnlClass}>
                          <div>{pnlSign}${pnlVal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                          <div style={{ fontSize: '0.75rem', fontWeight: 600 }}>
                            {pnlSign}{returnPct.toFixed(2)}%
                          </div>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <button
                            onClick={() => closePosition(pos.id)}
                            style={{
                              background: 'rgba(255, 91, 91, 0.1)',
                              border: '1px solid rgba(255, 91, 91, 0.3)',
                              color: 'var(--color-danger)',
                              padding: '6px 12px',
                              borderRadius: '6px',
                              fontSize: '0.8rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              transition: 'all 0.2s'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = 'var(--color-danger)';
                              e.currentTarget.style.color = '#fff';
                              e.currentTarget.style.boxShadow = '0 0 10px rgba(255,91,91,0.3)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = 'rgba(255, 91, 91, 0.1)';
                              e.currentTarget.style.color = 'var(--color-danger)';
                              e.currentTarget.style.boxShadow = 'none';
                            }}
                          >
                            <XCircle size={14} />
                            <span>Tutup</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </>
        )}

        {/* 2. PENDING LIMIT ORDERS */}
        {managerTab === 'pending' && (
          <>
            {pendingOrders.length === 0 ? (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '48px 0',
                color: 'var(--text-muted)',
                gap: '12px'
              }}>
                <ClipboardList size={32} strokeWidth={1.5} />
                <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>Tidak ada limit order tertunda saat ini.</span>
              </div>
            ) : (
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Instrumen</th>
                    <th>Tipe</th>
                    <th>Leverage</th>
                    <th style={{ textAlign: 'right' }}>Harga Target Limit</th>
                    <th style={{ textAlign: 'right' }}>Nominal Kontrak</th>
                    <th style={{ textAlign: 'right' }}>Margin Ditahan</th>
                    <th style={{ textAlign: 'center' }}>SL / TP</th>
                    <th style={{ textAlign: 'center' }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingOrders.map(order => {
                    const isLong = order.type === 'BUY';
                    return (
                      <tr key={order.id}>
                        <td>
                          <div style={{ fontWeight: 700, color: '#fff' }}>{order.symbol}</div>
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{order.time}</div>
                        </td>
                        <td>
                          <span style={{
                            padding: '3px 8px',
                            borderRadius: '4px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            background: isLong ? 'var(--color-success-bg)' : 'var(--color-danger-bg)',
                            color: isLong ? 'var(--color-success)' : 'var(--color-danger)'
                          }}>
                            {isLong ? 'LONG LIMIT' : 'SHORT LIMIT'}
                          </span>
                        </td>
                        <td style={{ fontWeight: 600 }}>{order.leverage}x</td>
                        <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--color-primary)' }}>
                          ${order.limitPrice.toLocaleString('en-US')}
                        </td>
                        <td style={{ textAlign: 'right', fontWeight: 500 }}>
                          ${order.amount.toLocaleString('en-US')}
                        </td>
                        <td style={{ textAlign: 'right', fontWeight: 500 }}>
                          ${order.margin.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </td>
                        <td style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          <div>SL: {order.stopLoss ? `$${order.stopLoss.toLocaleString()}` : '-'}</div>
                          <div>TP: {order.takeProfit ? `$${order.takeProfit.toLocaleString()}` : '-'}</div>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <button
                            onClick={() => cancelPendingOrder(order.id)}
                            style={{
                              background: 'rgba(255, 91, 91, 0.1)',
                              border: '1px solid rgba(255, 91, 91, 0.25)',
                              color: 'var(--color-danger)',
                              padding: '6px 12px',
                              borderRadius: '6px',
                              fontSize: '0.8rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                              transition: 'all 0.2s',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = 'var(--color-danger)';
                              e.currentTarget.style.color = '#fff';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = 'rgba(255, 91, 91, 0.1)';
                              e.currentTarget.style.color = 'var(--color-danger)';
                            }}
                          >
                            <span>Batal</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </>
        )}

        {/* 3. TRANSACTION HISTORY */}
        {managerTab === 'history' && (
          <>
            {tradeHistory.length === 0 ? (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '48px 0',
                color: 'var(--text-muted)',
                gap: '12px'
              }}>
                <Trash2 size={32} strokeWidth={1.5} />
                <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>Belum ada riwayat transaksi yang tercatat.</span>
              </div>
            ) : (
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Instrumen</th>
                    <th>Tipe</th>
                    <th>Leverage</th>
                    <th style={{ textAlign: 'right' }}>Harga Beli</th>
                    <th style={{ textAlign: 'right' }}>Harga Jual</th>
                    <th style={{ textAlign: 'right' }}>Margin</th>
                    <th style={{ textAlign: 'right' }}>Realisasi P&L</th>
                    <th style={{ textAlign: 'center' }}>Waktu Tutup</th>
                  </tr>
                </thead>
                <tbody>
                  {tradeHistory.map((hist, idx) => {
                    const isLong = hist.type === 'BUY';
                    const isProfit = hist.pnl >= 0;
                    const pnlClass = isProfit ? 'text-success' : 'text-danger';
                    const pnlSign = isProfit ? '+' : '';
                    const returnPct = hist.margin > 0 ? (hist.pnl / hist.margin) * 100 : 0;

                    return (
                      <tr key={`${hist.id}-${idx}`}>
                        <td>
                          <div style={{ fontWeight: 700, color: '#fff' }}>{hist.symbol}</div>
                        </td>
                        <td>
                          <span style={{
                            padding: '3px 8px',
                            borderRadius: '4px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            background: isLong ? 'var(--color-success-bg)' : 'var(--color-danger-bg)',
                            color: isLong ? 'var(--color-success)' : 'var(--color-danger)'
                          }}>
                            {isLong ? 'LONG' : 'SHORT'}
                          </span>
                        </td>
                        <td style={{ fontWeight: 600 }}>{hist.leverage}x</td>
                        <td style={{ textAlign: 'right' }}>
                          ${hist.entryPrice.toLocaleString('en-US')}
                        </td>
                        <td style={{ textAlign: 'right', color: '#fff' }}>
                          ${hist.closePrice.toLocaleString('en-US')}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          ${hist.margin.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </td>
                        <td style={{ textAlign: 'right', fontWeight: 700 }} className={pnlClass}>
                          <div>{pnlSign}${hist.pnl.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                          <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>
                            {pnlSign}{returnPct.toFixed(2)}%
                          </span>
                        </td>
                        <td style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {hist.closeTime}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </>
        )}

      </div>

      {/* Global P&L typography definitions inside PositionManager for standard CSS styling */}
      <style>{`
        .text-success {
          color: var(--color-success) !important;
        }
        .text-danger {
          color: var(--color-danger) !important;
        }
        .text-muted {
          color: var(--text-muted) !important;
        }
      `}</style>
    </div>
  );
};

export default PositionManager;
