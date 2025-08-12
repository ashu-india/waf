import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("admin"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const websites = pgTable("websites", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  domain: text("domain").notNull().unique(),
  originServer: text("origin_server").notNull(),
  sslCertificate: text("ssl_certificate"),
  securityProfile: text("security_profile").notNull().default("standard"),
  status: text("status").notNull().default("online"),
  uptime: text("uptime").notNull().default("99.9%"),
  requestsToday: integer("requests_today").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const securityRules = pgTable("security_rules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  ruleType: text("rule_type").notNull(), // ip_filter, rate_limit, sql_injection, xss, etc.
  conditions: jsonb("conditions").notNull(),
  action: text("action").notNull(), // block, allow, log
  priority: integer("priority").notNull().default(100),
  isActive: boolean("is_active").notNull().default(true),
  websiteId: varchar("website_id").references(() => websites.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const threatLogs = pgTable("threat_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  websiteId: varchar("website_id").references(() => websites.id),
  ipAddress: text("ip_address").notNull(),
  threatType: text("threat_type").notNull(),
  severity: text("severity").notNull(), // low, medium, high, critical
  description: text("description"),
  blocked: boolean("blocked").notNull().default(true),
  ruleId: varchar("rule_id").references(() => securityRules.id),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const complianceStandards = pgTable("compliance_standards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(), // GDPR, PCI-DSS, HIPAA, SOC2
  description: text("description"),
  requirements: jsonb("requirements").notNull(),
  status: text("status").notNull().default("compliant"), // compliant, non-compliant, review_needed
  progress: integer("progress").notNull().default(100),
  lastAudit: timestamp("last_audit").defaultNow(),
});

export const aiRecommendations = pgTable("ai_recommendations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  priority: text("priority").notNull(), // high, medium, low
  category: text("category").notNull(), // security, performance, compliance
  actionType: text("action_type").notNull(),
  confidence: integer("confidence").notNull().default(85),
  isImplemented: boolean("is_implemented").notNull().default(false),
  websiteId: varchar("website_id").references(() => websites.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const threatIntelligence = pgTable("threat_intelligence", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  source: text("source").notNull(),
  description: text("description").notNull(),
  threatType: text("threat_type").notNull(),
  severity: text("severity").notNull(),
  indicators: jsonb("indicators"),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertWebsiteSchema = createInsertSchema(websites).omit({
  id: true,
  createdAt: true,
  requestsToday: true,
  isActive: true,
});

export const insertSecurityRuleSchema = createInsertSchema(securityRules).omit({
  id: true,
  createdAt: true,
});

export const insertThreatLogSchema = createInsertSchema(threatLogs).omit({
  id: true,
  timestamp: true,
});

export const insertComplianceStandardSchema = createInsertSchema(complianceStandards).omit({
  id: true,
  lastAudit: true,
});

export const insertAiRecommendationSchema = createInsertSchema(aiRecommendations).omit({
  id: true,
  createdAt: true,
  isImplemented: true,
});

export const insertThreatIntelligenceSchema = createInsertSchema(threatIntelligence).omit({
  id: true,
  timestamp: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Website = typeof websites.$inferSelect;
export type InsertWebsite = z.infer<typeof insertWebsiteSchema>;
export type SecurityRule = typeof securityRules.$inferSelect;
export type InsertSecurityRule = z.infer<typeof insertSecurityRuleSchema>;
export type ThreatLog = typeof threatLogs.$inferSelect;
export type InsertThreatLog = z.infer<typeof insertThreatLogSchema>;
export type ComplianceStandard = typeof complianceStandards.$inferSelect;
export type InsertComplianceStandard = z.infer<typeof insertComplianceStandardSchema>;
export type AiRecommendation = typeof aiRecommendations.$inferSelect;
export type InsertAiRecommendation = z.infer<typeof insertAiRecommendationSchema>;
export type ThreatIntelligence = typeof threatIntelligence.$inferSelect;
export type InsertThreatIntelligence = z.infer<typeof insertThreatIntelligenceSchema>;
