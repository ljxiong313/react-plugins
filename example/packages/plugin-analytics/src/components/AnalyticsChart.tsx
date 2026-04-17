/**
 * @fileoverview 分析图表组件
 * @module AnalyticsChart
 */

import React, { useEffect, useRef } from 'react';
import { BasePluginProps } from '@spes/react-plugins';

interface ChartData {
  label: string;
  value: number;
  color: string;
}

const AnalyticsChart: React.FC<BasePluginProps> = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();

  const data: ChartData[] = [
    { label: '访问', value: 65, color: '#3498db' },
    { label: '转化', value: 25, color: '#2ecc71' },
    { label: '跳出', value: 10, color: '#e74c3c' }
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 性能监控
    const startTime = performance.now();

    const drawChart = () => {
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const radius = Math.min(centerX, centerY) - 20;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      let currentAngle = -Math.PI / 2;
      const total = data.reduce((sum, item) => sum + item.value, 0);

      data.forEach((item) => {
        const sliceAngle = (item.value / total) * 2 * Math.PI;

        // 绘制扇形
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
        ctx.closePath();
        ctx.fillStyle = item.color;
        ctx.fill();

        // 绘制标签
        const labelAngle = currentAngle + sliceAngle / 2;
        const labelX = centerX + Math.cos(labelAngle) * (radius * 0.7);
        const labelY = centerY + Math.sin(labelAngle) * (radius * 0.7);

        ctx.fillStyle = 'white';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`${item.value}%`, labelX, labelY);

        currentAngle += sliceAngle;
      });

      // 绘制中心圆
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius * 0.3, 0, 2 * Math.PI);
      ctx.fillStyle = 'white';
      ctx.fill();

      // 中心文字
      ctx.fillStyle = '#2c3e50';
      ctx.font = 'bold 16px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('数据', centerX, centerY + 5);
    };

    drawChart();

    // 动画效果
    let frame = 0;
    const animate = () => {
      frame++;
      if (frame % 60 === 0) {
        drawChart();
      }
      animationRef.current = requestAnimationFrame(animate);
    };
    animate();

    // 记录渲染时间
    const endTime = performance.now();
    const renderTime = endTime - startTime;
    if (renderTime > 16) {
      console.warn(`[AnalyticsChart] 渲染时间 ${renderTime.toFixed(2)}ms 超过预算`);
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return (
    <div style={{
      backgroundColor: 'white',
      borderRadius: '8px',
      padding: '20px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    }}>
      <h3 style={{ margin: '0 0 16px 0', color: '#2c3e50' }}>数据分析</h3>
      <canvas
        ref={canvasRef}
        width={200}
        height={200}
        style={{ display: 'block', margin: '0 auto' }}
      />
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        gap: '16px',
        marginTop: '16px'
      }}>
        {data.map((item) => (
          <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{
              width: '12px',
              height: '12px',
              borderRadius: '2px',
              backgroundColor: item.color
            }} />
            <span style={{ fontSize: '12px', color: '#7f8c8d' }}>
              {item.label} ({item.value}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AnalyticsChart;
