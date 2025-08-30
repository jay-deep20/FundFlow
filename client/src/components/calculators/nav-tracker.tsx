import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import { Line } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from "chart.js";
import { createLineChartData, getDefaultChartOptions } from "@/lib/chart-utils";
import { formatCurrency } from "@/lib/financial-calculations";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

export default function NAVTracker() {
  const [selectedFund, setSelectedFund] = useState("");
  const [selectedPeriod, setSelectedPeriod] = useState("365");

  const { data: funds = [] } = useQuery({
    queryKey: ["/api/mutual-funds"],
  });

  const { data: navHistory } = useQuery({
    queryKey: ["/api/mutual-funds", selectedFund, "nav-history"],
    queryFn: () => fetch(`/api/mutual-funds/${selectedFund}/nav-history?days=${selectedPeriod}`).then(res => res.json()),
    enabled: !!selectedFund,
  });

  useEffect(() => {
    if (funds && funds.length > 0 && !selectedFund) {
      setSelectedFund(funds[0].id);
    }
  }, [funds, selectedFund]);

  const currentFund = (funds as any[]).find((fund: any) => fund.id === selectedFund);
  
  const chartData = navHistory || [];
  const labels = chartData.map((item: any) => new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
  const data = chartData.map((item: any) => parseFloat(item.nav));

  const lineChartData = createLineChartData(
    labels,
    [{
      label: 'NAV',
      data,
      color: 'hsl(var(--chart-2))',
      fill: true
    }]
  );

  // Calculate period return
  let periodReturn = 0;
  if (chartData.length >= 2) {
    const startNav = parseFloat(chartData[0].nav);
    const endNav = parseFloat(chartData[chartData.length - 1].nav);
    periodReturn = ((endNav - startNav) / startNav) * 100;
  }

  return (
    <Card className="calculator-card">
      <CardHeader>
        <CardTitle className="flex items-center" data-testid="text-nav-tracker-title">
          <span className="bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center mr-3 text-sm">
            3
          </span>
          NAV Movement Tracker
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex space-x-4">
          <div className="flex-1">
            <label className="block text-sm font-medium mb-2">Select Fund</label>
            <Select value={selectedFund} onValueChange={setSelectedFund} data-testid="select-nav-fund">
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
          <div className="flex-1">
            <label className="block text-sm font-medium mb-2">Time Period</label>
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod} data-testid="select-nav-period">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="30">1 Month</SelectItem>
                <SelectItem value="90">3 Months</SelectItem>
                <SelectItem value="180">6 Months</SelectItem>
                <SelectItem value="365">1 Year</SelectItem>
                <SelectItem value="1095">3 Years</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="bg-secondary rounded-lg p-4 h-64">
          {chartData.length > 0 ? (
            <Line data={lineChartData} options={getDefaultChartOptions()} />
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-muted-foreground">Loading NAV data...</div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4 text-center">
          <div>
            <div className="text-sm text-muted-foreground">Current NAV</div>
            <div className="text-lg font-bold text-foreground" data-testid="text-current-nav">
              {currentFund ? formatCurrency(parseFloat(currentFund.nav)) : "₹0.00"}
            </div>
          </div>
          <div>
            <div className="text-sm text-muted-foreground">Period Return</div>
            <div className={`text-lg font-bold ${periodReturn >= 0 ? 'text-chart-2' : 'text-destructive'}`} data-testid="text-period-return">
              {periodReturn >= 0 ? '+' : ''}{periodReturn.toFixed(1)}%
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
