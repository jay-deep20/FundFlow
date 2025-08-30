import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import FundCard from "./fund-card";
import FundFilters from "./fund-filters";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function FundGrid() {
  const [filters, setFilters] = useState({
    search: "",
    category: "",
    minReturn: "",
    maxExpenseRatio: "",
    useRealData: false
  });
  const [currentPage, setCurrentPage] = useState(1);
  const fundsPerPage = 6;

  const { data: funds = [], isLoading, error } = useQuery({
    queryKey: [filters.useRealData ? "/api/real/mutual-funds" : "/api/mutual-funds", filters],
    queryFn: () => {
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.category && filters.category !== 'all') params.append('category', filters.category);
      if (filters.minReturn) params.append('minReturn', filters.minReturn);
      if (filters.maxExpenseRatio) params.append('maxExpenseRatio', filters.maxExpenseRatio);
      
      const endpoint = filters.useRealData ? '/api/real/mutual-funds' : '/api/mutual-funds';
      return fetch(`${endpoint}?${params.toString()}`).then(res => res.json());
    }
  });

  const handleFiltersChange = (newFilters: typeof filters) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

  const handleViewDetails = (fundId: string) => {
    // In a real app, this would navigate to a detailed fund page
    console.log("View details for fund:", fundId);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-muted-foreground">Loading funds...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-destructive">Error loading funds. Please try again.</div>
      </div>
    );
  }

  // Pagination logic
  const totalPages = Math.ceil(funds.length / fundsPerPage);
  const startIndex = (currentPage - 1) * fundsPerPage;
  const endIndex = startIndex + fundsPerPage;
  const currentFunds = funds.slice(startIndex, endIndex);

  return (
    <div className="space-y-6">
      <FundFilters onFiltersChange={handleFiltersChange} />
      
      {funds.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-muted-foreground mb-4">No funds found matching your criteria.</div>
          <Button variant="outline" onClick={() => handleFiltersChange({ search: "", category: "", minReturn: "", maxExpenseRatio: "", useRealData: filters.useRealData })}>
            Clear Filters
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="grid-funds">
            {currentFunds.map((fund: any) => (
              <FundCard 
                key={fund.id} 
                fund={fund} 
                onViewDetails={handleViewDetails}
              />
            ))}
          </div>
          
          {totalPages > 1 && (
            <div className="flex justify-center items-center space-x-4 mt-8">
              <Button
                variant="outline"
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                data-testid="button-prev-page"
              >
                <ChevronLeft className="h-4 w-4 mr-2" />
                Previous
              </Button>
              
              <span className="text-sm text-muted-foreground" data-testid="text-pagination">
                Page {currentPage} of {totalPages}
              </span>
              
              <Button
                variant="outline"
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                data-testid="button-next-page"
              >
                Next
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
