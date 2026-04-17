/**
 * @fileoverview 分析图表组件
 * @description 展示数据可视化和事件通信
 * @module modules/analytics/components/AnalyticsChart
 */

import React, { useState, useEffect } from 'react';
import { BasePluginProps } from '@spes/react-plugins';

interface AnalyticsChartProps extends BasePluginProps {}

const AnalyticsChart: React.FC<AnalyticsChartProps> = ({
  pluginId,
  pluginName
}) => {
  const [data, setData] = useState([
    { label: '周一', value: 65, color: '#3498db' },
    { label: '周二', value: 45, color: '#2ecc71' },
    { label: '周三', value: 80, color: '#e74c3c' },
    { label: '周四', value: 55, color: '#f39c12' },
    { label: '周五', value: 70, color: '#9b59b6' },
    { label: '周六', value: 90, color: '#1abc9c' },
    { label: '周日', value: 75, color: '#34495e' }
  ]);

  const [selectedMetric, setSelectedMetric] = useState<'visits' | 'revenue' | 'conversion'>('visits');
  const maxValue = Math.max(...data.map(d => d.value));

  const metrics = {
    visits: { label: '访问量', unit: '次' },
    revenue: { label: '收入', unit: '元' },
    conversion: { label: '转化率', unit: '%' }
  };

  // 模拟数据刷新
  useEffect(() => {
    const interval = setInterval(() => {
      setData(prev => prev.map(d => ({
        ...d,
        value: Math.floor(Math.random() * 60) + 40
      })));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      id={pluginId}
      data-plugin={pluginName}
      style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        padding: '20px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ margin: 0, color: '#2c3e50' }}>数据分析</h3>
        <div style={{ display: 'flex', gap: '8px' }}>
          {(Object.keys(metrics) as Array<keyof typeof metrics>).map((key) => (
            <button
              key={key}
              onClick={() => setSelectedMetric(key)}
              style={{
                padding: '6px 12px',
                border: 'none',
                borderRadius: '4px',
                backgroundColor: selectedMetric === key ? '#3498db' : '#ecf0f1',
                color: selectedMetric === key ? 'white' : '#7f8c8d',
                cursor: 'pointer',
                fontSize: '12px'
              }}
            >
              {metrics[key].label}
            </button>
          ))}
        </div>
      </div>

      {/* 柱状图 */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: '150px', padding: '10px 0' }}>
        {data.map((item, index) => (
          <div key={index} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
            <div
              style={{
                width: '30px',
                height: `${(item.value / maxValue) * 120}px`,
                backgroundColor: item.color,
                borderRadius: '4px 4px 0 0',
                transition: 'height 0.3s ease',
                position: 'relative'
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  top: '-20px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  fontSize: '11px',
                  color: '#2c3e50',
                  fontWeight: 'bold'
                }}
              >
                {item.value}
              </span>
            </div>
            <span style={{ marginTop: '8px', fontSize: '12px', color: '#7f8c8d' }}>{item.label}</span>
          </div>
        ))}
      </div>

      {/* 统计摘要 */}
      <div style={{ display: 'flex', gap: '16px', marginTop: '20px', paddingTop: '16px', borderTop: '1px solid #ecf0f1' }}>
        <div style={{ flex: 1, textAlign: 'center' }}>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#3498db' }}>
            {data.reduce((sum, d) => sum + d.value, 0)}
          </div>
          <div style={{ fontSize: '12px', color: '#7f8c8d' }}>总{metrics[selectedMetric].label}</div>
        </div>
        <div style={{ flex: 1, textAlign: 'center' }}>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#27ae60' }}>
            {Math.round(data.reduce((sum, d) => sum + d.value, 0) / data.length)}
          </div>
          <div style={{ fontSize: '12px', color: '#7f8c8d' }}>平均{metrics[selectedMetric].label}</div>
        </div>
        <div style={{ flex: 1, textAlign: 'center' }}>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#e74c3c' }}>
            {Math.max(...data.map(d => d.value))}
          </div>
          <div style={{ fontSize: '12px', color: '#7f8c8d' }}>峰值{metrics[selectedMetric].label}</div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsChart;
