import { storage } from './storage';
import type { ThreatIntelligence } from '../shared/schema';

interface ThreatFeed {
  name: string;
  url: string;
  format: 'json' | 'csv' | 'xml';
  updateInterval: number; // in minutes
  lastUpdate?: Date;
}

interface ThreatIndicator {
  type: 'ip' | 'domain' | 'hash' | 'url';
  value: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  source: string;
  firstSeen: Date;
  lastSeen: Date;
  confidence: number;
}

class ThreatIntelligenceEngine {
  private threatFeeds: ThreatFeed[] = [
    {
      name: 'Malicious IP Database',
      url: 'https://feodotracker.abuse.ch/downloads/ipblocklist.json',
      format: 'json',
      updateInterval: 60 // 1 hour
    },
    {
      name: 'Known Bad Domains',
      url: 'https://urlhaus.abuse.ch/downloads/json/',
      format: 'json',
      updateInterval: 120 // 2 hours
    },
    {
      name: 'Emerging Threats',
      url: 'https://rules.emergingthreats.net/blockrules/compromised-ips.txt',
      format: 'csv',
      updateInterval: 240 // 4 hours
    }
  ];

  private indicators = new Map<string, ThreatIndicator>();
  private blockedIPs = new Set<string>();
  private blockedDomains = new Set<string>();

  async initializeThreatFeeds(): Promise<void> {
    // Initialize with some sample threat intelligence data
    const sampleThreats: ThreatIndicator[] = [
      {
        type: 'ip',
        value: '192.168.1.1',
        severity: 'high',
        description: 'Known botnet command & control server',
        source: 'Internal Analysis',
        firstSeen: new Date(Date.now() - 86400000),
        lastSeen: new Date(),
        confidence: 0.95
      },
      {
        type: 'ip',
        value: '10.0.0.1',
        severity: 'medium',
        description: 'Suspicious scanning activity',
        source: 'Honeypot Network',
        firstSeen: new Date(Date.now() - 3600000),
        lastSeen: new Date(),
        confidence: 0.8
      },
      {
        type: 'domain',
        value: 'malicious-site.evil',
        severity: 'critical',
        description: 'Active phishing campaign',
        source: 'Phishing Database',
        firstSeen: new Date(Date.now() - 7200000),
        lastSeen: new Date(),
        confidence: 0.99
      },
      {
        type: 'url',
        value: '/admin/login.php?cmd=whoami',
        severity: 'high',
        description: 'Web shell access attempt',
        source: 'Web Attack Patterns',
        firstSeen: new Date(Date.now() - 1800000),
        lastSeen: new Date(),
        confidence: 0.9
      }
    ];

    for (const threat of sampleThreats) {
      this.indicators.set(`${threat.type}:${threat.value}`, threat);
      
      if (threat.type === 'ip') {
        this.blockedIPs.add(threat.value);
      } else if (threat.type === 'domain') {
        this.blockedDomains.add(threat.value);
      }

      // Store in database
      await storage.createThreatIntelligence({
        source: threat.source,
        threatType: threat.type,
        severity: threat.severity,
        description: threat.description,
        confidence: Math.floor(threat.confidence * 100),
        indicators: [threat.value]
      });
    }
  }

  async checkThreatIntelligence(ip: string, domain?: string, url?: string): Promise<{
    isBlocked: boolean;
    threats: ThreatIndicator[];
    riskScore: number;
  }> {
    const threats: ThreatIndicator[] = [];
    let riskScore = 0;

    // Check IP reputation
    if (this.blockedIPs.has(ip)) {
      const indicator = this.indicators.get(`ip:${ip}`);
      if (indicator) {
        threats.push(indicator);
        riskScore += this.getSeverityScore(indicator.severity) * indicator.confidence;
      }
    }

    // Check domain reputation
    if (domain && this.blockedDomains.has(domain)) {
      const indicator = this.indicators.get(`domain:${domain}`);
      if (indicator) {
        threats.push(indicator);
        riskScore += this.getSeverityScore(indicator.severity) * indicator.confidence;
      }
    }

    // Check URL patterns
    if (url) {
      for (const [key, indicator] of this.indicators.entries()) {
        if (indicator.type === 'url' && url.includes(indicator.value)) {
          threats.push(indicator);
          riskScore += this.getSeverityScore(indicator.severity) * indicator.confidence;
        }
      }
    }

    return {
      isBlocked: threats.length > 0,
      threats,
      riskScore: Math.min(riskScore, 100)
    };
  }

