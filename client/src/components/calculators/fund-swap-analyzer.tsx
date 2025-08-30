import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation } from "@tanstack/react-query";
import { formatCurrency } from "@/lib/financial-calculations";
import { apiRequest } from "@/lib/queryClient";

export default function FundSwapAnalyzer() {
  const [currentFund, setCurrentFund] = useState("");
  const [targetFund, setTargetFund] = useState("");
  const [investmentValue, setInvestmentValue] = useState(500000);
  const [holdingPeriod, setHoldingPeriod] = useState(2);

  const { data: funds = [] } = useQuery({
    queryKey: ["/api/mutual-funds"],
  });

  const swapAnalysisMutation = useMutation({
    mutationFn: async (params: {
      currentFundId: string;
      targetFundId: string;
      investmentValue: number;
      holdingPeriod: number;
    }) => {
      const response = await apiRequest("POST", "/api/calculate/fund-swap", params);
      return response.json();
    }
  });

  useEffect(() => {
    if (funds && funds.length >= 2) {
      if (!currentFund) setCurrentFund(funds[0].id);
      if (!targetFund) setTargetFund(funds[1].id);
    }
  }, [funds, currentFund, targetFund]);

  const handleAnalyze = () => {
    if (currentFund && targetFund && currentFund !== targetFund) {
      swapAnalysisMutation.mutate({
        currentFundId: currentFund,
        targetFundId: targetFund,
        investmentValue,
        holdingPeriod
      });
    }
  };

  useEffect(() => {
    if (currentFund && targetFund && currentFund !== targetFund) {
      handleAnalyze();
    }
  }, [currentFund, targetFund, investmentValue, holdingPeriod]);

  const result = swapAnalysisMutation.data;

  return (
    <Card className="calculator-card">
      <CardHeader>
        <CardTitle className="flex items-center" data-testid="text-fund-swap-title">
          <span className="bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center mr-3 text-sm">
            4
          </span>
          Fund Swap Analyzer
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Current Fund</label>
            <Select value={currentFund} onValueChange={setCurrentFund} data-testid="select-current-fund">
              <SelectTrigger>
                <SelectValue placeholder="Select current fund" />
              </SelectTrigger>
              <SelectContent>
                {(funds as any[]).map((fund: any) => (
                  <SelectItem key={fund.id} value={fund.id}>
                    {fund.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Target Fund</label>
            <Select value={targetFund} onValueChange={setTargetFund} data-testid="select-target-fund">
              <SelectTrigger>
                <SelectValue placeholder="Select target fund" />
              </SelectTrigger>
              <SelectContent>
                {(funds as any[]).filter((fund: any) => fund.id !== currentFund).map((fund: any) => (
                  <SelectItem key={fund.id} value={fund.id}>
                    {fund.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Current Investment Value (₹)</label>
          <Input
            type="number"
            value={investmentValue}
            onChange={(e) => setInvestmentValue(parseInt(e.target.value) || 0)}
            min="1000"
            step="1000"
            data-testid="input-investment-value"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Holding Period (Years)</label>
          <Input
            type="number"
            value={holdingPeriod}
            onChange={(e) => setHoldingPeriod(parseFloat(e.target.value) || 0)}
            min="0.1"
            max="10"
            step="0.1"
            data-testid="input-holding-period"
          />
        </div>

        {result && (
          <div className="bg-secondary rounded-lg p-4">
            <h5 className="font-semibold mb-3">Swap Impact Analysis</h5>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Exit Load</span>
                <span className="font-medium text-destructive" data-testid="text-exit-load">
                  {formatCurrency(result.exitLoad)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Tax Implications</span>
                <span className="font-medium text-destructive" data-testid="text-tax-impact">
                  {formatCurrency(result.taxImpact)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Total Cost</span>
                <span className="font-bold text-destructive" data-testid="text-total-cost">
                  {formatCurrency(result.totalCost)}
                </span>
              </div>
              <hr className="my-2 border-border" />
              <div className="flex justify-between">
                <span>Projected Benefit (3Y)</span>
                <span className="font-bold text-chart-2" data-testid="text-projected-benefit">
                  {formatCurrency(result.projectedBenefit)}
                </span>
              </div>
              <div className="flex justify-between font-bold">
                <span>Net Benefit</span>
                <span className={result.netBenefit >= 0 ? 'text-chart-2' : 'text-destructive'} data-testid="text-net-benefit">
                  {formatCurrency(result.netBenefit)}
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="text-center">
          <Button 
            onClick={handleAnalyze}
            disabled={!currentFund || !targetFund || currentFund === targetFund || swapAnalysisMutation.isPending}
            data-testid="button-analyze-swap"
          >
            {swapAnalysisMutation.isPending ? "Analyzing..." : "Analyze Swap"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
