import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

const TradingContext = createContext();

const INITIAL_ASSETS = [
  // Crypto (10 assets)
  { symbol: 'BTC/USDT', name: 'Bitcoin', type: 'crypto', basePrice: 67500, precision: 2, volMultiplier: 10, volatility: 0.0015 },
  { symbol: 'ETH/USDT', name: 'Ethereum', type: 'crypto', basePrice: 3550, precision: 2, volMultiplier: 5, volatility: 0.0018 },
  { symbol: 'SOL/USDT', name: 'Solana', type: 'crypto', basePrice: 165.5, precision: 3, volMultiplier: 2, volatility: 0.0025 },
  { symbol: 'BNB/USDT', name: 'Binance Coin', type: 'crypto', basePrice: 585.2, precision: 2, volMultiplier: 3, volatility: 0.0016 },
  { symbol: 'XRP/USDT', name: 'Ripple', type: 'crypto', basePrice: 0.5250, precision: 4, volMultiplier: 8, volatility: 0.0022 },
  { symbol: 'ADA/USDT', name: 'Cardano', type: 'crypto', basePrice: 0.4520, precision: 4, volMultiplier: 6, volatility: 0.0028 },
  { symbol: 'AVAX/USDT', name: 'Avalanche', type: 'crypto', basePrice: 35.80, precision: 3, volMultiplier: 2.5, volatility: 0.0032 },
  { symbol: 'LINK/USDT', name: 'Chainlink', type: 'crypto', basePrice: 16.40, precision: 3, volMultiplier: 2.2, volatility: 0.0030 },
  { symbol: 'DOT/USDT', name: 'Polkadot', type: 'crypto', basePrice: 6.85, precision: 3, volMultiplier: 1.8, volatility: 0.0027 },
  { symbol: 'DOGE/USDT', name: 'Dogecoin', type: 'crypto', basePrice: 0.1425, precision: 5, volMultiplier: 12, volatility: 0.0035 },
  
  // Forex (10 assets)
  { symbol: 'EUR/USD', name: 'Euro / US Dollar', type: 'forex', basePrice: 1.0850, precision: 5, volMultiplier: 0.0001, volatility: 0.00008 },
  { symbol: 'GBP/USD', name: 'Pound / US Dollar', type: 'forex', basePrice: 1.2720, precision: 5, volMultiplier: 0.0001, volatility: 0.00009 },
  { symbol: 'USD/JPY', name: 'US Dollar / Yen', type: 'forex', basePrice: 156.42, precision: 3, volMultiplier: 0.01, volatility: 0.00007 },
  { symbol: 'AUD/USD', name: 'Aus Dollar / US Dollar', type: 'forex', basePrice: 0.6652, precision: 5, volMultiplier: 0.0001, volatility: 0.0001 },
  { symbol: 'USD/CAD', name: 'US Dollar / Canadian Dollar', type: 'forex', basePrice: 1.3650, precision: 5, volMultiplier: 0.0001, volatility: 0.00008 },
  { symbol: 'USD/CHF', name: 'US Dollar / Swiss Franc', type: 'forex', basePrice: 0.9120, precision: 5, volMultiplier: 0.0001, volatility: 0.00007 },
  { symbol: 'EUR/GBP', name: 'Euro / British Pound', type: 'forex', basePrice: 0.8530, precision: 5, volMultiplier: 0.0001, volatility: 0.00006 },
  { symbol: 'NZD/USD', name: 'New Zealand Dollar / US Dollar', type: 'forex', basePrice: 0.6120, precision: 5, volMultiplier: 0.0001, volatility: 0.00009 },
  { symbol: 'EUR/JPY', name: 'Euro / Yen', type: 'forex', basePrice: 169.80, precision: 3, volMultiplier: 0.01, volatility: 0.00009 },
  { symbol: 'GBP/JPY', name: 'Pound / Yen', type: 'forex', basePrice: 199.10, precision: 3, volMultiplier: 0.01, volatility: 0.0001 }
];