  private getSeverityScore(severity: string): number {
    switch (severity) {
      case 'critical': return 100;
      case 'high': return 75;
      case 'medium': return 50;
      case 'low': return 25;
      default: return 10;
    }
  }

  async addCustomThreat(
    type: 'ip' | 'domain' | 'hash' | 'url',
    value: string,
    severity: 'low' | 'medium' | 'high' | 'critical',
    description: string
  ): Promise<void> {
    const indicator: ThreatIndicator = {
      type,
      value,
      severity,
      description,
      source: 'Custom Rule',
      firstSeen: new Date(),
      lastSeen: new Date(),
      confidence: 1.0
    };

    this.indicators.set(`${type}:${value}`, indicator);

    if (type === 'ip') {
      this.blockedIPs.add(value);
    } else if (type === 'domain') {
      this.blockedDomains.add(value);
    }

    // Store in database
    await storage.createThreatIntelligence({
      source: 'Custom Rule',
      threatType: type,
      severity,
      description,
      confidence: 100,
      indicators: [value]
    });
  }

  async generateThreatReport(): Promise<{
    totalThreats: number;
    severityBreakdown: Record<string, number>;
    topSources: Array<{ source: string; count: number }>;
    recentThreats: ThreatIndicator[];
    recommendations: string[];
  }> {
    const severityBreakdown = { critical: 0, high: 0, medium: 0, low: 0 };
    const sourceCount = new Map<string, number>();
    const recentThreats: ThreatIndicator[] = [];

    const oneDayAgo = Date.now() - 86400000;

    for (const indicator of Array.from(this.indicators.values())) {
      severityBreakdown[indicator.severity as keyof typeof severityBreakdown]++;
      sourceCount.set(indicator.source, (sourceCount.get(indicator.source) || 0) + 1);

      if (indicator.lastSeen.getTime() > oneDayAgo) {
        recentThreats.push(indicator);
      }
    }

    const topSources = Array.from(sourceCount.entries())
      .map(([source, count]) => ({ source, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const recommendations = this.generateRecommendations(severityBreakdown);

    return {
      totalThreats: this.indicators.size,
      severityBreakdown,
      topSources,
      recentThreats: recentThreats.slice(0, 10),
      recommendations
    };
  }

  private generateRecommendations(severityBreakdown: Record<string, number>): string[] {
    const recommendations: string[] = [];

    if (severityBreakdown.critical > 0) {
      recommendations.push(`URGENT: ${severityBreakdown.critical} critical threats detected. Immediate action required.`);
    }

    if (severityBreakdown.high > 5) {
      recommendations.push(`High threat volume: ${severityBreakdown.high} high-severity threats. Consider enhanced monitoring.`);
    }

    if (this.blockedIPs.size > 100) {
      recommendations.push('Large number of blocked IPs detected. Consider implementing geolocation-based filtering.');
    }

    if (this.blockedDomains.size > 50) {
      recommendations.push('Multiple malicious domains identified. Implement DNS-level filtering.');
    }

    return recommendations;
  }

  async updateThreatFeeds(): Promise<void> {
    // In a real implementation, this would fetch from external threat feeds
    console.log('Updating threat intelligence feeds...');
    
    // Simulate adding new threats
    const newThreats = [
      {
        type: 'ip' as const,
        value: `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
        severity: 'medium' as const,
        description: 'Newly identified scanning activity',
        source: 'External Feed'
      }
    ];

    for (const threat of newThreats) {
      await this.addCustomThreat(threat.type, threat.value, threat.severity, threat.description);
    }
  }

  getBlockedIPs(): string[] {
    return Array.from(this.blockedIPs);
  }

  getBlockedDomains(): string[] {
    return Array.from(this.blockedDomains);
  }

  getThreatStats(): {
    totalIndicators: number;
    blockedIPs: number;
    blockedDomains: number;
    avgConfidence: number;
  } {
    let totalConfidence = 0;
    for (const indicator of Array.from(this.indicators.values())) {
      totalConfidence += indicator.confidence;
    }

    return {
      totalIndicators: this.indicators.size,
      blockedIPs: this.blockedIPs.size,
      blockedDomains: this.blockedDomains.size,
      avgConfidence: this.indicators.size > 0 ? totalConfidence / this.indicators.size : 0
    };
  }
}

export const threatIntelligence = new ThreatIntelligenceEngine();