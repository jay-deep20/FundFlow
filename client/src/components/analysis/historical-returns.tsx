import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import { Bar } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from "chart.js";
import { createBarChartData, getDefaultChartOptions } from "@/lib/chart-utils";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function HistoricalReturns() {
  const [selectedFund, setSelectedFund] = useState("");

  const { data: funds = [] } = useQuery({
    queryKey: ["/api/mutual-funds"],
  });

  const selectedFundData = (funds as any[]).find((f: any) => f.id === selectedFund);

  // Mock benchmark data - in production, this would come from API
  const benchmarkReturns = {
    "1y": 13.1,
    "3y": 15.2,
    "5y": 14.8,
    "10y": 13.5
  };

  const periods = ['1Y', '3Y', '5Y', '10Y'];
  const fundReturns = periods.map(period => {
    const key = period.toLowerCase();
    return selectedFundData?.returns?.[key] || 0;
  });

  const benchmarkData = periods.map(period => {
    const key = period.toLowerCase();
    return benchmarkReturns[key as keyof typeof benchmarkReturns] || 0;
  });

  const barChartData = createBarChartData(
    periods,
    [
      {
        label: 'Fund Returns',
        data: fundReturns,
        color: 'hsl(var(--chart-1))'
      },
      {
        label: 'Benchmark',
        data: benchmarkData,
        color: 'hsl(var(--chart-2))'
      }
    ]
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle data-testid="text-historical-returns-title">Historical Returns Analysis</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Select Fund</label>
          <Select value={selectedFund} onValueChange={setSelectedFund} data-testid="select-historical-fund">
            <SelectTrigger>
              <SelectValue placeholder="Choose a fund" />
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

        {selectedFundData && (
          <div className="grid grid-cols-4 gap-2 text-center">
            {periods.map((period, index) => (
              <div key={period} className="bg-secondary rounded-lg p-3">
                <div className="text-sm text-muted-foreground">{period}</div>
                <div className="font-bold text-chart-2" data-testid={`text-return-${period.toLowerCase()}`}>
                  {fundReturns[index].toFixed(1)}%
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="bg-secondary rounded-lg p-4 h-64">
          {selectedFund ? (
            <Bar data={barChartData} options={getDefaultChartOptions()} />
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-muted-foreground">Select a fund to view historical returns</div>
            </div>
          )}
        </div>

        {selectedFundData && (
          <div className="text-center">
            <div className="text-sm text-muted-foreground">
              Fund Benchmark: <span data-testid="text-fund-benchmark">{selectedFundData.benchmark}</span>
            </div>
            <div className="text-sm text-muted-foreground">
              Alpha: 1.2% | Beta: 0.95 | Sharpe Ratio: 0.68
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
