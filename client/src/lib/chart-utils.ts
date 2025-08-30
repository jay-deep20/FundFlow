import { ChartData, ChartOptions } from 'chart.js';

export function createLineChartData(
  labels: string[],
  datasets: Array<{
    label: string;
    data: number[];
    color: string;
    fill?: boolean;
  }>
): ChartData<'line'> {
  return {
    labels,
    datasets: datasets.map(dataset => ({
      label: dataset.label,
      data: dataset.data,
      borderColor: dataset.color,
      backgroundColor: dataset.fill ? `${dataset.color}20` : 'transparent',
      fill: dataset.fill || false,
      tension: 0.4,
      pointRadius: 3,
      pointHoverRadius: 5,
    }))
  };
}

export function createBarChartData(
  labels: string[],
  datasets: Array<{
    label: string;
    data: number[];
    color: string;
  }>
): ChartData<'bar'> {
  return {
    labels,
    datasets: datasets.map(dataset => ({
      label: dataset.label,
      data: dataset.data,
      backgroundColor: dataset.color,
      borderColor: dataset.color,
      borderWidth: 1,
    }))
  };
}

export function getDefaultChartOptions(responsive = true): ChartOptions<'line' | 'bar'> {
  return {
    responsive,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'bottom' as const,
        labels: {
          padding: 20,
          usePointStyle: true,
        }
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: 'hsl(var(--popover))',
        titleColor: 'hsl(var(--popover-foreground))',
        bodyColor: 'hsl(var(--popover-foreground))',
        borderColor: 'hsl(var(--border))',
        borderWidth: 1,
      }
    },
    scales: {
      x: {
        grid: {
          color: 'hsl(var(--border))',
          lineWidth: 1,
        },
        ticks: {
          color: 'hsl(var(--muted-foreground))',
        }
      },
      y: {
        grid: {
          color: 'hsl(var(--border))',
          lineWidth: 1,
        },
        ticks: {
          color: 'hsl(var(--muted-foreground))',
        }
      }
    },
    interaction: {
      mode: 'nearest',
      axis: 'x',
      intersect: false,
    }
  };
}

export function formatChartTooltip(value: number, prefix = '', suffix = ''): string {
  if (suffix === '%') {
    return `${prefix}${value.toFixed(1)}${suffix}`;
  }
  if (prefix === '₹') {
    return `${prefix}${new Intl.NumberFormat('en-IN').format(value)}`;
  }
  return `${prefix}${value}${suffix}`;
}
