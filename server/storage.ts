import fs from 'fs';
import { 
  type User, 
  type InsertUser, 
  type Website, 
  type InsertWebsite,
  type SecurityRule,
  type InsertSecurityRule,
  type ThreatLog,
  type InsertThreatLog,
  type ComplianceStandard,
  type InsertComplianceStandard,
  type AiRecommendation,
  type InsertAiRecommendation,
  type ThreatIntelligence,
  type InsertThreatIntelligence
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Website methods
  getWebsites(): Promise<Website[]>;
  getWebsite(id: string): Promise<Website | undefined>;
  createWebsite(website: InsertWebsite): Promise<Website>;
  updateWebsite(id: string, updates: Partial<Website>): Promise<Website | undefined>;
  deleteWebsite(id: string): Promise<boolean>;

  // Security rules methods
  getSecurityRules(websiteId?: string): Promise<SecurityRule[]>;
  getSecurityRule(id: string): Promise<SecurityRule | undefined>;
  createSecurityRule(rule: InsertSecurityRule): Promise<SecurityRule>;
  updateSecurityRule(id: string, updates: Partial<SecurityRule>): Promise<SecurityRule | undefined>;
  deleteSecurityRule(id: string): Promise<boolean>;

  // Threat logs methods
  getThreatLogs(websiteId?: string, limit?: number): Promise<ThreatLog[]>;
  createThreatLog(log: InsertThreatLog): Promise<ThreatLog>;

  // Compliance methods
  getComplianceStandards(): Promise<ComplianceStandard[]>;
  getComplianceStandard(id: string): Promise<ComplianceStandard | undefined>;
  updateComplianceStandard(id: string, updates: Partial<ComplianceStandard>): Promise<ComplianceStandard | undefined>;

  // AI recommendations methods
  getAiRecommendations(websiteId?: string): Promise<AiRecommendation[]>;
  createAiRecommendation(recommendation: InsertAiRecommendation): Promise<AiRecommendation>;
  markRecommendationImplemented(id: string): Promise<boolean>;

  // Threat intelligence methods
  getThreatIntelligence(limit?: number): Promise<ThreatIntelligence[]>;
  createThreatIntelligence(intel: InsertThreatIntelligence): Promise<ThreatIntelligence>;

  // Dashboard stats
  getDashboardStats(): Promise<{
    protectedSites: number;
    blockedThreats: number;
    cleanRequestsPercentage: number;
    activeRules: number;
    threatGrowth: string;
    siteGrowth: string;
  }>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private websites: Map<string, Website>;
  private securityRules: Map<string, SecurityRule>;
  private threatLogs: Map<string, ThreatLog>;
  private complianceStandards: Map<string, ComplianceStandard>;
  private aiRecommendations: Map<string, AiRecommendation>;
  private threatIntelligence: Map<string, ThreatIntelligence>;

  constructor() {
    this.users = new Map();
    this.websites = new Map();
    this.securityRules = new Map();
    this.threatLogs = new Map();
    this.complianceStandards = new Map();
    this.aiRecommendations = new Map();
    this.threatIntelligence = new Map();
    
    this.initializeData();
  }

  private initializeData() {
    // Initialize compliance standards
    const gdpr: ComplianceStandard = {
      id: randomUUID(),
      name: "GDPR",
      description: "General Data Protection Regulation",
      requirements: { dataProtection: true, consentManagement: true },
      status: "compliant",
      progress: 98,
      lastAudit: new Date(),
    };
    this.complianceStandards.set(gdpr.id, gdpr);

    const pciDss: ComplianceStandard = {
      id: randomUUID(),
      name: "PCI-DSS",
      description: "Payment Card Industry Data Security Standard",
      requirements: { encryption: true, accessControl: true },
      status: "compliant",
      progress: 95,
      lastAudit: new Date(),
    };
    this.complianceStandards.set(pciDss.id, pciDss);

    const hipaa: ComplianceStandard = {
      id: randomUUID(),
      name: "HIPAA",
      description: "Health Insurance Portability and Accountability Act",
      requirements: { healthDataProtection: true, auditLogs: true },
      status: "review_needed",
      progress: 78,
      lastAudit: new Date(),
    };
    this.complianceStandards.set(hipaa.id, hipaa);

    const soc2: ComplianceStandard = {
      id: randomUUID(),
      name: "SOC2",
      description: "Service Organization Control 2",
      requirements: { securityControls: true, availability: true },
      status: "compliant",
      progress: 92,
      lastAudit: new Date(),
    };
    this.complianceStandards.set(soc2.id, soc2);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser,
      role: insertUser.role || "admin",
      id,
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  async getWebsites(): Promise<Website[]> {
    return Array.from(this.websites.values());
  }

  async getWebsite(id: string): Promise<Website | undefined> {
    return this.websites.get(id);
  }

  async createWebsite(insertWebsite: InsertWebsite): Promise<Website> {
    const id = randomUUID();
    const website: Website = {
      ...insertWebsite,
      status: insertWebsite.status || "online",
      securityProfile: insertWebsite.securityProfile || "standard",
      uptime: insertWebsite.uptime || "99.9%",
      sslCertificate: insertWebsite.sslCertificate || null,
      id,
      requestsToday: Math.floor(Math.random() * 3000) + 500,
      isActive: true,
      createdAt: new Date(),
    };
    this.websites.set(id, website);
    return website;
  }

  async updateWebsite(id: string, updates: Partial<Website>): Promise<Website | undefined> {
    const website = this.websites.get(id);
    if (!website) return undefined;
    
    const updatedWebsite = { ...website, ...updates };
    this.websites.set(id, updatedWebsite);
    return updatedWebsite;
  }

  async deleteWebsite(id: string): Promise<boolean> {
    return this.websites.delete(id);
  }

  async getSecurityRules(websiteId?: string): Promise<SecurityRule[]> {
    let rules = Array.from(this.securityRules.values());
    if (websiteId) {
      rules = rules.filter(rule => rule.websiteId === websiteId);
    }
    return rules;
  }

  async getSecurityRule(id: string): Promise<SecurityRule | undefined> {
    return this.securityRules.get(id);
  }

  async createSecurityRule(insertRule: InsertSecurityRule): Promise<SecurityRule> {
    const id = randomUUID();
    const rule: SecurityRule = {
      ...insertRule,
      description: insertRule.description || null,
      isActive: insertRule.isActive ?? true,
      websiteId: insertRule.websiteId || null,
      priority: insertRule.priority || 100,
      id,
      createdAt: new Date(),
    };
    this.securityRules.set(id, rule);
    return rule;
  }

  async updateSecurityRule(id: string, updates: Partial<SecurityRule>): Promise<SecurityRule | undefined> {
    const rule = this.securityRules.get(id);
    if (!rule) return undefined;
    
    const updatedRule = { ...rule, ...updates };
    this.securityRules.set(id, updatedRule);
    return updatedRule;
  }

  async deleteSecurityRule(id: string): Promise<boolean> {
    return this.securityRules.delete(id);
  }

  async getThreatLogs(websiteId?: string, limit: number = 50): Promise<ThreatLog[]> {
    let logs = Array.from(this.threatLogs.values());
    if (websiteId) {
      logs = logs.filter(log => log.websiteId === websiteId);
    }
    return logs
      .sort((a, b) => (b.timestamp?.getTime() || 0) - (a.timestamp?.getTime() || 0))
      .slice(0, limit);
  }

  async createThreatLog(insertLog: InsertThreatLog): Promise<ThreatLog> {
    const id = randomUUID();
    const log: ThreatLog = {
      ...insertLog,
      description: insertLog.description || null,
      websiteId: insertLog.websiteId || null,
      blocked: insertLog.blocked ?? true,
      ruleId: insertLog.ruleId || null,
      id,
      timestamp: new Date(),
    };
    this.threatLogs.set(id, log);
    return log;
  }

  async getComplianceStandards(): Promise<ComplianceStandard[]> {
    return Array.from(this.complianceStandards.values());
  }

  async getComplianceStandard(id: string): Promise<ComplianceStandard | undefined> {
    return this.complianceStandards.get(id);
  }

  async updateComplianceStandard(id: string, updates: Partial<ComplianceStandard>): Promise<ComplianceStandard | undefined> {
    const standard = this.complianceStandards.get(id);
    if (!standard) return undefined;
    
    const updatedStandard = { ...standard, ...updates };
    this.complianceStandards.set(id, updatedStandard);
    return updatedStandard;
  }

  async getAiRecommendations(websiteId?: string): Promise<AiRecommendation[]> {
    let recommendations = Array.from(this.aiRecommendations.values());
    if (websiteId) {
      recommendations = recommendations.filter(rec => rec.websiteId === websiteId);
    }
    return recommendations.filter(rec => !rec.isImplemented);
  }

  async createAiRecommendation(insertRecommendation: InsertAiRecommendation): Promise<AiRecommendation> {
    const id = randomUUID();
    const recommendation: AiRecommendation = {
      ...insertRecommendation,
      websiteId: insertRecommendation.websiteId || null,
      confidence: insertRecommendation.confidence || 85,
      id,
      isImplemented: false,
      createdAt: new Date(),
    };
    this.aiRecommendations.set(id, recommendation);
    return recommendation;
  }

  async markRecommendationImplemented(id: string): Promise<boolean> {
    const recommendation = this.aiRecommendations.get(id);
    if (!recommendation) return false;
    
    recommendation.isImplemented = true;
    this.aiRecommendations.set(id, recommendation);
    return true;
  }

  async getThreatIntelligence(limit: number = 10): Promise<ThreatIntelligence[]> {
    return Array.from(this.threatIntelligence.values())
      .sort((a, b) => (b.timestamp?.getTime() || 0) - (a.timestamp?.getTime() || 0))
      .slice(0, limit);
  }

  async createThreatIntelligence(insertIntel: InsertThreatIntelligence): Promise<ThreatIntelligence> {
    const id = randomUUID();
    const intel: ThreatIntelligence = {
      ...insertIntel,
      indicators: insertIntel.indicators || null,
      id,
      timestamp: new Date(),
    };
    this.threatIntelligence.set(id, intel);
    return intel;
  }

  async getDashboardStats(): Promise<{
    protectedSites: number;
    blockedThreats: number;
    cleanRequestsPercentage: number;
    activeRules: number;
    threatGrowth: string;
    siteGrowth: string;
  }> {
    const sites = await this.getWebsites();
    const rules = await this.getSecurityRules();
    const threats = await this.getThreatLogs();
    
    const blockedThreats = threats.filter(t => t.blocked).length;
    const totalRequests = sites.reduce((sum, site) => sum + site.requestsToday, 0);
    const cleanRequests = totalRequests - blockedThreats;
    const cleanRequestsPercentage = totalRequests > 0 ? Math.round((cleanRequests / totalRequests) * 100 * 10) / 10 : 100;

    return {
      protectedSites: sites.length,
      blockedThreats: blockedThreats,
      cleanRequestsPercentage,
      activeRules: rules.filter(r => r.isActive).length,
      threatGrowth: `+${Math.floor(Math.random() * 50) + 10} today`,
      siteGrowth: `+${Math.floor(Math.random() * 5) + 1} this month`,
    };
  }
}

export const storage = new MemStorage();
