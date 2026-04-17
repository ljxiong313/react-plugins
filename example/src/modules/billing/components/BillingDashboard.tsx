/**
 * @fileoverview 账单仪表盘组件
 * @description 展示账单数据和依赖关系（依赖 user-profile）
 * @module modules/billing/components/BillingDashboard
 */

import React, { useState } from 'react';
import { BasePluginProps } from '@spes/react-plugins';

interface BillingDashboardProps extends BasePluginProps {}

const BillingDashboard: React.FC<BillingDashboardProps> = ({
  pluginId,
  pluginName
}) => {
  const [transactions] = useState([
    { id: 1, date: '2024-01-15', amount: 299.00, status: 'completed', desc: '月度订阅' },
    { id: 2, date: '2024-01-14', amount: -50.00, status: 'refunded', desc: '退款' },
    { id: 3, date: '2024-01-13', amount: 150.00, status: 'pending', desc: '增值服务' },
    { id: 4, date: '2024-01-12', amount: 99.00, status: 'completed', desc: '存储扩容' }
  ]);

  const totalRevenue = transactions.reduce((sum, t) => sum + t.amount, 0);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return '#27ae60';
      case 'pending': return '#f39c12';
      case 'refunded': return '#e74c3c';
      default: return '#95a5a6';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed': return '已完成';
      case 'pending': return '处理中';
      case 'refunded': return '已退款';
      default: return status;
    }
  };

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
        <h3 style={{ margin: 0, color: '#2c3e50' }}>账单管理</h3>
        <span style={{ 
          padding: '6px 12px', 
          backgroundColor: totalRevenue >= 0 ? '#d5f4e6' : '#fadbd8',
          color: totalRevenue >= 0 ? '#27ae60' : '#e74c3c',
          borderRadius: '4px',
          fontWeight: 'bold'
        }}>
          总收入: ¥{totalRevenue.toFixed(2)}
        </span>
      </div>

      <div style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', gap: '16px', marginBottom: '12px' }}>
          <div style={{ flex: 1, padding: '12px', backgroundColor: '#ecf0f1', borderRadius: '6px', textAlign: 'center' }}>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#3498db' }}>{transactions.length}</div>
            <div style={{ fontSize: '12px', color: '#7f8c8d' }}>交易笔数</div>
          </div>
          <div style={{ flex: 1, padding: '12px', backgroundColor: '#ecf0f1', borderRadius: '6px', textAlign: 'center' }}>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#27ae60' }}>
              {transactions.filter(t => t.status === 'completed').length}
            </div>
            <div style={{ fontSize: '12px', color: '#7f8c8d' }}>已完成</div>
          </div>
          <div style={{ flex: 1, padding: '12px', backgroundColor: '#ecf0f1', borderRadius: '6px', textAlign: 'center' }}>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#f39c12' }}>
              {transactions.filter(t => t.status === 'pending').length}
            </div>
            <div style={{ fontSize: '12px', color: '#7f8c8d' }}>处理中</div>
          </div>
        </div>
      </div>

      <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
        <table style={{ width: '100%', fontSize: '13px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #ecf0f1' }}>
              <th style={{ textAlign: 'left', padding: '8px', color: '#7f8c8d' }}>日期</th>
              <th style={{ textAlign: 'left', padding: '8px', color: '#7f8c8d' }}>描述</th>
              <th style={{ textAlign: 'right', padding: '8px', color: '#7f8c8d' }}>金额</th>
              <th style={{ textAlign: 'center', padding: '8px', color: '#7f8c8d' }}>状态</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((t) => (
              <tr key={t.id} style={{ borderBottom: '1px solid #f8f9fa' }}>
                <td style={{ padding: '8px' }}>{t.date}</td>
                <td style={{ padding: '8px' }}>{t.desc}</td>
                <td style={{ padding: '8px', textAlign: 'right', fontWeight: 500, color: t.amount >= 0 ? '#27ae60' : '#e74c3c' }}>
                  {t.amount >= 0 ? '+' : ''}¥{Math.abs(t.amount).toFixed(2)}
                </td>
                <td style={{ padding: '8px', textAlign: 'center' }}>
                  <span style={{
                    padding: '2px 8px',
                    borderRadius: '4px',
                    fontSize: '11px',
                    backgroundColor: `${getStatusColor(t.status)}20`,
                    color: getStatusColor(t.status)
                  }}>
                    {getStatusText(t.status)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BillingDashboard;
