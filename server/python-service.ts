import { spawn } from "child_process";
import path from "path";

interface PythonServiceResponse {
  success: boolean;
  data?: any;
  error?: string;
}

export class PythonMutualFundService {
  private servicePath: string;

  constructor() {
    this.servicePath = path.join(process.cwd(), "python_service", "simple_mf_service.py");
  }

  private async executePythonScript(args: string[]): Promise<PythonServiceResponse> {
    return new Promise((resolve) => {
      const pythonProcess = spawn("uv", ["run", "python", this.servicePath, ...args], {
        cwd: process.cwd()
      });

      let stdout = "";
      let stderr = "";

      pythonProcess.stdout.on("data", (data) => {
        stdout += data.toString();
      });

      pythonProcess.stderr.on("data", (data) => {
        stderr += data.toString();
      });

      pythonProcess.on("close", (code) => {
        if (code === 0) {
          try {
            const data = JSON.parse(stdout);
            resolve({ success: true, data });
          } catch (error) {
            resolve({ success: false, error: "Failed to parse JSON response" });
          }
        } else {
          resolve({ success: false, error: stderr || "Python script failed" });
        }
      });

      pythonProcess.on("error", (error) => {
        resolve({ success: false, error: error.message });
      });
    });
  }

  async getAllFunds(): Promise<any[]> {
    console.log("Calling Python service for funds...");
    const result = await this.executePythonScript(["get_funds"]);
    console.log("Python service result:", result);
    if (result.success) {
      console.log("Successfully got funds from Python service:", result.data?.length || 0, "funds");
      return result.data || [];
    }
    console.error("Error fetching funds from Python service:", result.error);
    return [];
  }

  async getFundDetails(schemeCode: string): Promise<any | null> {
    const result = await this.executePythonScript(["get_fund", "--scheme_code", schemeCode]);
    if (result.success) {
      return result.data;
    }
    console.error("Error fetching fund details from Python service:", result.error);
    return null;
  }

  async getNavHistory(schemeCode: string, days: number = 365): Promise<any[]> {
    const result = await this.executePythonScript([
      "get_nav_history",
      "--scheme_code",
      schemeCode,
      "--days",
      days.toString()
    ]);
    if (result.success) {
      return result.data || [];
    }
    console.error("Error fetching NAV history from Python service:", result.error);
    return [];
  }

  // Filter funds based on criteria
  filterFunds(funds: any[], filters: {
    category?: string;
    minReturn?: number;
    maxExpenseRatio?: number;
    search?: string;
  }): any[] {
    let filteredFunds = [...funds];

    if (filters.category && filters.category !== 'all') {
      filteredFunds = filteredFunds.filter(fund => fund.category === filters.category);
    }

    if (filters.search) {
      const search = filters.search.toLowerCase();
      filteredFunds = filteredFunds.filter(fund =>
        fund.name.toLowerCase().includes(search) ||
        fund.fundManager.toLowerCase().includes(search)
      );
    }

    if (filters.minReturn) {
      filteredFunds = filteredFunds.filter(fund => {
        const returns = fund.returns;
        return returns && returns["1y"] >= filters.minReturn!;
      });
    }

    if (filters.maxExpenseRatio) {
      filteredFunds = filteredFunds.filter(fund =>
        parseFloat(fund.expenseRatio) <= filters.maxExpenseRatio!
      );
    }

    return filteredFunds;
  }
}

export const pythonMutualFundService = new PythonMutualFundService();