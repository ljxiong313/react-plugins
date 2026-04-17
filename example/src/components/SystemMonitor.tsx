/**
 * @fileoverview 系统监控面板
 * @description 展示插件系统的运行状态和指标
 * @module components/SystemMonitor
 */

import React, { useState, useEffect } from 'react';
import { getSystemReport } from '../core/pluginSystem';

const SystemMonitor: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [report, setReport] = useState(getSystemReport());

  useEffect(() => {
    const interval = setInterval(() => {
      setReport(getSystemReport());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        padding: '16px',
        marginBottom: '24px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          cursor: 'pointer'
        }}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <h3 style={{ margin: 0, color: '#2c3e50', fontSize: '16px' }}>
          系统监控
        </h3>
        <span style={{ color: '#7f8c8d' }}>{isExpanded ? '▼' : '▶'}</span>
      </div>

      {isExpanded && (
        <div style={{ marginTop: '16px' }}>
          {/* 模块信息 */}
          <div style={{ marginBottom: '16px' }}>
            <h4 style={{ margin: '0 0 8px 0', color: '#34495e', fontSize: '14px' }}>
              模块状态
            </h4>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '8px'
              }}
            >
              {report.modules.all.map((mod: any) => (
                <div
                  key={mod.name}
                  style={{
                    padding: '8px 12px',
                    backgroundColor: '#ecf0f1',
                    borderRadius: '4px',
                    fontSize: '13px'
                  }}
                >
                  <strong>{mod.name}</strong>
                  <span style={{ color: '#7f8c8d', marginLeft: '8px' }}>
                    v{mod.version}
                  </span>
                  {mod.dependencies && (
                    <div style={{ color: '#95a5a6', fontSize: '11px', marginTop: '4px' }}>
                      依赖: {mod.dependencies.join(', ')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 加载顺序 */}
          <div style={{ marginBottom: '16px' }}>
            <h4 style={{ margin: '0 0 8px 0', color: '#34495e', fontSize: '14px' }}>
              模块加载顺序（拓扑排序）
            </h4>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              {report.modules.loadOrder.map((name: string, index: number) => (
                <React.Fragment key={name}>
                  <span
                    style={{
                      padding: '4px 8px',
                      backgroundColor: '#3498db',
                      color: 'white',
                      borderRadius: '4px',
                      fontSize: '12px'
                    }}
                  >
                    {name}
                  </span>
                  {index < report.modules.loadOrder.length - 1 && (
                    <span style={{ color: '#95a5a6' }}>→</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* 插件指标 */}
          <div style={{ marginBottom: '16px' }}>
            <h4 style={{ margin: '0 0 8px 0', color: '#34495e', fontSize: '14px' }}>
              插件指标
            </h4>
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#27ae60' }}>
                  {report.plugins.metrics.registerCount}
                </div>
                <div style={{ fontSize: '12px', color: '#7f8c8d' }}>已注册</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#e74c3c' }}>
                  {report.plugins.metrics.removeCount}
                </div>
                <div style={{ fontSize: '12px', color: '#7f8c8d' }}>已移除</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#3498db' }}>
                  {Math.floor(report.plugins.uptime / 1000)}s
                </div>
                <div style={{ fontSize: '12px', color: '#7f8c8d' }}>运行时间</div>
              </div>
            </div>
          </div>

          {/* 插件区域 */}
          <div>
            <h4 style={{ margin: '0 0 8px 0', color: '#34495e', fontSize: '14px' }}>
              活跃区域
            </h4>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {report.plugins.sections.map((section: string) => (
                <span
                  key={section}
                  style={{
                    padding: '4px 8px',
                    backgroundColor: '#2ecc71',
                    color: 'white',
                    borderRadius: '4px',
                    fontSize: '12px'
                  }}
                >
                  {section}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SystemMonitor;
