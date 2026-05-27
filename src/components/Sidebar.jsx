import React from 'react';
import { useTrading } from '../context/TradingContext';
import { LineChart, Briefcase, BarChart2, HelpCircle, Shield, Settings, User, TrendingUp } from 'lucide-react';

const Sidebar = () => {
  const { activeTab, setActiveTab, currentUser, handleLogout } = useTrading();

  const navItems = [
    { name: 'Markets', label: 'Tren Pasar', icon: TrendingUp },
    { name: 'Trade', label: 'Terminal Trading', icon: LineChart },
    { name: 'Portfolio', label: 'Portofolio & Aset', icon: Briefcase },
    { name: 'Analytics', label: 'Analisis Trading', icon: BarChart2 }
  ];

  return (
    <>
      {/* Sidebar for Desktop */}
      <aside className="glass-panel sidebar-desktop" style={{
        position: 'fixed',
        top: '16px',
        left: '16px',
        bottom: '16px',
        width: '220px',
        borderRadius: 'var(--border-radius)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '24px 16px',
        zIndex: 100
      }}>
        {/* Top brand summary & navigation list */}
        <div>
          {/* Decorative subtitle */}
          <div style={{
            fontSize: '0.75rem',
            color: 'var(--text-muted)',
            fontWeight: 700,
            letterSpacing: '1px',
            textTransform: 'uppercase',
            marginBottom: '28px',
            paddingLeft: '8px'
          }}>
            Menu Utama
          </div>

          {/* Nav List */}
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.name;
              return (
                <button
                  key={item.name}
                  onClick={() => setActiveTab(item.name)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    width: '100%',
                    padding: '12px 16px',
                    border: 'none',
                    borderRadius: '8px',
                    background: isActive ? 'linear-gradient(135deg, rgba(0, 240, 255, 0.15), rgba(140, 82, 255, 0.1))' : 'transparent',
                    borderLeft: isActive ? '3px solid var(--color-primary)' : '3px solid transparent',
                    color: isActive ? 'var(--color-primary)' : 'var(--text-muted)',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.9rem',
                    fontWeight: isActive ? 600 : 500,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    textAlign: 'left'
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.color = '#fff';
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.color = 'var(--text-muted)';
                      e.currentTarget.style.background = 'transparent';
                    }
                  }}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom profile / security indicators */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{
            background: 'rgba(255,255,255,0.02)',
            padding: '12px',
            borderRadius: '8px',
            border: '1px solid var(--border-color)',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                background: 'rgba(0, 240, 255, 0.1)',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-primary)'
              }}>
                <User size={16} />
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  @{currentUser?.username || 'Trader'}
                </div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {currentUser?.email || 'ID: #9284-ZN'}
                </div>
              </div>
            </div>

            <button
              onClick={handleLogout}
              style={{
                width: '100%',
                padding: '8px',
                background: 'rgba(255, 91, 91, 0.1)',
                border: '1px solid rgba(255, 91, 91, 0.25)',
                borderRadius: '6px',
                color: 'var(--color-danger)',
                fontSize: '0.75rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s',
                fontFamily: 'var(--font-sans)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px'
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
              Keluar (Logout)
            </button>
          </div>

          <div style={{
            fontSize: '0.65rem',
            color: 'var(--text-muted)',
            textAlign: 'center',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px',
            paddingTop: '8px',
            borderTop: '1px solid var(--border-color)'
          }}>
            <Shield size={10} color="var(--color-success)" />
            <span>Koneksi Terenkripsi SSL</span>
          </div>
        </div>
      </aside>

      {/* Navigation bar for Mobile viewports */}
      <nav className="sidebar-mobile glass-panel" style={{
        position: 'fixed',
        bottom: '0',
        left: '0',
        right: '0',
        height: '60px',
        backgroundColor: 'rgba(10, 15, 32, 0.95)',
        borderTop: '1px solid var(--border-color)',
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'center',
        padding: '0 8px',
        zIndex: 500,
        borderRadius: '0'
      }}>
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.name;
          return (
            <button
              key={item.name}
              onClick={() => setActiveTab(item.name)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                background: 'transparent',
                border: 'none',
                color: isActive ? 'var(--color-primary)' : 'var(--text-muted)',
                fontFamily: 'var(--font-sans)',
                fontSize: '0.7rem',
                fontWeight: isActive ? 600 : 500,
                cursor: 'pointer',
                flex: 1
              }}
            >
              <Icon size={18} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      {/* Embedded CSS style overrides for Responsive sidebar layouts */}
      <style>{`
        .sidebar-mobile {
          display: none !important;
        }
        @media (max-width: 992px) {
          .sidebar-desktop {
            display: none !important;
          }
          .sidebar-mobile {
            display: flex !important;
          }
        }
      `}</style>
    </>
  );
};

export default Sidebar;
