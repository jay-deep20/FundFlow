export interface SIPResult {
  futureValue: number;
  totalInvestment: number;
  totalGains: number;
}

export function calculateSIP(
  monthlyAmount: number,
  years: number,
  annualReturn: number
): SIPResult {
  const monthlyReturn = annualReturn / 100 / 12;
  const totalMonths = years * 12;
  
  // SIP Future Value formula: PMT * [((1 + r)^n - 1) / r] * (1 + r)
  const futureValue = monthlyAmount * 
    (((Math.pow(1 + monthlyReturn, totalMonths) - 1) / monthlyReturn) * 
    (1 + monthlyReturn));
  
  const totalInvestment = monthlyAmount * totalMonths;
  const totalGains = futureValue - totalInvestment;
  
  return {
    futureValue: Math.round(futureValue),
    totalInvestment: Math.round(totalInvestment),
    totalGains: Math.round(totalGains)
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
}

export function formatPercentage(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}

export function calculateCAGR(
  initialValue: number,
  finalValue: number,
  years: number
): number {
  return (Math.pow(finalValue / initialValue, 1 / years) - 1) * 100;
}

export function calculateXIRR(cashFlows: Array<{ date: Date; amount: number }>): number {
  // Simplified XIRR calculation - in production, use a proper financial library
  if (cashFlows.length < 2) return 0;
  
  // Newton-Raphson method for XIRR
  let rate = 0.1; // Initial guess
  const tolerance = 1e-6;
  const maxIterations = 100;
  
  for (let i = 0; i < maxIterations; i++) {
    let npv = 0;
    let dnpv = 0;
    const baseDate = cashFlows[0].date;
    
    for (const cf of cashFlows) {
      const days = (cf.date.getTime() - baseDate.getTime()) / (1000 * 60 * 60 * 24);
      const years = days / 365.25;
      const factor = Math.pow(1 + rate, years);
      
      npv += cf.amount / factor;
      dnpv -= cf.amount * years / (factor * (1 + rate));
    }
    
    if (Math.abs(npv) < tolerance) break;
    
    rate = rate - npv / dnpv;
  }
  
  return rate * 100;
}

export function calculateVolatility(returns: number[]): number {
  if (returns.length < 2) return 0;
  
  const mean = returns.reduce((sum, ret) => sum + ret, 0) / returns.length;
  const variance = returns.reduce((sum, ret) => sum + Math.pow(ret - mean, 2), 0) / (returns.length - 1);
  
  return Math.sqrt(variance) * Math.sqrt(252); // Annualized volatility
}

export function calculateSharpeRatio(returns: number[], riskFreeRate = 6): number {
  if (returns.length === 0) return 0;
  
  const meanReturn = returns.reduce((sum, ret) => sum + ret, 0) / returns.length * 252; // Annualized
  const volatility = calculateVolatility(returns);
  
  return volatility > 0 ? (meanReturn - riskFreeRate) / volatility : 0;
}
