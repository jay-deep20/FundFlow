import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { pythonMutualFundService } from "./python-service";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all mutual funds with optional filters (sample data)
  app.get("/api/mutual-funds", async (req, res) => {
    try {
      const useRealData = req.query.real === 'true';
      
      if (useRealData) {
        const filters = {
          category: req.query.category as string | undefined,
          minReturn: req.query.minReturn ? parseFloat(req.query.minReturn as string) : undefined,
          maxExpenseRatio: req.query.maxExpenseRatio ? parseFloat(req.query.maxExpenseRatio as string) : undefined,
          search: req.query.search as string | undefined
        };
        
        const allFunds = await pythonMutualFundService.getAllFunds();
        const filteredFunds = pythonMutualFundService.filterFunds(allFunds, filters);
        res.json(filteredFunds);
      } else {
        const filters = {
          category: req.query.category as string | undefined,
          minReturn: req.query.minReturn ? parseFloat(req.query.minReturn as string) : undefined,
          maxExpenseRatio: req.query.maxExpenseRatio ? parseFloat(req.query.maxExpenseRatio as string) : undefined,
          search: req.query.search as string | undefined
        };
        
        const funds = await storage.getMutualFunds(filters);
        res.json(funds);
      }
    } catch (error) {
      console.error("Error fetching mutual funds:", error);
      res.status(500).json({ error: "Failed to fetch mutual funds" });
    }
  });

  // Get real mutual funds from AMFI API
  app.get("/api/real/mutual-funds", async (req, res) => {
    console.log("Real mutual funds endpoint called");
    try {
      const filters = {
        category: req.query.category as string | undefined,
        minReturn: req.query.minReturn ? parseFloat(req.query.minReturn as string) : undefined,
        maxExpenseRatio: req.query.maxExpenseRatio ? parseFloat(req.query.maxExpenseRatio as string) : undefined,
        search: req.query.search as string | undefined
      };
      
      console.log("Filters:", filters);
      const allFunds = await pythonMutualFundService.getAllFunds();
      console.log("Got funds from Python service:", allFunds.length);
      const filteredFunds = pythonMutualFundService.filterFunds(allFunds, filters);
      console.log("Filtered funds:", filteredFunds.length);
      res.json(filteredFunds);
    } catch (error) {
      console.error("Error fetching real mutual funds:", error);
      res.status(500).json({ error: "Failed to fetch real mutual funds" });
    }
  });

  // Get specific real mutual fund
  app.get("/api/real/mutual-funds/:id", async (req, res) => {
    try {
      const fund = await pythonMutualFundService.getFundDetails(req.params.id);
      if (!fund) {
        return res.status(404).json({ error: "Fund not found" });
      }
      res.json(fund);
    } catch (error) {
      console.error("Error fetching real mutual fund:", error);
      res.status(500).json({ error: "Failed to fetch real mutual fund" });
    }
  });

  // Get real NAV history for a fund
  app.get("/api/real/mutual-funds/:id/nav-history", async (req, res) => {
    try {
      const days = req.query.days ? parseInt(req.query.days as string) : 365;
      const history = await pythonMutualFundService.getNavHistory(req.params.id, days);
      res.json(history);
    } catch (error) {
      console.error("Error fetching real NAV history:", error);
      res.status(500).json({ error: "Failed to fetch real NAV history" });
    }
  });

  // Get specific mutual fund
  app.get("/api/mutual-funds/:id", async (req, res) => {
    try {
      const useRealData = req.query.real === 'true';
      
      if (useRealData) {
        const fund = await pythonMutualFundService.getFundDetails(req.params.id);
        if (!fund) {
          return res.status(404).json({ error: "Fund not found" });
        }
        res.json(fund);
      } else {
        const fund = await storage.getMutualFund(req.params.id);
        if (!fund) {
          return res.status(404).json({ error: "Fund not found" });
        }
        res.json(fund);
      }
    } catch (error) {
      console.error("Error fetching mutual fund:", error);
      res.status(500).json({ error: "Failed to fetch mutual fund" });
    }
  });

  // Get NAV history for a fund
  app.get("/api/mutual-funds/:id/nav-history", async (req, res) => {
    try {
      const days = req.query.days ? parseInt(req.query.days as string) : 365;
      const useRealData = req.query.real === 'true';
      
      if (useRealData) {
        const history = await pythonMutualFundService.getNavHistory(req.params.id, days);
        res.json(history);
      } else {
        const history = await storage.getNavHistory(req.params.id, days);
        res.json(history);
      }
    } catch (error) {
      console.error("Error fetching NAV history:", error);
      res.status(500).json({ error: "Failed to fetch NAV history" });
    }
  });

  // Calculate SIP projections
  app.post("/api/calculate/sip", async (req, res) => {
    try {
      const schema = z.object({
        monthlyAmount: z.number().min(500),
        years: z.number().min(1).max(50),
        annualReturn: z.number().min(1).max(30)
      });
      
      const { monthlyAmount, years, annualReturn } = schema.parse(req.body);
      
      const monthlyReturn = annualReturn / 100 / 12;
      const totalMonths = years * 12;
      const futureValue = monthlyAmount * (((Math.pow(1 + monthlyReturn, totalMonths) - 1) / monthlyReturn) * (1 + monthlyReturn));
      const totalInvestment = monthlyAmount * totalMonths;
      const totalGains = futureValue - totalInvestment;
      
      res.json({
        futureValue: Math.round(futureValue),
        totalInvestment: Math.round(totalInvestment),
        totalGains: Math.round(totalGains),
        monthlyAmount,
        years,
        annualReturn
      });
    } catch (error) {
      console.error("Error calculating SIP:", error);
      res.status(400).json({ error: "Invalid SIP calculation parameters" });
    }
  });

  // Calculate rolling returns
  app.post("/api/calculate/rolling-returns", async (req, res) => {
    try {
      const schema = z.object({
        fundId: z.string(),
        period: z.number().min(1).max(10) // years
      });
      
      const { fundId, period } = schema.parse(req.body);
      
      // Get fund NAV history
      const history = await storage.getNavHistory(fundId, period * 365 + 365);
      
      if (history.length < period * 252) { // 252 trading days per year
        return res.status(400).json({ error: "Insufficient data for rolling returns calculation" });
      }
      
      const rollingReturns = [];
      const periodDays = period * 252;
      
      for (let i = periodDays; i < history.length; i++) {
        const startNav = parseFloat(history[i - periodDays].nav);
        const endNav = parseFloat(history[i].nav);
        const returnPct = ((endNav - startNav) / startNav) * 100 / period; // Annualized
        
        rollingReturns.push({
          date: history[i].date,
          return: parseFloat(returnPct.toFixed(2))
        });
      }
      
      const bestReturn = Math.max(...rollingReturns.map(r => r.return));
      const worstReturn = Math.min(...rollingReturns.map(r => r.return));
      const avgReturn = rollingReturns.reduce((sum, r) => sum + r.return, 0) / rollingReturns.length;
      
      res.json({
        rollingReturns,
        bestReturn: parseFloat(bestReturn.toFixed(1)),
        worstReturn: parseFloat(worstReturn.toFixed(1)),
        avgReturn: parseFloat(avgReturn.toFixed(1))
      });
    } catch (error) {
      console.error("Error calculating rolling returns:", error);
      res.status(400).json({ error: "Invalid rolling returns parameters" });
    }
  });

  // Calculate fund swap analysis
  app.post("/api/calculate/fund-swap", async (req, res) => {
    try {
      const schema = z.object({
        currentFundId: z.string(),
        targetFundId: z.string(),
        investmentValue: z.number().min(1000),
        holdingPeriod: z.number().min(0.1).max(10)
      });
      
      const { currentFundId, targetFundId, investmentValue, holdingPeriod } = schema.parse(req.body);
      
      const currentFund = await storage.getMutualFund(currentFundId);
      const targetFund = await storage.getMutualFund(targetFundId);
      
      if (!currentFund || !targetFund) {
        return res.status(404).json({ error: "Fund not found" });
      }
      
      // Calculate exit load and tax implications
      const exitLoad = investmentValue * (parseFloat(currentFund.exitLoad || "0") / 100);
      
      // Assume 15% LTCG tax on gains (simplified)
      const assumedGains = investmentValue * 0.2; // 20% assumed gains
      const taxImpact = holdingPeriod >= 1 ? assumedGains * 0.1 : assumedGains * 0.15; // 10% LTCG, 15% STCG
      
      const totalCost = exitLoad + taxImpact;
      
      // Calculate projected benefit based on fund performance difference
      const currentReturns = currentFund.returns as any;
      const targetReturns = targetFund.returns as any;
      const returnDiff = (targetReturns["3y"] || 12) - (currentReturns["3y"] || 12);
      const projectedBenefit = investmentValue * (returnDiff / 100) * 3; // 3-year projection
      
      const netBenefit = projectedBenefit - totalCost;
      
      res.json({
        exitLoad: Math.round(exitLoad),
        taxImpact: Math.round(taxImpact),
        totalCost: Math.round(totalCost),
        projectedBenefit: Math.round(projectedBenefit),
        netBenefit: Math.round(netBenefit),
        recommendation: netBenefit > 0 ? "favorable" : "unfavorable"
      });
    } catch (error) {
      console.error("Error calculating fund swap:", error);
      res.status(400).json({ error: "Invalid fund swap parameters" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
