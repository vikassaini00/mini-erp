// src/lib/types/financeTypes.ts

export interface ProfitLossData {
  summary: {
    total_income: number;
    total_expenses: number;
    net_profit_loss: number;
  };
  income_breakdown: {
    category: string;
    amount: number;
  }[];
  expense_breakdown: {
    category: string;
    amount: number;
  }[];
}