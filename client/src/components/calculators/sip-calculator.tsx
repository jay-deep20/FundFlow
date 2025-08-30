import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { calculateSIP, formatCurrency } from "@/lib/financial-calculations";

export default function SIPCalculator() {
  const [monthlyAmount, setMonthlyAmount] = useState(10000);
  const [years, setYears] = useState(10);
  const [annualReturn, setAnnualReturn] = useState(12);
  const [result, setResult] = useState(calculateSIP(10000, 10, 12));

  useEffect(() => {
    setResult(calculateSIP(monthlyAmount, years, annualReturn));
  }, [monthlyAmount, years, annualReturn]);

  return (
    <Card className="calculator-card">
      <CardHeader>
        <CardTitle className="flex items-center" data-testid="text-sip-calculator-title">
          <span className="bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center mr-3 text-sm">
            1
          </span>
          Monthly SIP Calculator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Monthly Investment (₹)</label>
          <Slider
            value={[monthlyAmount]}
            onValueChange={(value) => setMonthlyAmount(value[0])}
            max={100000}
            min={500}
            step={500}
            className="w-full"
            data-testid="slider-sip-amount"
          />
          <div className="mt-2 text-center font-semibold text-lg text-primary" data-testid="text-sip-amount">
            {formatCurrency(monthlyAmount)}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Investment Period (Years)</label>
          <Slider
            value={[years]}
            onValueChange={(value) => setYears(value[0])}
            max={30}
            min={1}
            step={1}
            className="w-full"
            data-testid="slider-sip-years"
          />
          <div className="mt-2 text-center font-semibold text-lg text-primary" data-testid="text-sip-years">
            {years} Years
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Expected Annual Return (%)</label>
          <Slider
            value={[annualReturn]}
            onValueChange={(value) => setAnnualReturn(value[0])}
            max={25}
            min={1}
            step={0.5}
            className="w-full"
            data-testid="slider-sip-return"
          />
          <div className="mt-2 text-center font-semibold text-lg text-primary" data-testid="text-sip-return">
            {annualReturn}%
          </div>
        </div>

        <div className="bg-secondary rounded-lg p-4 mt-6">
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <div className="text-sm text-muted-foreground">Total Investment</div>
              <div className="text-xl font-bold text-foreground" data-testid="text-total-investment">
                {formatCurrency(result.totalInvestment)}
              </div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Maturity Value</div>
              <div className="text-xl font-bold text-primary" data-testid="text-maturity-value">
                {formatCurrency(result.futureValue)}
              </div>
            </div>
          </div>
          <div className="mt-4 text-center">
            <div className="text-sm text-muted-foreground">Total Gains</div>
            <div className="text-2xl font-bold text-chart-2" data-testid="text-total-gains">
              {formatCurrency(result.totalGains)}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
