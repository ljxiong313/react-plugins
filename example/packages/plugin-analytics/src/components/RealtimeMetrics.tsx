/**
 * @fileoverview 实时指标组件
 * @module RealtimeMetrics
 */

import React, { useState, useEffect } from 'react';
import { BasePluginProps } from '@spes/react-plugins';

const RealtimeMetrics: React.FC<BasePluginProps> = () => {
  const [metrics, setMetrics] = useState({
    activeUsers: 0,
    requestsPerSecond: 0,
    avgResponseTime: 0
  });

  useEffect(() => {
    // 模拟实时数据更新
    const interval = setInterval(() => {
      setMetrics({
        activeUsers: Math.floor(Math.random() * 500) + 100,
        requestsPerSecond: Math.floor(Math.random() * 100) + 20,
        avgResponseTime: Math.floor(Math.random() * 50) + 10
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const metricItems = [
    { label: '在线用户', value: metrics.activeUsers, color: '#2ecc71', suffix: '' },
    { label: '请求/秒', value: metrics.requestsPerSecond, color: '#3498db', suffix: '' },
    { label: '响应时间', value: metrics.avgResponseTime, color: '#f39c12', suffix: 'ms' }
  ];

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '24px',
      padding: '8px 16px',
      backgroundColor: 'rgba(255,255,255,0.1)',
      borderRadius: '6px'
    }}>
      {metricItems.map((item) => (
        <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: item.color,
            animation: 'pulse 2s infinite'
          }} />
          <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)' }}>
            {item.label}:
          </span>
          <span style={{
            fontSize: '14px',
            fontWeight: 600,
            color: 'white',
            fontFamily: 'monospace'
          }}>
            {item.value}{item.suffix}
          </span>
        </div>
      ))}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
};

export default RealtimeMetrics;
