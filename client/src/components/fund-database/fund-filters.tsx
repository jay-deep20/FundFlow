import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";

interface FundFiltersProps {
  onFiltersChange: (filters: {
    search: string;
    category: string;
    minReturn: string;
    maxExpenseRatio: string;
    useRealData: boolean;
  }) => void;
}

export default function FundFilters({ onFiltersChange }: FundFiltersProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [minReturn, setMinReturn] = useState("");
  const [maxExpenseRatio, setMaxExpenseRatio] = useState("");
  const [useRealData, setUseRealData] = useState(false);

  const handleApplyFilters = () => {
    onFiltersChange({
      search,
      category,
      minReturn,
      maxExpenseRatio,
      useRealData
    });
  };

  const handleClearFilters = () => {
    setSearch("");
    setCategory("all");
    setMinReturn("");
    setMaxExpenseRatio("");
    onFiltersChange({
      search: "",
      category: "",
      minReturn: "",
      maxExpenseRatio: "",
      useRealData
    });
  };

  return (
    <div className="space-y-4">
      {/* Data Source Toggle and Search */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <span className="text-sm font-medium">Data Source:</span>
          <div className="flex items-center space-x-2">
            <Badge variant={useRealData ? "outline" : "default"}>Sample</Badge>
            <Switch
              checked={useRealData}
              onCheckedChange={(checked) => {
                setUseRealData(checked);
                // Auto-apply when toggling data source
                onFiltersChange({
                  search,
                  category,
                  minReturn,
                  maxExpenseRatio,
                  useRealData: checked
                });
              }}
              data-testid="switch-real-data"
            />
            <Badge variant={useRealData ? "default" : "outline"}>Real (Live AMFI)</Badge>
          </div>
        </div>
      </div>
      
      {/* Search and Category */}
      <div className="flex space-x-4">
        <Input
          type="text"
          placeholder="Search funds..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-64"
          data-testid="input-fund-search"
        />
        <Select value={category} onValueChange={setCategory} data-testid="select-category-filter">
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="equity">Equity</SelectItem>
            <SelectItem value="debt">Debt</SelectItem>
            <SelectItem value="hybrid">Hybrid</SelectItem>
            <SelectItem value="gold">Gold</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Advanced Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Performance Period</label>
              <Select defaultValue="1y" data-testid="select-performance-filter">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1y">1 Year</SelectItem>
                  <SelectItem value="3y">3 Years</SelectItem>
                  <SelectItem value="5y">5 Years</SelectItem>
                  <SelectItem value="10y">10 Years</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Min Return (%)</label>
              <Input
                type="number"
                placeholder="e.g., 10"
                value={minReturn}
                onChange={(e) => setMinReturn(e.target.value)}
                data-testid="input-min-return"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Max Expense Ratio (%)</label>
              <Input
                type="number"
                placeholder="e.g., 2.5"
                step="0.1"
                value={maxExpenseRatio}
                onChange={(e) => setMaxExpenseRatio(e.target.value)}
                data-testid="input-max-expense"
              />
            </div>
            <div className="flex items-end space-x-2">
              <Button 
                onClick={handleApplyFilters}
                className="flex-1"
                data-testid="button-apply-filters"
              >
                Apply Filters
              </Button>
              <Button 
                variant="outline" 
                onClick={handleClearFilters}
                data-testid="button-clear-filters"
              >
                Clear
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
