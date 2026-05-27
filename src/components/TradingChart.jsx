import React, { useEffect, useRef, useState } from 'react';
import { useTrading } from '../context/TradingContext';
import { ZoomIn, ZoomOut, Maximize2, Layers } from 'lucide-react';

const TradingChart = () => {
  const { priceHistory, activeAsset, candleTimeframe, setCandleTimeframe, activeSymbol } = useTrading();
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  
  // Chart view state
  const [visibleCount, setVisibleCount] = useState(40); // Number of candles to show
  const [panOffset, setPanOffset] = useState(0); // Scroll offset from latest candle
  const [hoverIndex, setHoverIndex] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isDrawingCrosshair, setIsDrawingCrosshair] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, offset: 0 });

  // Handle Resize
  const [dimensions, setDimensions] = useState({ width: 600, height: 400 });

  useEffect(() => {
    if (!containerRef.current) return;
    
    if (typeof ResizeObserver === 'undefined') {
      const handleResize = () => {
        if (containerRef.current) {
          setDimensions({
            width: containerRef.current.clientWidth || 600,
            height: Math.max(360, containerRef.current.clientHeight) || 400
          });
        }
      };
      window.addEventListener('resize', handleResize);
      handleResize();
      return () => window.removeEventListener('resize', handleResize);
    }

    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        setDimensions({
          width: entry.contentRect.width || 600,
          height: Math.max(360, entry.contentRect.height) || 400
        });
      }
    });
    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // Main Canvas Render Effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !priceHistory || priceHistory.length === 0) return;

    const ctx = canvas.getContext('2d');
    const width = dimensions.width;
    const height = dimensions.height;

    // Set high-DPI scaling
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // Padding settings
    const paddingRight = 75; // for price axis
    const paddingBottom = 25; // for timeline axis
    const paddingTop = 20;
    const paddingLeft = 15;

    const chartWidth = width - paddingLeft - paddingRight;
    const chartHeight = height - paddingTop - paddingBottom;

    // Determine slice of data to show
    // Data is sorted from oldest to newest. We want the newest candles.
    const totalCandles = priceHistory.length;
    
    // Adjust panOffset limits
    const maxOffset = Math.max(0, totalCandles - visibleCount);
    const currentOffset = Math.max(0, Math.min(panOffset, maxOffset));
    
    // Slice of history to render
    const endIndex = totalCandles - currentOffset;
    const startIndex = Math.max(0, endIndex - visibleCount);
    const visibleData = priceHistory.slice(startIndex, endIndex);

    if (visibleData.length === 0) return;

    // Clear Canvas
    ctx.fillStyle = '#0a0f20';
    ctx.fillRect(0, 0, width, height);

    // Draw grid background
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 1;

    // Find min and max prices in visible range
    let maxPrice = -Infinity;
    let minPrice = Infinity;
    let maxVolume = -Infinity;

    visibleData.forEach(candle => {
      if (candle.high > maxPrice) maxPrice = candle.high;
      if (candle.low < minPrice) minPrice = candle.low;
      if (candle.volume > maxVolume) maxVolume = candle.volume;
    });

    // Add padding to price range
    const priceDiff = maxPrice - minPrice || 1;
    maxPrice += priceDiff * 0.08;
    minPrice -= priceDiff * 0.08;

    // Y scaling helper
    const getTargetY = (price) => {
      return paddingTop + chartHeight - ((price - minPrice) / (maxPrice - minPrice)) * chartHeight;
    };

    // X scaling helper
    const candleWidth = chartWidth / visibleData.length;
    const getTargetX = (index) => {
      return paddingLeft + index * candleWidth + candleWidth / 2;
    };

    // 1. Draw horizontal grid lines (prices)
    const gridLevels = 5;
    for (let i = 0; i <= gridLevels; i++) {
      const price = minPrice + (i / gridLevels) * (maxPrice - minPrice);
      const y = getTargetY(price);
      
      ctx.beginPath();
      ctx.moveTo(paddingLeft, y);
      ctx.lineTo(paddingLeft + chartWidth, y);
      ctx.stroke();

      // Draw price tags on the right axis
      ctx.fillStyle = 'rgba(138, 153, 173, 0.7)';
      ctx.font = '10px Outfit, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(price.toLocaleString('en-US', { minimumFractionDigits: activeAsset.precision, maximumFractionDigits: activeAsset.precision }), paddingLeft + chartWidth + 8, y + 4);
    }

    // 2. Draw vertical grid lines & dates
    const dateInterval = Math.max(1, Math.floor(visibleData.length / 5));
    visibleData.forEach((candle, idx) => {
      if (idx % dateInterval === 0) {
        const x = getTargetX(idx);
        ctx.beginPath();
        ctx.moveTo(x, paddingTop);
        ctx.lineTo(x, paddingTop + chartHeight);
        ctx.stroke();

        // Draw date/time text at bottom
        const dateStr = new Date(candle.time * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        ctx.fillStyle = 'rgba(138, 153, 173, 0.7)';
        ctx.font = '10px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(dateStr, x, paddingTop + chartHeight + 16);
      }
    });

    // 3. Draw Candlesticks & Volumes
    visibleData.forEach((candle, idx) => {
      const x = getTargetX(idx);
      const openY = getTargetY(candle.open);
      const closeY = getTargetY(candle.close);
      const highY = getTargetY(candle.high);
      const lowY = getTargetY(candle.low);
      
      const isBullish = candle.close >= candle.open;
      const themeColor = isBullish ? '#05cd99' : '#ff5b5b';

      // A. Draw Volume (subtle bars at bottom of chart)
      const volumeHeight = ((candle.volume / (maxVolume || 1)) * chartHeight) * 0.15;
      ctx.fillStyle = isBullish ? 'rgba(5, 205, 153, 0.12)' : 'rgba(255, 91, 91, 0.12)';
      ctx.fillRect(
        x - (candleWidth * 0.35),
        paddingTop + chartHeight - volumeHeight,
        candleWidth * 0.7,
        volumeHeight
      );

      // B. Draw Wick (High/Low line)
      ctx.strokeStyle = themeColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, highY);
      ctx.lineTo(x, lowY);
      ctx.stroke();

      // C. Draw Body
      ctx.fillStyle = themeColor;
      const bodyWidth = Math.max(2, candleWidth * 0.7);
      const bodyHeight = Math.max(1.5, Math.abs(closeY - openY));
      const bodyY = Math.min(openY, closeY);

      ctx.fillRect(
        x - (bodyWidth / 2),
        bodyY,
        bodyWidth,
        bodyHeight
      );
    });

    // 4. Draw Current Live Price line (extending horizontally)
    const latestCandle = priceHistory[totalCandles - 1];
    if (latestCandle) {
      const currentPriceY = getTargetY(activeAsset.price);
      const isBullish = activeAsset.price >= activeAsset.prevPrice;
      const priceColor = isBullish ? 'rgba(5, 205, 153, 0.8)' : 'rgba(255, 91, 91, 0.8)';

      ctx.strokeStyle = priceColor;
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(paddingLeft, currentPriceY);
      ctx.lineTo(paddingLeft + chartWidth, currentPriceY);
      ctx.stroke();
      ctx.setLineDash([]); // Reset dash

      // Price Badge on right axis
      ctx.fillStyle = priceColor;
      const badgeHeight = 18;
      const badgeWidth = 65;
      const badgeX = paddingLeft + chartWidth + 5;
      const badgeY = currentPriceY - (badgeHeight / 2);

      // Draw rounded rectangle for current price badge
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(badgeX, badgeY, badgeWidth, badgeHeight, 4);
      } else {
        ctx.rect(badgeX, badgeY, badgeWidth, badgeHeight);
      }
      ctx.fill();

      // Text inside badge
      ctx.fillStyle = '#060913';
      ctx.font = 'bold 10px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        activeAsset.price.toLocaleString('en-US', { minimumFractionDigits: activeAsset.precision, maximumFractionDigits: activeAsset.precision }),
        badgeX + (badgeWidth / 2),
        currentPriceY + 3
      );
    }

    // 5. Draw Crosshair and Tooltip
    if (isDrawingCrosshair && mousePos.x >= paddingLeft && mousePos.x <= paddingLeft + chartWidth && mousePos.y >= paddingTop && mousePos.y <= paddingTop + chartHeight) {
      // Find candle under cursor
      const relativeX = mousePos.x - paddingLeft;
      const hoveredIdx = Math.floor(relativeX / candleWidth);
      
      if (hoveredIdx >= 0 && hoveredIdx < visibleData.length) {
        const candle = visibleData[hoveredIdx];
        const cx = getTargetX(hoveredIdx);
        const cy = mousePos.y;

        // Draw crosshair lines
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.lineWidth = 0.8;
        ctx.setLineDash([3, 3]);

        // Vert
        ctx.beginPath();
        ctx.moveTo(cx, paddingTop);
        ctx.lineTo(cx, paddingTop + chartHeight);
        ctx.stroke();

        // Horiz
        ctx.beginPath();
        ctx.moveTo(paddingLeft, cy);
        ctx.lineTo(paddingLeft + chartWidth, cy);
        ctx.stroke();
        ctx.setLineDash([]); // Reset dash

        // Draw HUD details (Open, High, Low, Close) at the top left of the chart
        ctx.fillStyle = '#fff';
        ctx.font = '11px Outfit, sans-serif';
        ctx.textAlign = 'left';
        
        const changeVal = candle.close - candle.open;
        const changePercent = (changeVal / candle.open) * 100;
        const changeColor = changeVal >= 0 ? '#05cd99' : '#ff5b5b';

        let hudText = `O: ${candle.open.toFixed(activeAsset.precision)}  `;
        hudText += `H: ${candle.high.toFixed(activeAsset.precision)}  `;
        hudText += `L: ${candle.low.toFixed(activeAsset.precision)}  `;
        hudText += `C: ${candle.close.toFixed(activeAsset.precision)}  `;
        hudText += `Vol: ${candle.volume}  `;
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.fillText('DATA BAR: ', paddingLeft + 10, paddingTop + 15);
        
        ctx.fillStyle = '#fff';
        ctx.fillText(hudText, paddingLeft + 75, paddingTop + 15);

        ctx.fillStyle = changeColor;
        ctx.fillText(`${changeVal >= 0 ? '+' : ''}${changeVal.toFixed(activeAsset.precision)} (${changeVal >= 0 ? '+' : ''}${changePercent.toFixed(2)}%)`, paddingLeft + 360, paddingTop + 15);
      }
    }

  }, [dimensions, priceHistory, visibleCount, panOffset, activeAsset, mousePos, isDrawingCrosshair]);

  // Interactivity Handlers
  const handleMouseDown = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    setIsDragging(true);
    setDragStart({
      x: x,
      offset: panOffset
    });
  };

  const handleMouseMove = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setMousePos({ x, y });
    setIsDrawingCrosshair(true);

    if (isDragging) {
      const deltaX = x - dragStart.x;
      const paddingRight = 75;
      const paddingLeft = 15;
      const chartWidth = dimensions.width - paddingLeft - paddingRight;
      
      const candleWidth = chartWidth / visibleCount;
      const candlesMoved = Math.round(deltaX / candleWidth);
      
      const maxOffset = Math.max(0, priceHistory.length - visibleCount);
      const newOffset = Math.max(0, Math.min(dragStart.offset + candlesMoved, maxOffset));
      setPanOffset(newOffset);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
    setIsDrawingCrosshair(false);
  };

  // Zoom wheel
  const handleWheel = (e) => {
    e.preventDefault();
    if (e.deltaY < 0) {
      // Zoom In (show fewer candles, maximum detail)
      setVisibleCount(prev => Math.max(15, prev - 3));
    } else {
      // Zoom Out (show more candles, wider view)
      setVisibleCount(prev => Math.min(100, prev + 3));
    }
  };

  const zoomIn = () => setVisibleCount(prev => Math.max(15, prev - 5));
  const zoomOut = () => setVisibleCount(prev => Math.min(100, prev + 5));
  const resetZoom = () => {
    setVisibleCount(40);
    setPanOffset(0);
  };

  return (
    <div className="glass-panel chart-container" ref={containerRef} style={{ overflow: 'hidden' }}>
      {/* Chart Header controls */}
      <div className="chart-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div>
            <span style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff' }}>
              {activeAsset.name} ({activeAsset.symbol})
            </span>
          </div>
          
          {/* Timeframe Toggles */}
          <div style={{
            display: 'flex',
            backgroundColor: 'rgba(255, 255, 255, 0.04)',
            padding: '3px',
            borderRadius: '6px',
            border: '1px solid var(--border-color)'
          }}>
            {['1m', '5m', '15m', '1h'].map(tf => (
              <button
                key={tf}
                onClick={() => setCandleTimeframe(tf)}
                style={{
                  padding: '4px 10px',
                  border: 'none',
                  borderRadius: '4px',
                  background: candleTimeframe === tf ? 'var(--color-primary)' : 'transparent',
                  color: candleTimeframe === tf ? 'var(--text-inverse)' : 'var(--text-muted)',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s'
                }}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>

        {/* Zoom controls */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={zoomIn} title="Zoom In" style={{
            background: 'rgba(255, 255, 255, 0.04)',
            border: '1px solid var(--border-color)',
            borderRadius: '6px',
            padding: '6px',
            color: 'var(--text-main)',
            cursor: 'pointer',
            display: 'flex'
          }}>
            <ZoomIn size={14} />
          </button>
          <button onClick={zoomOut} title="Zoom Out" style={{
            background: 'rgba(255, 255, 255, 0.04)',
            border: '1px solid var(--border-color)',
            borderRadius: '6px',
            padding: '6px',
            color: 'var(--text-main)',
            cursor: 'pointer',
            display: 'flex'
          }}>
            <ZoomOut size={14} />
          </button>
          <button onClick={resetZoom} title="Reset view" style={{
            background: 'rgba(255, 255, 255, 0.04)',
            border: '1px solid var(--border-color)',
            borderRadius: '6px',
            padding: '4px 8px',
            color: 'var(--text-muted)',
            fontSize: '0.7rem',
            fontWeight: 600,
            cursor: 'pointer'
          }}>
            RESET
          </button>
        </div>
      </div>

      {/* Main interactive canvas body */}
      <div 
        className="chart-body"
        onWheel={handleWheel}
        style={{ cursor: isDragging ? 'grabbing' : 'crosshair', userSelect: 'none' }}
      >
        <canvas
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
          style={{ display: 'block', width: '100%', height: '100%' }}
        />
      </div>
    </div>
  );
};

export default TradingChart;
