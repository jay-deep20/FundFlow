import { type MutualFund, type InsertMutualFund, type NavHistory, type InsertNavHistory } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Mutual Funds
  getMutualFunds(filters?: {
    category?: string;
    minReturn?: number;
    maxExpenseRatio?: number;
    search?: string;
  }): Promise<MutualFund[]>;
  getMutualFund(id: string): Promise<MutualFund | undefined>;
  createMutualFund(fund: InsertMutualFund): Promise<MutualFund>;
  
  // NAV History
  getNavHistory(fundId: string, days?: number): Promise<NavHistory[]>;
  addNavHistory(navData: InsertNavHistory): Promise<NavHistory>;
}

export class MemStorage implements IStorage {
  private mutualFunds: Map<string, MutualFund>;
  private navHistory: Map<string, NavHistory[]>;

  constructor() {
    this.mutualFunds = new Map();
    this.navHistory = new Map();
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Initialize with comprehensive Indian mutual fund data
    const sampleFunds: Omit<MutualFund, 'id' | 'createdAt' | 'updatedAt'>[] = [
      {
        name: "HDFC Top 100 Fund",
        category: "equity",
        nav: "542.18",
        expenseRatio: "1.85",
        aum: "12450.00",
        fundManager: "Rahul Singh",
        inceptionDate: new Date("2013-01-01"),
        riskLevel: "moderate",
        returns: { "1y": 14.2, "3y": 16.8, "5y": 15.4, "10y": 14.1 },
        benchmark: "Nifty 100 TRI",
        exitLoad: "1.00",
        minimumInvestment: 1000
      },
      {
        name: "SBI Blue Chip Fund",
        category: "equity",
        nav: "68.24",
        expenseRatio: "1.75",
        aum: "28750.00",
        fundManager: "Dinesh Ahuja",
        inceptionDate: new Date("2006-02-01"),
        riskLevel: "moderate",
        returns: { "1y": 12.8, "3y": 15.4, "5y": 14.8, "10y": 13.5 },
        benchmark: "Nifty 50 TRI",
        exitLoad: "1.00",
        minimumInvestment: 1000
      },
      {
        name: "HDFC Corporate Bond Fund",
        category: "debt",
        nav: "24.18",
        expenseRatio: "0.85",
        aum: "8650.00",
        fundManager: "Anil Bamboli",
        inceptionDate: new Date("2010-03-01"),
        riskLevel: "low",
        returns: { "1y": 7.2, "3y": 8.1, "5y": 7.8, "10y": 8.5 },
        benchmark: "CRISIL Corporate Bond Composite Index",
        exitLoad: "0.25",
        minimumInvestment: 5000
      },
      {
        name: "ICICI Balanced Advantage Fund",
        category: "hybrid",
        nav: "42.86",
        expenseRatio: "1.95",
        aum: "15280.00",
        fundManager: "Ihab Dalwai",
        inceptionDate: new Date("2009-11-01"),
        riskLevel: "moderate",
        returns: { "1y": 11.5, "3y": 13.2, "5y": 12.8, "10y": 12.1 },
        benchmark: "CRISIL Hybrid 35+65 - Aggressive Index",
        exitLoad: "1.00",
        minimumInvestment: 1000
      },
      {
        name: "SBI Gold Fund",
        category: "gold",
        nav: "18.45",
        expenseRatio: "1.15",
        aum: "2450.00",
        fundManager: "Nitesh Jain",
        inceptionDate: new Date("2011-09-01"),
        riskLevel: "moderate",
        returns: { "1y": 8.9, "3y": 10.2, "5y": 9.5, "10y": 8.8 },
        benchmark: "Gold Price in INR",
        exitLoad: "1.00",
        minimumInvestment: 1000
      },
      {
        name: "Axis Bluechip Fund",
        category: "equity",
        nav: "58.92",
        expenseRatio: "1.68",
        aum: "32180.00",
        fundManager: "Shreyash Devalkar",
        inceptionDate: new Date("2009-12-01"),
        riskLevel: "moderate",
        returns: { "1y": 15.6, "3y": 17.8, "5y": 16.2, "10y": 15.1 },
        benchmark: "Nifty 100 TRI",
        exitLoad: "1.00",
        minimumInvestment: 1000
      },
      {
        name: "Mirae Asset Large Cap Fund",
        category: "equity",
        nav: "98.45",
        expenseRatio: "1.55",
        aum: "18900.00",
        fundManager: "Neelesh Surana",
        inceptionDate: new Date("2008-04-01"),
        riskLevel: "moderate",
        returns: { "1y": 13.8, "3y": 16.2, "5y": 15.8, "10y": 14.5 },
        benchmark: "Nifty 100 TRI",
        exitLoad: "1.00",
        minimumInvestment: 1000
      },
      {
        name: "UTI Mastershare Fund",
        category: "equity",
        nav: "145.67",
        expenseRatio: "1.92",
        aum: "7820.00",
        fundManager: "Vetri Subramaniam",
        inceptionDate: new Date("1993-06-01"),
        riskLevel: "moderate",
        returns: { "1y": 12.5, "3y": 14.8, "5y": 13.9, "10y": 13.2 },
        benchmark: "Nifty 500 TRI",
        exitLoad: "1.00",
        minimumInvestment: 1000
      }
    ];

    sampleFunds.forEach(fund => {
      const id = randomUUID();
      const fullFund: MutualFund = {
        ...fund,
        id,
        benchmark: fund.benchmark || null,
        exitLoad: fund.exitLoad || "0",
        minimumInvestment: fund.minimumInvestment || 500,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      this.mutualFunds.set(id, fullFund);
      
      // Initialize sample NAV history
      this.initializeNavHistory(id, parseFloat(fund.nav));
    });
  }

  private initializeNavHistory(fundId: string, currentNav: number) {
    const history: NavHistory[] = [];
    const daysBack = 365;
    
    for (let i = daysBack; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      // Generate realistic NAV fluctuations
      const volatility = 0.02; // 2% daily volatility
      const randomChange = (Math.random() - 0.5) * 2 * volatility;
      const navValue = currentNav * (1 - (i / daysBack) * 0.1 + randomChange);
      
      history.push({
        id: randomUUID(),
        fundId,
        date,
        nav: navValue.toFixed(2),
        createdAt: new Date()
      });
    }
    
    this.navHistory.set(fundId, history);
  }

  async getMutualFunds(filters?: {
    category?: string;
    minReturn?: number;
    maxExpenseRatio?: number;
    search?: string;
  }): Promise<MutualFund[]> {
    let funds = Array.from(this.mutualFunds.values());
    
    if (filters) {
      if (filters.category) {
        funds = funds.filter(fund => fund.category === filters.category);
      }
      
      if (filters.search) {
        const search = filters.search.toLowerCase();
        funds = funds.filter(fund => 
          fund.name.toLowerCase().includes(search) ||
          fund.fundManager.toLowerCase().includes(search)
        );
      }
      
      if (filters.minReturn) {
        funds = funds.filter(fund => {
          const returns = fund.returns as any;
          return returns["1y"] >= filters.minReturn!;
        });
      }
      
      if (filters.maxExpenseRatio) {
        funds = funds.filter(fund => 
          parseFloat(fund.expenseRatio) <= filters.maxExpenseRatio!
        );
      }
    }
    
    return funds;
  }

  async getMutualFund(id: string): Promise<MutualFund | undefined> {
    return this.mutualFunds.get(id);
  }

  async createMutualFund(insertFund: InsertMutualFund): Promise<MutualFund> {
    const id = randomUUID();
    const fund: MutualFund = {
      ...insertFund,
      id,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.mutualFunds.set(id, fund);
    return fund;
  }

  async getNavHistory(fundId: string, days = 365): Promise<NavHistory[]> {
    const history = this.navHistory.get(fundId) || [];
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    return history.filter(nav => nav.date >= cutoffDate)
      .sort((a, b) => a.date.getTime() - b.date.getTime());
  }

  async addNavHistory(navData: InsertNavHistory): Promise<NavHistory> {
    const id = randomUUID();
    const nav: NavHistory = {
      ...navData,
      id,
      createdAt: new Date()
    };
    
    const existing = this.navHistory.get(navData.fundId) || [];
    existing.push(nav);
    this.navHistory.set(navData.fundId, existing);
    
    return nav;
  }
}

export const storage = new MemStorage();
