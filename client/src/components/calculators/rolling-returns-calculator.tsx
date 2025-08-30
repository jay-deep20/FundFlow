import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Line } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from "chart.js";
import { createLineChartData, getDefaultChartOptions } from "@/lib/chart-utils";
import { apiRequest } from "@/lib/queryClient";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

export default function RollingReturnsCalculator() {
  const [selectedFund, setSelectedFund] = useState("");
  const [selectedPeriod, setSelectedPeriod] = useState(1);

  const { data: funds = [] } = useQuery({
    queryKey: ["/api/mutual-funds"],
  });

  const queryClient = useQueryClient();

  const rollingReturnsMutation = useMutation({
    mutationFn: async (params: { fundId: string; period: number }) => {
      const response = await apiRequest("POST", "/api/calculate/rolling-returns", params);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rolling-returns"] });
    }
  });

  const handleCalculate = () => {
    if (selectedFund) {
      rollingReturnsMutation.mutate({
        fundId: selectedFund,
        period: selectedPeriod
      });
    }
  };

  useEffect(() => {
    if (funds && funds.length > 0 && !selectedFund) {
      setSelectedFund(funds[0].id);
    }
  }, [funds, selectedFund]);

  useEffect(() => {
    if (selectedFund) {
      handleCalculate();
    }
  }, [selectedFund, selectedPeriod]);

  const chartData = rollingReturnsMutation.data?.rollingReturns || [];
  const labels = (chartData as any[]).map((item: any) => new Date(item.date).toLocaleDateString('en-US', { month: 'short', year: '2-digit' }));
  const data = (chartData as any[]).map((item: any) => item.return);

  const lineChartData = createLineChartData(
    labels,
    [{
      label: `${selectedPeriod}Y Rolling Returns`,
      data,
      color: 'hsl(var(--chart-1))',
      fill: true
    }]
  );

  return (
    <Card className="calculator-card">
      <CardHeader>
        <CardTitle className="flex items-center" data-testid="text-rolling-returns-title">
          <span className="bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center mr-3 text-sm">
            2
          </span>
          Rolling Returns Calculator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Select Fund</label>
          <Select value={selectedFund} onValueChange={setSelectedFund} data-testid="select-rolling-fund">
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

        <div>
          <label className="block text-sm font-medium mb-2">Rolling Period</label>
          <div className="grid grid-cols-4 gap-2">
            {[1, 3, 5, 10].map((period) => (
              <Button
                key={period}
                variant={selectedPeriod === period ? "default" : "secondary"}
                onClick={() => setSelectedPeriod(period)}
                size="sm"
                data-testid={`button-period-${period}`}
              >
                {period}Y
              </Button>
            ))}
          </div>
        </div>

        <div className="bg-secondary rounded-lg p-4 h-64">
          {rollingReturnsMutation.isPending ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-muted-foreground">Loading chart...</div>
            </div>
          ) : chartData.length > 0 ? (
            <Line data={lineChartData} options={getDefaultChartOptions()} />
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-muted-foreground">Select a fund to view rolling returns</div>
            </div>
          )}
        </div>

        {rollingReturnsMutation.data && (
          <div className="grid grid-cols-3 gap-4 text-center text-sm">
            <div>
              <div className="text-muted-foreground">Best Return</div>
              <div className="font-semibold text-chart-2" data-testid="text-best-return">
                {rollingReturnsMutation.data.bestReturn}%
              </div>
            </div>
            <div>
              <div className="text-muted-foreground">Average Return</div>
              <div className="font-semibold text-foreground" data-testid="text-avg-return">
                {rollingReturnsMutation.data.avgReturn}%
              </div>
            </div>
            <div>
              <div className="text-muted-foreground">Worst Return</div>
              <div className="font-semibold text-destructive" data-testid="text-worst-return">
                {rollingReturnsMutation.data.worstReturn}%
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
