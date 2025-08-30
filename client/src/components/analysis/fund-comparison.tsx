import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import { Line } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from "chart.js";
import { createLineChartData, getDefaultChartOptions } from "@/lib/chart-utils";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

export default function FundComparison() {
  const [fund1, setFund1] = useState("");
  const [fund2, setFund2] = useState("");

  const { data: funds = [] } = useQuery({
    queryKey: ["/api/mutual-funds"],
  });

  // Mock comparison data - in production, this would come from API
  const comparisonData = {
    labels: ['2019', '2020', '2021', '2022', '2023', '2024'],
    fund1Returns: [14.2, -5.8, 22.5, 8.1, 16.8, 14.2],
    fund2Returns: [16.5, -3.2, 25.8, 9.4, 17.8, 15.6]
  };

  const selectedFund1 = (funds as any[]).find((f: any) => f.id === fund1);
  const selectedFund2 = (funds as any[]).find((f: any) => f.id === fund2);

  const lineChartData = createLineChartData(
    comparisonData.labels,
    [
      {
        label: selectedFund1?.name || 'Fund 1',
        data: comparisonData.fund1Returns,
        color: 'hsl(var(--chart-1))'
      },
      {
        label: selectedFund2?.name || 'Fund 2',
        data: comparisonData.fund2Returns,
        color: 'hsl(var(--chart-2))'
      }
    ]
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle data-testid="text-fund-comparison-title">Fund Comparison</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Fund 1</label>
            <Select value={fund1} onValueChange={setFund1} data-testid="select-comparison-fund1">
              <SelectTrigger>
                <SelectValue placeholder="Select fund 1" />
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
            <label className="block text-sm font-medium mb-2">Fund 2</label>
            <Select value={fund2} onValueChange={setFund2} data-testid="select-comparison-fund2">
              <SelectTrigger>
                <SelectValue placeholder="Select fund 2" />
              </SelectTrigger>
              <SelectContent>
                {(funds as any[]).filter((f: any) => f.id !== fund1).map((fund: any) => (
                  <SelectItem key={fund.id} value={fund.id}>
                    {fund.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="bg-secondary rounded-lg p-4 h-64">
          {fund1 && fund2 ? (
            <Line data={lineChartData} options={getDefaultChartOptions()} />
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-muted-foreground">Select two funds to compare</div>
            </div>
          )}
        </div>

        {selectedFund1 && selectedFund2 && (
          <div className="grid grid-cols-2 gap-4 text-center text-sm">
            <div>
              <div className="font-medium text-chart-1" data-testid="text-fund1-name">
                {selectedFund1.name}
              </div>
              <div className="text-muted-foreground">
                3Y Return: <span data-testid="text-fund1-3y-return">{selectedFund1.returns?.["3y"] || 0}%</span>
              </div>
              <div className="text-muted-foreground">
                Expense Ratio: <span data-testid="text-fund1-expense">{selectedFund1.expenseRatio}%</span>
              </div>
            </div>
            <div>
              <div className="font-medium text-chart-2" data-testid="text-fund2-name">
                {selectedFund2.name}
              </div>
              <div className="text-muted-foreground">
                3Y Return: <span data-testid="text-fund2-3y-return">{selectedFund2.returns?.["3y"] || 0}%</span>
              </div>
              <div className="text-muted-foreground">
                Expense Ratio: <span data-testid="text-fund2-expense">{selectedFund2.expenseRatio}%</span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