export const TradingProvider = ({ children }) => {
  // --- AUTHENTICATION STATES ---
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('zenora_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem('zenora_users');
    if (saved) {
      return JSON.parse(saved);
    }
    const defaultList = [
      { username: 'admin', email: 'admin@zenora.com', password: 'Admin123!' }
    ];
    localStorage.setItem('zenora_users', JSON.stringify(defaultList));
    return defaultList;
  });

  // --- TRADING STATES ---
  const [balance, setBalance] = useState(50000); // Start with $50,000 USD
  const [activeTab, setActiveTab] = useState('Markets');
  const [assets, setAssets] = useState(() => {
    return INITIAL_ASSETS.map(a => ({
      ...a,
      price: a.basePrice,
      prevPrice: a.basePrice,
      change24h: (Math.random() * 8 - 4), // -4% to +4%
      high24h: a.basePrice * 1.05,
      low24h: a.basePrice * 0.95,
      direction: 'neutral'
    }));
  });

  const [activeSymbol, setActiveSymbol] = useState('BTC/USDT');
  const [positions, setPositions] = useState([]);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [tradeHistory, setTradeHistory] = useState([]);
  const [orderBook, setOrderBook] = useState({ bids: [], asks: [] });
  const [candleTimeframe, setCandleTimeframe] = useState('1m'); // '1m', '5m', '15m', '1h'

  // Ref to store price history for all assets (keeps candles records)
  const priceHistoryRef = useRef({});

  // Sync / Load User Specific Trading Data on Auth Switch
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('zenora_current_user', JSON.stringify(currentUser));
      const username = currentUser.username;
      
      const savedBalance = localStorage.getItem(`zenora_balance_${username}`);
      setBalance(savedBalance ? parseFloat(savedBalance) : 50000);

      const savedPositions = localStorage.getItem(`zenora_positions_${username}`);
      setPositions(savedPositions ? JSON.parse(savedPositions) : []);

      const savedPending = localStorage.getItem(`zenora_pending_${username}`);
      setPendingOrders(savedPending ? JSON.parse(savedPending) : []);

      const savedHistory = localStorage.getItem(`zenora_history_${username}`);
      setTradeHistory(savedHistory ? JSON.parse(savedHistory) : []);
    } else {
      localStorage.removeItem('zenora_current_user');
      setBalance(50000);
      setPositions([]);
      setPendingOrders([]);
      setTradeHistory([]);
    }
  }, [currentUser]);

  // Sync Balance to LocalStorage when changed
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(`zenora_balance_${currentUser.username}`, balance.toString());
    }
  }, [balance, currentUser]);

  // Sync Positions to LocalStorage when changed
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(`zenora_positions_${currentUser.username}`, JSON.stringify(positions));
    }
  }, [positions, currentUser]);

  // Sync Pending Orders to LocalStorage when changed
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(`zenora_pending_${currentUser.username}`, JSON.stringify(pendingOrders));
    }
  }, [pendingOrders, currentUser]);

  // Sync Trade History to LocalStorage when changed
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(`zenora_history_${currentUser.username}`, JSON.stringify(tradeHistory));
    }
  }, [tradeHistory, currentUser]);

  // Initialize Price History for all 20 assets
  if (Object.keys(priceHistoryRef.current).length === 0) {
    const now = Math.floor(Date.now() / 1000);
    const intervals = { '1m': 60, '5m': 300, '15m': 900, '1h': 3600 };
    const secondsStep = intervals[candleTimeframe];

    INITIAL_ASSETS.forEach(asset => {
      let candles = [];
      let tempPrice = asset.basePrice;
      // Pre-generate 60 candles
      for (let i = 60; i >= 0; i--) {
        const time = now - i * secondsStep;
        const change = tempPrice * (Math.random() * 0.015 - 0.0075);
        const open = tempPrice;
        const close = tempPrice + change;
        const high = Math.max(open, close) + Math.random() * (tempPrice * 0.005);
        const low = Math.min(open, close) - Math.random() * (tempPrice * 0.005);
        
        candles.push({
          time,
          open: parseFloat(open.toFixed(asset.precision)),
          high: parseFloat(high.toFixed(asset.precision)),
          low: parseFloat(low.toFixed(asset.precision)),
          close: parseFloat(close.toFixed(asset.precision)),
          volume: Math.floor(Math.random() * 100 * asset.volMultiplier)
        });
        tempPrice = close;
      }
      priceHistoryRef.current[asset.symbol] = candles;
    });
  }

  // Auth helper: Login
  const handleLogin = (usernameOrEmail, password) => {
    const found = users.find(u => 
      (u.username.toLowerCase() === usernameOrEmail.toLowerCase() || 
       u.email.toLowerCase() === usernameOrEmail.toLowerCase()) && 
      u.password === password
    );

    if (found) {
      setCurrentUser(found);
      setActiveTab('Markets');
      return true;
    }
    return 'Username / Email atau Password salah!';
  };

  // Auth helper: Register
  const handleRegister = (username, email, password) => {
    const lowerUsername = username.toLowerCase();
    const lowerEmail = email.toLowerCase();

    // Check uniqueness
    const exists = users.some(u => 
      u.username.toLowerCase() === lowerUsername || 
      u.email.toLowerCase() === lowerEmail
    );

    if (exists) {
      return 'Username atau Email sudah terdaftar!';
    }

    const newUser = { username, email, password };
    const updatedUsers = [...users, newUser];

    setUsers(updatedUsers);
    localStorage.setItem('zenora_users', JSON.stringify(updatedUsers));
    
    // Automatically log in
    setCurrentUser(newUser);
    setActiveTab('Markets');
    return true;
  };

  // Auth helper: Logout
  const handleLogout = () => {
    setCurrentUser(null);
    setActiveTab('Markets');
  };

  // Get active asset details
  const activeAsset = assets.find(a => a.symbol === activeSymbol) || assets[0];

  // Helper to get price history of active asset
  const getActiveHistory = () => {
    return priceHistoryRef.current[activeSymbol] || [];
  };

  // Deposit/Withdraw simulator
  const handleFundAdjustment = (amount, type) => {
    if (type === 'deposit') {
      setBalance(prev => prev + amount);
      return true;
    } else if (type === 'withdraw') {
      if (balance >= amount) {
        setBalance(prev => prev - amount);
        return true;
      }
    }
    return false;
  };

  // Calculated equity & margin values
  const unrealizedPnLSum = positions.reduce((sum, pos) => sum + (pos.unrealizedPnL || 0), 0);
  const equity = balance + unrealizedPnLSum;
  const marginUsed = positions.reduce((sum, pos) => sum + pos.margin, 0) + pendingOrders.reduce((sum, o) => sum + o.margin, 0);
  const marginAvailable = Math.max(0, equity - marginUsed);

  // Execute trade: Place new position or add to pending limit orders
  const placeOrder = (type, amount, leverage, stopLoss, takeProfit, orderType = 'MARKET', limitPrice = null) => {
    const currentPrice = activeAsset.price;
    
    if (isNaN(amount) || amount <= 0) {
      alert('Masukkan nominal jumlah yang valid!');
      return false;
    }

    const marginNeeded = amount / leverage;
    if (marginNeeded > marginAvailable) {
      alert('Saldo margin tidak mencukupi untuk membuka posisi ini!');
      return false;
    }

    const orderId = 'ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase();

    if (orderType === 'MARKET') {
      const quantity = amount / currentPrice;
      const newPosition = {
        id: 'POS-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
        symbol: activeSymbol,
        type, // 'BUY' (Long) or 'SELL' (Short)
        entryPrice: currentPrice,
        currentPrice: currentPrice,
        amount,
        margin: marginNeeded,
        leverage,
        quantity,
        stopLoss: stopLoss ? parseFloat(stopLoss) : null,
        takeProfit: takeProfit ? parseFloat(takeProfit) : null,
        unrealizedPnL: 0,
        openTime: new Date().toLocaleTimeString()
      };
      setPositions(prev => [newPosition, ...prev]);
      setBalance(prev => prev - marginNeeded);
    } else {
      // LIMIT ORDER (PENDING)
      const targetPrice = parseFloat(limitPrice);
      if (isNaN(targetPrice) || targetPrice <= 0) {
        alert('Harga Limit tidak valid!');
        return false;
      }

      const newPending = {
        id: orderId,
        symbol: activeSymbol,
        type,
        limitPrice: targetPrice,
        amount,
        margin: marginNeeded,
        leverage,
        stopLoss: stopLoss ? parseFloat(stopLoss) : null,
        takeProfit: takeProfit ? parseFloat(takeProfit) : null,
        time: new Date().toLocaleTimeString()
      };

      setPendingOrders(prev => [newPending, ...prev]);
      setBalance(prev => prev - marginNeeded); // Hold margin in balance
      alert(`Limit Order terpasang untuk ${activeSymbol} pada harga ${targetPrice}!`);
    }
    return true;
  };

  // Close existing position
  const closePosition = (id, closePrice = null) => {
    const position = positions.find(pos => pos.id === id);
    if (!position) return;

    const finalPrice = closePrice || assets.find(a => a.symbol === position.symbol)?.price || position.currentPrice;
    
    // MATHEMATICALLY FIXED P&L math (removes double leverage multiplication bug)
    let pnl = 0;
    const priceDiff = finalPrice - position.entryPrice;
    if (position.type === 'BUY') {
      pnl = priceDiff * position.quantity;
    } else {
      pnl = -priceDiff * position.quantity;
    }

    // Return margin + P&L back to balance
    setBalance(prev => prev + position.margin + pnl);

    // Remove position
    setPositions(prev => prev.filter(pos => pos.id !== id));

    // Save to trade history
    setTradeHistory(prev => [
      {
        id: position.id,
        symbol: position.symbol,
        type: position.type,
        entryPrice: position.entryPrice,
        closePrice: finalPrice,
        leverage: position.leverage,
        margin: position.margin,
        pnl: pnl,
        closeTime: new Date().toLocaleTimeString()
      },
      ...prev
    ]);
  };

  // Cancel pending Limit Order
  const cancelPendingOrder = (id) => {
    const order = pendingOrders.find(o => o.id === id);
    if (!order) return;

    setBalance(prev => prev + order.margin); // return held margin
    setPendingOrders(prev => prev.filter(o => o.id !== id));
  };

  // Core Price Ticker Loop & Real-Time Position Updating & Limit Orders triggers
  useEffect(() => {
    const interval = setInterval(() => {
      // 1. Update Asset Prices
      let nextAssets = [];
      setAssets(prevAssets => {
        nextAssets = prevAssets.map(asset => {
          const volatility = asset.volatility;
          const drift = 0.00002;
          const randomChange = (Math.random() * 2 - 1) * volatility + drift;
          const nextPrice = asset.price * (1 + randomChange);
          
          let dir = 'neutral';
          if (nextPrice > asset.price) dir = 'up';
          else if (nextPrice < asset.price) dir = 'down';

          const high = Math.max(asset.high24h, nextPrice);
          const low = Math.min(asset.low24h, nextPrice);
          const percentChange = ((nextPrice - asset.basePrice) / asset.basePrice) * 100;

          return {
            ...asset,
            prevPrice: asset.price,
            price: parseFloat(nextPrice.toFixed(asset.precision)),
            high24h: parseFloat(high.toFixed(asset.precision)),
            low24h: parseFloat(low.toFixed(asset.precision)),
            change24h: percentChange,
            direction: dir
          };
        });

        // 2. Append prices to the active candlestick chart history
        nextAssets.forEach(updatedAsset => {
          const candles = priceHistoryRef.current[updatedAsset.symbol];
          if (candles && candles.length > 0) {
            const lastCandle = candles[candles.length - 1];
            const currentPrice = updatedAsset.price;

            lastCandle.close = currentPrice;
            if (currentPrice > lastCandle.high) lastCandle.high = currentPrice;
            if (currentPrice < lastCandle.low) lastCandle.low = currentPrice;
            lastCandle.volume += Math.floor(Math.random() * 5);
          }
        });

        return nextAssets;
      });

      // 3. Update Order Book Depth
      setOrderBook(prev => {
        const currentPrice = activeAsset.price;
        const precision = activeAsset.precision;
        const spread = currentPrice * 0.0003;
        const bids = [];
        const asks = [];

        for (let i = 1; i <= 6; i++) {
          const bidPrice = currentPrice - spread - (i * spread * 0.5);
          const askPrice = currentPrice + spread + (i * spread * 0.5);
          bids.push({
            price: parseFloat(bidPrice.toFixed(precision)),
            amount: parseFloat((Math.random() * 1.5 * (10 / i)).toFixed(precision > 3 ? 2 : 4)),
            total: 0
          });
          asks.push({
            price: parseFloat(askPrice.toFixed(precision)),
            amount: parseFloat((Math.random() * 1.5 * (10 / i)).toFixed(precision > 3 ? 2 : 4)),
            total: 0
          });
        }

        bids.sort((a, b) => b.price - a.price);
        asks.sort((a, b) => a.price - b.price);

        let bidTotal = 0;
        const bidsWithTotal = bids.map(b => {
          bidTotal += b.price * b.amount;
          return { ...b, total: parseFloat(bidTotal.toFixed(2)) };
        });

        let askTotal = 0;
        const asksWithTotal = asks.map(a => {
          askTotal += a.price * a.amount;
          return { ...a, total: parseFloat(askTotal.toFixed(2)) };
        });

        return { bids: bidsWithTotal, asks: asksWithTotal.reverse() };
      });

      // 4. Check & Execute Pending Limit Orders dynamically against newly ticking prices
      if (nextAssets.length > 0) {
        setPendingOrders(prevPending => {
          if (prevPending.length === 0) return prevPending;

          const remaining = [];
          const toExecute = [];

          prevPending.forEach(order => {
            const matchingAsset = nextAssets.find(a => a.symbol === order.symbol);
            if (!matchingAsset) {
              remaining.push(order);
              return;
            }

            const currentPrice = matchingAsset.price;
            let triggered = false;

            if (order.type === 'BUY' && currentPrice <= order.limitPrice) {
              triggered = true;
            } else if (order.type === 'SELL' && currentPrice >= order.limitPrice) {
              triggered = true;
            }

            if (triggered) {
              toExecute.push({ ...order, executionPrice: currentPrice });
            } else {
              remaining.push(order);
            }
          });

          // Execute triggered orders by pushing to positions state
          if (toExecute.length > 0) {
            setTimeout(() => {
              toExecute.forEach(order => {
                alert(`Limit Order untuk ${order.symbol} (${order.type}) sukses tereksekusi pada harga ${order.executionPrice}!`);
                
                setPositions(prevPos => {
                  const quantity = order.amount / order.executionPrice;
                  const newPos = {
                    id: 'POS-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
                    symbol: order.symbol,
                    type: order.type,
                    entryPrice: order.executionPrice,
                    currentPrice: order.executionPrice,
                    amount: order.amount,
                    margin: order.margin,
                    leverage: order.leverage,
                    quantity,
                    stopLoss: order.stopLoss,
                    takeProfit: order.takeProfit,
                    unrealizedPnL: 0,
                    openTime: new Date().toLocaleTimeString()
                  };
                  return [newPos, ...prevPos];
                });
              });
            }, 0);
          }

          return remaining;
        });
      }

    }, 800);

    return () => clearInterval(interval);
  }, [activeSymbol, activeAsset]);

  // Sync Positions P&L with Ticking Prices
  useEffect(() => {
    setPositions(prevPositions => {
      if (prevPositions.length === 0) return prevPositions;

      let positionsChanged = false;
      const updatedPositions = prevPositions.map(pos => {
        const matchingAsset = assets.find(a => a.symbol === pos.symbol);
        if (!matchingAsset) return pos;

        const currentPrice = matchingAsset.price;
        let unrealizedPnL = 0;
        const priceDiff = currentPrice - pos.entryPrice;

        // FIXED P&L math (removes double leverage multiplication bug)
        if (pos.type === 'BUY') {
          unrealizedPnL = priceDiff * pos.quantity;
        } else {
          unrealizedPnL = -priceDiff * pos.quantity;
        }

        if (pos.currentPrice !== currentPrice || pos.unrealizedPnL !== unrealizedPnL) {
          positionsChanged = true;
          return {
            ...pos,
            currentPrice,
            unrealizedPnL: parseFloat(unrealizedPnL.toFixed(2))
          };
        }
        return pos;
      });

      // Stop Loss / Take Profit / Liquidation checks
      updatedPositions.forEach(pos => {
        const currentPrice = pos.currentPrice;
        let triggerClose = false;
        let triggerReason = '';

        // Take Profit Check
        if (pos.takeProfit !== null) {
          if (pos.type === 'BUY' && currentPrice >= pos.takeProfit) {
            triggerClose = true;
            triggerReason = 'Take Profit';
          } else if (pos.type === 'SELL' && currentPrice <= pos.takeProfit) {
            triggerClose = true;
            triggerReason = 'Take Profit';
          }
        }

        // Stop Loss Check
        if (pos.stopLoss !== null) {
          if (pos.type === 'BUY' && currentPrice <= pos.stopLoss) {
            triggerClose = true;
            triggerReason = 'Stop Loss';
          } else if (pos.type === 'SELL' && currentPrice >= pos.stopLoss) {
            triggerClose = true;
            triggerReason = 'Stop Loss';
          }
        }

        // Liquidation check: if position value drops below -90% of the initial margin
        if (pos.unrealizedPnL <= -pos.margin * 0.9) {
          triggerClose = true;
          triggerReason = 'Liquidation (Margin Call)';
        }

        if (triggerClose) {
          setTimeout(() => {
            alert(`Posisi ${pos.symbol} (${pos.type}) ditutup otomatis via ${triggerReason} pada harga ${currentPrice}!`);
            closePosition(pos.id, currentPrice);
          }, 0);
        }
      });

      return positionsChanged ? updatedPositions : prevPositions;
    });
  }, [assets]);

  // Periodic candle generator (every 10 seconds: creates a new candlestick bar for active chart timeline)
  useEffect(() => {
    const interval = setInterval(() => {
      setAssets(prevAssets => {
        prevAssets.forEach(asset => {
          const candles = priceHistoryRef.current[asset.symbol];
          if (candles && candles.length > 0) {
            const lastCandle = candles[candles.length - 1];
            
            const newTime = lastCandle.time + 10;
            const currentPrice = asset.price;
            
            candles.push({
              time: newTime,
              open: currentPrice,
              high: currentPrice,
              low: currentPrice,
              close: currentPrice,
              volume: Math.floor(Math.random() * 20 * asset.volMultiplier)
            });

            if (candles.length > 120) {
              candles.shift();
            }
          }
        });
        return [...prevAssets];
      });
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  return (
    <TradingContext.Provider
      value={{
        balance,
        equity,
        marginUsed,
        marginAvailable,
        assets,
        activeSymbol,
        setActiveSymbol,
        activeAsset,
        positions,
        pendingOrders,
        tradeHistory,
        orderBook,
        placeOrder,
        closePosition,
        cancelPendingOrder,
        handleFundAdjustment,
        activeTab,
        setActiveTab,
        candleTimeframe,
        setCandleTimeframe,
        priceHistory: getActiveHistory(),
        allPriceHistory: priceHistoryRef.current,
        // Auth exports
        currentUser,
        handleLogin,
        handleRegister,
        handleLogout
      }}
    >
      {children}
    </TradingContext.Provider>
  );
};

export const useTrading = () => useContext(TradingContext);
