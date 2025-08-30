import { Link } from "wouter";

export default function Footer() {
  return (
    <footer className="bg-card border-t border-border mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-lg font-semibold mb-4" data-testid="text-footer-title">
              MutualFund Pro
            </h3>
            <p className="text-muted-foreground text-sm">
              Professional mutual fund analysis platform for informed investment decisions.
            </p>
          </div>
          <div>
            <h4 className="font-medium mb-4">Calculators</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#calculators" className="hover:text-primary" data-testid="link-sip-calculator">SIP Calculator</a></li>
              <li><a href="#calculators" className="hover:text-primary" data-testid="link-rolling-returns">Rolling Returns</a></li>
              <li><a href="#calculators" className="hover:text-primary" data-testid="link-nav-tracker">NAV Tracker</a></li>
              <li><a href="#calculators" className="hover:text-primary" data-testid="link-swap-analyzer">Swap Analyzer</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-4">Analysis</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#funds" className="hover:text-primary" data-testid="link-fund-database">Fund Database</a></li>
              <li><a href="#performance" className="hover:text-primary" data-testid="link-performance">Performance</a></li>
              <li><a href="#performance" className="hover:text-primary" data-testid="link-comparison">Comparison</a></li>
              <li><a href="#performance" className="hover:text-primary" data-testid="link-risk-analysis">Risk Analysis</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-4">Support</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-primary" data-testid="link-documentation">Documentation</a></li>
              <li><a href="#" className="hover:text-primary" data-testid="link-api-integration">API Integration</a></li>
              <li><a href="#" className="hover:text-primary" data-testid="link-contact">Contact Us</a></li>
              <li><a href="#" className="hover:text-primary" data-testid="link-privacy">Privacy Policy</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border mt-8 pt-8 text-center text-sm text-muted-foreground">
          <p data-testid="text-copyright">
            &copy; 2024 MutualFund Pro. All rights reserved. | Disclaimer: Mutual fund investments are subject to market risks.
          </p>
        </div>
      </div>
    </footer>
  );
}
