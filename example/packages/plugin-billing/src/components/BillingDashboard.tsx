/**
 * @fileoverview 账单仪表盘组件
 * @module BillingDashboard
 */

import React, { useState } from 'react';
import { BasePluginProps } from '@spes/react-plugins';

interface Transaction {
  id: number;
  date: string;
  amount: number;
  status: 'completed' | 'pending' | 'refunded';
  description: string;
}

const BillingDashboard: React.FC<BasePluginProps> = () => {
  const [transactions] = useState<Transaction[]>([
    { id: 1, date: '2024-01-15', amount: 299.00, status: 'completed', description: '月度订阅' },
    { id: 2, date: '2024-01-14', amount: 99.00, status: 'completed', description: '增值服务' },
    { id: 3, date: '2024-01-13', amount: 199.00, status: 'pending', description: '升级套餐' },
    { id: 4, date: '2024-01-12', amount: 50.00, status: 'refunded', description: '退款处理' }
  ]);

  const totalRevenue = transactions
    .filter(t => t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return '#2ecc71';
      case 'pending': return '#f39c12';
      case 'refunded': return '#e74c3c';
      default: return '#95a5a6';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed': return '已完成';
      case 'pending': return '待处理';
      case 'refunded': return '已退款';
      default: return status;
    }
  };

  return (
    <div style={{
      backgroundColor: 'white',
      borderRadius: '8px',
      padding: '20px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    }}>
      <h3 style={{ margin: '0 0 16px 0', color: '#2c3e50' }}>账单概览</h3>
      
      {/* 收入统计 */}
      <div style={{
        backgroundColor: '#e8f5e9',
        borderRadius: '8px',
        padding: '16px',
        marginBottom: '16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div>
          <div style={{ fontSize: '12px', color: '#2e7d32' }}>总收入</div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: '#2e7d32' }}>
            ¥{totalRevenue.toFixed(2)}
          </div>
        </div>
        <div style={{
          width: '48px',
          height: '48px',
          borderRadius: '50%',
          backgroundColor: '#2e7d32',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '24px'
        }}>
          💰
        </div>
      </div>

      {/* 交易列表 */}
      <div>
        <h4 style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#7f8c8d' }}>
          最近交易
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {transactions.slice(0, 3).map((transaction) => (
            <div
              key={transaction.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px',
                backgroundColor: '#f8f9fa',
                borderRadius: '6px'
              }}
            >
              <div>
                <div style={{ fontSize: '14px', fontWeight: 500, color: '#2c3e50' }}>
                  {transaction.description}
                </div>
                <div style={{ fontSize: '12px', color: '#95a5a6' }}>
                  {transaction.date}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{
                  fontSize: '14px',
                  fontWeight: 600,
                  color: transaction.amount > 0 ? '#2c3e50' : '#e74c3c'
                }}>
                  ¥{transaction.amount.toFixed(2)}
                </div>
                <span style={{
                  fontSize: '11px',
                  padding: '2px 8px',
                  borderRadius: '10px',
                  backgroundColor: `${getStatusColor(transaction.status)}20`,
                  color: getStatusColor(transaction.status)
                }}>
                  {getStatusText(transaction.status)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BillingDashboard;
