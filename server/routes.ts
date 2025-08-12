import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { 
  insertWebsiteSchema, 
  insertSecurityRuleSchema, 
  insertThreatLogSchema,
  insertAiRecommendationSchema,
  insertThreatIntelligenceSchema
} from "@shared/schema";
import { reverseProxy } from './proxy';
import { mlThreatEngine } from './ml-engine';
import { threatIntelligence } from './threat-intelligence';
import { complianceEngine } from './compliance-engine';
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // Initialize advanced security engines
  await threatIntelligence.initializeThreatFeeds();
  await complianceEngine.scheduleAutomaticCompliance();

  // Dashboard stats endpoint
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch dashboard stats" });
    }
  });

  // Websites endpoints
  app.get("/api/websites", async (req, res) => {
    try {
      const websites = await storage.getWebsites();
      res.json(websites);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch websites" });
    }
  });

  app.get("/api/websites/:id", async (req, res) => {
    try {
      const website = await storage.getWebsite(req.params.id);
      if (!website) {
        return res.status(404).json({ error: "Website not found" });
      }
      res.json(website);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch website" });
    }
  });

  app.post("/api/websites", async (req, res) => {
    try {
      const validatedData = insertWebsiteSchema.parse(req.body);
      const website = await storage.createWebsite(validatedData);
      res.status(201).json(website);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid website data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create website" });
    }
  });

  app.put("/api/websites/:id", async (req, res) => {
    try {
      const website = await storage.updateWebsite(req.params.id, req.body);
      if (!website) {
        return res.status(404).json({ error: "Website not found" });
      }
      res.json(website);
    } catch (error) {
      res.status(500).json({ error: "Failed to update website" });
    }
  });

  app.delete("/api/websites/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteWebsite(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Website not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete website" });
    }
  });

  // Security rules endpoints
  app.get("/api/security-rules", async (req, res) => {
    try {
      const websiteId = req.query.websiteId as string;
      const rules = await storage.getSecurityRules(websiteId);
      res.json(rules);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch security rules" });
    }
  });

  app.post("/api/security-rules", async (req, res) => {
    try {
      const validatedData = insertSecurityRuleSchema.parse(req.body);
      const rule = await storage.createSecurityRule(validatedData);
      res.status(201).json(rule);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid rule data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create security rule" });
    }
  });

  app.put("/api/security-rules/:id", async (req, res) => {
    try {
      const rule = await storage.updateSecurityRule(req.params.id, req.body);
      if (!rule) {
        return res.status(404).json({ error: "Security rule not found" });
      }
      res.json(rule);
    } catch (error) {
      res.status(500).json({ error: "Failed to update security rule" });
    }
  });

  app.delete("/api/security-rules/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteSecurityRule(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Security rule not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete security rule" });
    }
  });

  // Threat logs endpoints
  app.get("/api/threat-logs", async (req, res) => {
    try {
      const websiteId = req.query.websiteId as string;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const logs = await storage.getThreatLogs(websiteId, limit);
      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch threat logs" });
    }
  });

  app.post("/api/threat-logs", async (req, res) => {
    try {
      const validatedData = insertThreatLogSchema.parse(req.body);
      const log = await storage.createThreatLog(validatedData);
      res.status(201).json(log);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid threat log data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create threat log" });
    }
  });

  // Compliance endpoints
  app.get("/api/compliance", async (req, res) => {
    try {
      const standards = await storage.getComplianceStandards();
      res.json(standards);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch compliance standards" });
    }
  });

  app.put("/api/compliance/:id", async (req, res) => {
    try {
      const standard = await storage.updateComplianceStandard(req.params.id, req.body);
      if (!standard) {
        return res.status(404).json({ error: "Compliance standard not found" });
      }
      res.json(standard);
    } catch (error) {
      res.status(500).json({ error: "Failed to update compliance standard" });
    }
  });

  // AI recommendations endpoints
  app.get("/api/ai-recommendations", async (req, res) => {
    try {
      const websiteId = req.query.websiteId as string;
      const recommendations = await storage.getAiRecommendations(websiteId);
      res.json(recommendations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch AI recommendations" });
    }
  });

  app.post("/api/ai-recommendations", async (req, res) => {
    try {
      const validatedData = insertAiRecommendationSchema.parse(req.body);
      const recommendation = await storage.createAiRecommendation(validatedData);
      res.status(201).json(recommendation);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid recommendation data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create AI recommendation" });
    }
  });

  app.post("/api/ai-recommendations/:id/implement", async (req, res) => {
    try {
      const implemented = await storage.markRecommendationImplemented(req.params.id);
      if (!implemented) {
        return res.status(404).json({ error: "Recommendation not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to implement recommendation" });
    }
  });

  // Threat intelligence endpoints
  app.get("/api/threat-intelligence", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const intelligence = await storage.getThreatIntelligence(limit);
      res.json(intelligence);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch threat intelligence" });
    }
  });

  app.post("/api/threat-intelligence", async (req, res) => {
    try {
      const validatedData = insertThreatIntelligenceSchema.parse(req.body);
      const intelligence = await storage.createThreatIntelligence(validatedData);
      res.status(201).json(intelligence);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid intelligence data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create threat intelligence" });
    }
  });

  // Advanced WAF endpoints
  app.post("/api/ml-analysis", async (req, res) => {
    try {
      const { sourceIp, targetPath, userAgent, payload } = req.body;
      const analysis = await mlThreatEngine.analyzeThreat(sourceIp, targetPath, userAgent, payload);
      res.json(analysis);
    } catch (error) {
      res.status(500).json({ error: "Failed to analyze threat" });
    }
  });

  app.get("/api/ml-stats", async (req, res) => {
    try {
      const stats = mlThreatEngine.getBehavioralStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch ML stats" });
    }
  });

  app.post("/api/threat-intelligence/check", async (req, res) => {
    try {
      const { ip, domain, url } = req.body;
      const result = await threatIntelligence.checkThreatIntelligence(ip, domain, url);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: "Failed to check threat intelligence" });
    }
  });

  app.get("/api/threat-intelligence/report", async (req, res) => {
    try {
      const report = await threatIntelligence.generateThreatReport();
      res.json(report);
    } catch (error) {
      res.status(500).json({ error: "Failed to generate threat report" });
    }
  });

  app.post("/api/compliance/check", async (req, res) => {
    try {
      const { standard } = req.body;
      const reports = await complianceEngine.runComplianceCheck(standard);
      res.json(reports);
    } catch (error) {
      res.status(500).json({ error: "Failed to run compliance check" });
    }
  });

  app.get("/api/compliance/recommendations", async (req, res) => {
    try {
      const recommendations = await complianceEngine.generateComplianceRecommendations();
      res.json(recommendations);
    } catch (error) {
      res.status(500).json({ error: "Failed to generate compliance recommendations" });
    }
  });

  app.post("/api/proxy", async (req, res) => {
    try {
      const targetUrl = req.headers['x-target-url'] as string;
      if (!targetUrl) {
        return res.status(400).json({ error: "Target URL required" });
      }
      await reverseProxy.proxyRequest(req as any, res as any, targetUrl);
    } catch (error) {
      res.status(500).json({ error: "Proxy request failed" });
    }
  });

  // WebSocket setup for real-time updates
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  wss.on('connection', (ws: WebSocket) => {
    console.log('Client connected to WebSocket');
    
    // Send initial data
    ws.send(JSON.stringify({ 
      type: 'connection', 
      message: 'Connected to WAF real-time updates' 
    }));

    // Simulate real-time threat updates
    const threatUpdateInterval = setInterval(async () => {
      if (ws.readyState === WebSocket.OPEN) {
        try {
          const stats = await storage.getDashboardStats();
          const recentThreats = await storage.getThreatLogs(undefined, 5);
          
          ws.send(JSON.stringify({
            type: 'dashboard_update',
            data: {
              stats,
              recentThreats,
              timestamp: new Date().toISOString()
            }
          }));
        } catch (error) {
          console.error('Error sending WebSocket update:', error);
        }
      }
    }, 5000); // Update every 5 seconds

    ws.on('close', () => {
      console.log('Client disconnected from WebSocket');
      clearInterval(threatUpdateInterval);
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
      clearInterval(threatUpdateInterval);
    });
  });

  return httpServer;
}
