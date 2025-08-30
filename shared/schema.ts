import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const mutualFunds = pgTable("mutual_funds", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  category: varchar("category", { length: 50 }).notNull(), // equity, debt, hybrid, gold
  nav: decimal("nav", { precision: 10, scale: 2 }).notNull(),
  expenseRatio: decimal("expense_ratio", { precision: 5, scale: 2 }).notNull(),
  aum: decimal("aum", { precision: 15, scale: 2 }).notNull(), // in crores
  fundManager: text("fund_manager").notNull(),
  inceptionDate: timestamp("inception_date").notNull(),
  riskLevel: varchar("risk_level", { length: 20 }).notNull(), // low, moderate, high
  returns: jsonb("returns").notNull(), // {1y: 14.2, 3y: 16.8, 5y: 15.4, 10y: 14.1}
  benchmark: text("benchmark"),
  exitLoad: decimal("exit_load", { precision: 5, scale: 2 }).default("0"),
  minimumInvestment: integer("minimum_investment").default(500),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`)
});

export const navHistory = pgTable("nav_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fundId: varchar("fund_id").notNull().references(() => mutualFunds.id),
  date: timestamp("date").notNull(),
  nav: decimal("nav", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").default(sql`now()`)
});

export const insertMutualFundSchema = createInsertSchema(mutualFunds).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertNavHistorySchema = createInsertSchema(navHistory).omit({
  id: true,
  createdAt: true
});

export type InsertMutualFund = z.infer<typeof insertMutualFundSchema>;
export type MutualFund = typeof mutualFunds.$inferSelect;
export type InsertNavHistory = z.infer<typeof insertNavHistorySchema>;
export type NavHistory = typeof navHistory.$inferSelect;
