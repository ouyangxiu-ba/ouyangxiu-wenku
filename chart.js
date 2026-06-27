(function (global, factory) {
  typeof exports === 'object' && typeof module !== 'undefined'
    ? (module.exports = factory())
    : typeof define === 'function' && define.amd
    ? define(factory)
    : (global.Chart = factory());
})(
  typeof globalThis !== 'undefined'
    ? globalThis
    : typeof self !== 'undefined'
    ? self
    : this,
  function () {
    'use strict';

    class Chart {
      constructor(ctx, config) {
        this.ctx = ctx;
        this.config = config;
        this.data = config.data;
        this.options = config.options || {};
        this.canvas = ctx.canvas;
        this.width = this.canvas.width;
        this.height = this.canvas.height;

        // 自动渲染
        this.render();
      }

      render() {
        const { data } = this.config;
        if (!data || !data.labels || !data.datasets || !data.datasets[0]) return;

        const labels = data.labels;
        const values = data.datasets[0].data;
        const backgroundColor = data.datasets[0].backgroundColor || [
          '#FF6384',
          '#36A2EB',
          '#FFCE56',
          '#4BC0C0',
          '#9966FF',
          '#FF9F40',
          '#8AC926',
        ];

        this.ctx.clearRect(0, 0, this.width, this.height);

        if (this.config.type === 'bar') {
          this.drawBar(labels, values, backgroundColor);
        } else if (this.config.type === 'pie') {
          this.drawPie(labels, values, backgroundColor);
        }
      }

      drawBar(labels, values, colors) {
        const maxVal = Math.max(...values);
        const barWidth = Math.min(40, this.width / (labels.length * 1.5));
        const gap = (this.width - barWidth * labels.length) / (labels.length + 1);

        for (let i = 0; i < labels.length; i++) {
          const val = values[i];
          const color = colors[i % colors.length];
          const barHeight = maxVal > 0 ? (val / maxVal) * (this.height * 0.7) : 0;
          const x = gap + i * (barWidth + gap);
          const y = this.height - barHeight;

          // 绘制柱子
          this.ctx.fillStyle = color;
          this.ctx.fillRect(x, y, barWidth, barHeight);

          // 绘制年份标签（x轴）
          this.ctx.font = '12px Arial';
          this.ctx.fillStyle = '#000'; // 黑色确保可见
          this.ctx.textAlign = 'center';
          this.ctx.fillText(labels[i], x + barWidth / 2, this.height - 5);
        }
      }

      drawPie(labels, values, colors) {
        const total = values.reduce((a, b) => a + b, 0);
        if (total === 0) return;

        let startAngle = -Math.PI / 2; // 从顶部开始

        for (let i = 0; i < labels.length; i++) {
          const value = values[i];
          const sweep = (value / total) * 2 * Math.PI;
          const endAngle = startAngle + sweep;
          const color = colors[i % colors.length];

          // 绘制扇形
          this.ctx.beginPath();
          this.ctx.moveTo(this.width / 2, this.height / 2);
          this.ctx.arc(
            this.width / 2,
            this.height / 2,
            Math.min(this.width, this.height) * 0.35,
            startAngle,
            endAngle
          );
          this.ctx.closePath();
          this.ctx.fillStyle = color;
          this.ctx.fill();

          // 计算标签位置（在扇形外侧）
          const midAngle = startAngle + sweep / 2;
          const radius = Math.min(this.width, this.height) * 0.45; // 更大半径，避免重叠
          const labelX = this.width / 2 + radius * Math.cos(midAngle);
          const labelY = this.height / 2 + radius * Math.sin(midAngle);

          // 绘制标签
          this.ctx.font = '12px Arial';
          this.ctx.fillStyle = '#000';
          this.ctx.textAlign = 'center';
          this.ctx.textBaseline = 'middle';
          this.ctx.fillText(labels[i], labelX, labelY);

          startAngle = endAngle;
        }
      }
    }

    // 全局暴露
    window.Chart = Chart;

    // 兼容旧式调用（可选）
    Chart.bar = function (canvas, config) {
      return new Chart(canvas.getContext('2d'), config);
    };

    Chart.pie = function (canvas, config) {
      return new Chart(canvas.getContext('2d'), config);
    };

    return Chart;
  }
);