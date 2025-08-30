import { useState } from "react";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import SIPCalculator from "@/components/calculators/sip-calculator";
import RollingReturnsCalculator from "@/components/calculators/rolling-returns-calculator";
import NAVTracker from "@/components/calculators/nav-tracker";
import FundSwapAnalyzer from "@/components/calculators/fund-swap-analyzer";
import FundGrid from "@/components/fund-database/fund-grid";
import FundComparison from "@/components/analysis/fund-comparison";
import HistoricalReturns from "@/components/analysis/historical-returns";

export default function Home() {
  const [activeSection, setActiveSection] = useState("calculators");

  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header activeSection={activeSection} onNavigate={scrollToSection} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <section className="text-center mb-12">
          <h2 className="text-4xl font-bold text-foreground mb-4">
            Professional Mutual Fund Analysis Platform
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Advanced calculators, performance analysis, and fund comparison tools for informed investment decisions.
          </p>
        </section>

        {/* Calculator Grid */}
        <section id="calculators" className="mb-12">
          <h3 className="text-2xl font-semibold mb-6" data-testid="text-calculators-title">Investment Calculators</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <SIPCalculator />
            <RollingReturnsCalculator />
            <NAVTracker />
            <FundSwapAnalyzer />
          </div>
        </section>

        {/* Fund Database Section */}
        <section id="funds" className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-semibold" data-testid="text-funds-title">Mutual Fund Database</h3>
          </div>
          <FundGrid />
        </section>

        {/* Performance Analysis Section */}
        <section id="performance" className="mb-12">
          <h3 className="text-2xl font-semibold mb-6" data-testid="text-performance-title">Performance Analysis</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <FundComparison />
            <HistoricalReturns />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
