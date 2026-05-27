import React, { useState } from 'react';
import { useTrading } from '../context/TradingContext';
import { X, Wallet, ArrowDownCircle, ArrowUpCircle } from 'lucide-react';

const DepositModal = ({ onClose }) => {
  const { balance, handleFundAdjustment } = useTrading();
  const [amount, setAmount] = useState('10000');
  const [actionType, setActionType] = useState('deposit'); // 'deposit' or 'withdraw'

  const handleAdjust = (e) => {
    e.preventDefault();
    const val = parseFloat(amount);
    
    if (isNaN(val) || val <= 0) {
      alert('Masukkan jumlah dana yang valid!');
      return;
    }

    if (actionType === 'withdraw' && val > balance) {
      alert('Saldo tunai tidak mencukupi untuk melakukan penarikan!');
      return;
    }

    const success = handleFundAdjustment(val, actionType);
    if (success) {
      const actionMsg = actionType === 'deposit' ? 'Ditambahkan' : 'Ditarik';
      alert(`Berhasil! Dana virtual sebesar $${val.toLocaleString('en-US')} telah ${actionMsg.toLowerCase()} ke dompet Anda.`);
      onClose();
    }
  };

  const handlePreset = (preset) => {
    setAmount(preset.toString());
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="glass-panel modal-content glow-cyan" 
        onClick={(e) => e.stopPropagation()}
        style={{ position: 'relative' }}
      >
        {/* Close Button */}
        <button 
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            background: 'transparent',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            padding: '4px'
          }}
        >
          <X size={20} />
        </button>

        {/* Modal Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
          <div style={{
            background: 'var(--color-primary-glow)',
            color: 'var(--color-primary)',
            width: '36px',
            height: '36px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Wallet size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff', margin: 0 }}>Dompet Akun Virtual</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Tambah atau tarik dana latihan trading</span>
          </div>
        </div>

        {/* Current Balance Card */}
        <div style={{
          background: 'rgba(255,255,255,0.02)',
          border: '1px solid var(--border-color)',
          borderRadius: '8px',
          padding: '16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px'
        }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Saldo Saat Ini:</span>
          <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)' }}>
            ${balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </span>
        </div>

        {/* Action Selector */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '10px',
          background: 'var(--bg-input)',
          padding: '4px',
          borderRadius: '8px',
          border: '1px solid var(--border-color)',
          marginBottom: '20px'
        }}>
          <button
            onClick={() => setActionType('deposit')}
            style={{
              padding: '10px',
              border: 'none',
              borderRadius: '6px',
              background: actionType === 'deposit' ? 'var(--bg-card-hover)' : 'transparent',
              color: actionType === 'deposit' ? 'var(--color-success)' : 'var(--text-muted)',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              transition: 'all 0.15s'
            }}
          >
            <ArrowDownCircle size={16} />
            <span>Simulasi Deposit</span>
          </button>
          <button
            onClick={() => setActionType('withdraw')}
            style={{
              padding: '10px',
              border: 'none',
              borderRadius: '6px',
              background: actionType === 'withdraw' ? 'var(--bg-card-hover)' : 'transparent',
              color: actionType === 'withdraw' ? 'var(--color-danger)' : 'var(--text-muted)',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              transition: 'all 0.15s'
            }}
          >
            <ArrowUpCircle size={16} />
            <span>Simulasi Penarikan</span>
          </button>
        </div>

        {/* Amount Form */}
        <form onSubmit={handleAdjust} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Jumlah Dana (USD)</label>
            <div className="input-wrapper">
              <input
                type="number"
                min="10"
                required
                className="form-input"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
              <span className="input-suffix">USD</span>
            </div>
          </div>

          {/* Preset Buttons */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
            {[5000, 10000, 25000, 50000].map(val => (
              <button
                type="button"
                key={val}
                onClick={() => handlePreset(val)}
                style={{
                  padding: '8px 4px',
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '6px',
                  color: 'var(--text-main)',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--color-primary)'}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
              >
                +${val.toLocaleString()}
              </button>
            ))}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="btn-trade"
            style={{
              background: actionType === 'deposit' ? 'var(--color-success)' : 'var(--color-danger)',
              color: actionType === 'deposit' ? 'var(--text-inverse)' : 'var(--text-main)',
              marginTop: '10px'
            }}
          >
            {actionType === 'deposit' ? 'Tambah Saldo Latihan' : 'Tarik Saldo Latihan'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default DepositModal;
