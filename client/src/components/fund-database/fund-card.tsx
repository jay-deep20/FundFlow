import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/financial-calculations";

interface FundCardProps {
  fund: {
    id: string;
    name: string;
    category: string;
    nav: string;
    expenseRatio: string;
    aum: string;
    fundManager: string;
    inceptionDate: string;
    riskLevel: string;
    returns: any;
  };
  onViewDetails?: (fundId: string) => void;
}

export default function FundCard({ fund, onViewDetails }: FundCardProps) {
  const getRiskColor = (risk: string) => {
    switch (risk.toLowerCase()) {
      case 'low': return 'text-green-600';
      case 'moderate': return 'text-orange-600';
      case 'high': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case 'equity': return 'bg-blue-100 text-blue-800';
      case 'debt': return 'bg-green-100 text-green-800';
      case 'hybrid': return 'bg-purple-100 text-purple-800';
      case 'gold': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const inceptionYear = new Date(fund.inceptionDate).getFullYear();

  return (
    <Card className="fund-card" data-testid={`card-fund-${fund.id}`}>
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-3">
          <h4 className="font-semibold text-foreground" data-testid="text-fund-name">
            {fund.name}
          </h4>
          <Badge className={getCategoryColor(fund.category)} data-testid="badge-fund-category">
            {fund.category.charAt(0).toUpperCase() + fund.category.slice(1)}
          </Badge>
        </div>
        
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">NAV</span>
            <span className="font-medium" data-testid="text-fund-nav">
              {formatCurrency(parseFloat(fund.nav))}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">1Y Return</span>
            <span className="font-medium text-chart-2" data-testid="text-fund-1y-return">
              {fund.returns?.["1y"] || 0}%
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">3Y Return</span>
            <span className="font-medium text-chart-2" data-testid="text-fund-3y-return">
              {fund.returns?.["3y"] || 0}%
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Expense Ratio</span>
            <span className="font-medium" data-testid="text-fund-expense-ratio">
              {fund.expenseRatio}%
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Risk</span>
            <span className={`font-medium ${getRiskColor(fund.riskLevel)}`} data-testid="text-fund-risk">
              {fund.riskLevel.charAt(0).toUpperCase() + fund.riskLevel.slice(1)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">AUM</span>
            <span className="font-medium" data-testid="text-fund-aum">
              ₹{parseFloat(fund.aum).toLocaleString('en-IN')} Cr
            </span>
          </div>
        </div>
        
        <div className="mt-4 pt-4 border-t border-border">
          <div className="text-xs text-muted-foreground mb-2" data-testid="text-fund-manager">
            Fund Manager: {fund.fundManager}
          </div>
          <div className="text-xs text-muted-foreground" data-testid="text-fund-inception">
            Inception: {new Date(fund.inceptionDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
          </div>
        </div>
        
        <Button 
          className="w-full mt-4" 
          onClick={() => onViewDetails?.(fund.id)}
          data-testid="button-view-details"
        >
          View Details
        </Button>
      </CardContent>
    </Card>
  );
}
