import { storage } from './storage';
import type { ThreatLog } from '../shared/schema';

interface ThreatPattern {
  id: string;
  pattern: RegExp;
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  confidence: number;
  description: string;
}

interface MLPrediction {
  threatProbability: number;
  threatType: string;
  confidence: number;
  features: string[];
  recommendation: string;
}

class MLThreatEngine {
  private threatPatterns: ThreatPattern[] = [
    {
      id: 'sql-injection-union',
      pattern: /(\bunion\b.*\bselect\b)|(\bselect\b.*\bunion\b)/i,
      type: 'sql_injection',
      severity: 'high',
      confidence: 0.9,
      description: 'SQL injection using UNION-based technique'
    },
    {
      id: 'sql-injection-blind',
      pattern: /'.*(\bor\b|\band\b).*'.*=.*'/i,
      type: 'sql_injection',
      severity: 'high',
      confidence: 0.85,
      description: 'Blind SQL injection attempt'
    },
    {
      id: 'xss-script-tag',
      pattern: /<script[^>]*>.*?<\/script>/gi,
      type: 'xss',
      severity: 'high',
      confidence: 0.95,
      description: 'Cross-site scripting using script tags'
    },
    {
      id: 'xss-event-handler',
      pattern: /on\w+\s*=/i,
      type: 'xss',
      severity: 'medium',
      confidence: 0.8,
      description: 'XSS attempt using event handlers'
    },
    {
      id: 'path-traversal',
      pattern: /\.\.\//g,
      type: 'path_traversal',
      severity: 'medium',
      confidence: 0.9,
      description: 'Directory traversal attempt'
    },
    {
      id: 'command-injection',
      pattern: /[;&|`$(){}]/g,
      type: 'command_injection',
      severity: 'high',
      confidence: 0.75,
      description: 'Command injection attempt'
    },
    {
      id: 'file-inclusion',
      pattern: /(\.\.\/|\.\.\\|%2e%2e%2f|%2e%2e\\)/i,
      type: 'file_inclusion',
      severity: 'medium',
      confidence: 0.8,
      description: 'File inclusion vulnerability exploitation'
    }
  ];

  private behavioralFeatures = new Map<string, {
    requestCount: number;
    lastSeen: number;
    avgRequestInterval: number;
    threatScore: number;
    patterns: string[];
  }>();

  async analyzeThreat(
    sourceIp: string,
    targetPath: string,
    userAgent: string,
    payload?: string
  ): Promise<MLPrediction> {
    const features: string[] = [];
    let threatProbability = 0;
    let threatType = 'unknown';
    let confidence = 0;

    // Pattern-based analysis
    const content = `${targetPath} ${payload || ''} ${userAgent}`;
    for (const pattern of this.threatPatterns) {
      if (pattern.pattern.test(content)) {
        features.push(pattern.description);
        threatProbability += pattern.confidence * this.getSeverityWeight(pattern.severity);
        threatType = pattern.type;
        confidence = Math.max(confidence, pattern.confidence);
      }
    }

    // Behavioral analysis
    const behavioral = this.analyzeBehavior(sourceIp, targetPath);
    if (behavioral.isAnomalous) {
      features.push('Anomalous behavior detected');
      threatProbability += 0.3;
      confidence = Math.max(confidence, 0.7);
    }

    // Frequency analysis
    const frequency = this.analyzeFrequency(sourceIp);
    if (frequency.isSuspicious) {
      features.push('High frequency requests detected');
      threatProbability += 0.2;
      confidence = Math.max(confidence, 0.6);
    }

    // Normalize probability
    threatProbability = Math.min(threatProbability, 1);

    const recommendation = this.generateRecommendation(threatProbability, threatType, features);

    return {
      threatProbability,
      threatType,
      confidence,
      features,
      recommendation
    };
  }

  private getSeverityWeight(severity: string): number {
    switch (severity) {
      case 'critical': return 1.0;
      case 'high': return 0.8;
      case 'medium': return 0.5;
      case 'low': return 0.3;
      default: return 0.1;
    }
  }

  private analyzeBehavior(sourceIp: string, targetPath: string): { isAnomalous: boolean } {
    const now = Date.now();
    const existing = this.behavioralFeatures.get(sourceIp);

    if (!existing) {
      this.behavioralFeatures.set(sourceIp, {
        requestCount: 1,
        lastSeen: now,
        avgRequestInterval: 0,
        threatScore: 0,
        patterns: [targetPath]
      });
      return { isAnomalous: false };
    }

    const timeSinceLastRequest = now - existing.lastSeen;
    existing.requestCount++;
    existing.avgRequestInterval = (existing.avgRequestInterval + timeSinceLastRequest) / 2;
    existing.lastSeen = now;
    existing.patterns.push(targetPath);

    // Keep only last 100 patterns
    if (existing.patterns.length > 100) {
      existing.patterns = existing.patterns.slice(-100);
    }

    // Detect anomalies
    const isHighFrequency = timeSinceLastRequest < 100; // Less than 100ms between requests
    const isRepeatedPattern = existing.patterns.filter(p => p === targetPath).length > 5;
    const isRapidScanning = existing.requestCount > 50 && (now - (existing.lastSeen - existing.avgRequestInterval * existing.requestCount)) < 60000; // 50+ requests in 1 minute

    return {
      isAnomalous: isHighFrequency || isRepeatedPattern || isRapidScanning
    };
  }

  private analyzeFrequency(sourceIp: string): { isSuspicious: boolean } {
    const feature = this.behavioralFeatures.get(sourceIp);
    if (!feature) return { isSuspicious: false };

    const requestsPerMinute = feature.requestCount / ((Date.now() - (feature.lastSeen - feature.avgRequestInterval * feature.requestCount)) / 60000);
    return { isSuspicious: requestsPerMinute > 30 }; // More than 30 requests per minute
  }

  private generateRecommendation(
    threatProbability: number,
    threatType: string,
    features: string[]
  ): string {
    if (threatProbability > 0.8) {
      return `BLOCK IMMEDIATELY: High probability ${threatType} attack detected. Features: ${features.join(', ')}`;
    } else if (threatProbability > 0.5) {
      return `MONITOR CLOSELY: Potential ${threatType} attack. Consider rate limiting and enhanced logging.`;
    } else if (threatProbability > 0.3) {
      return `CAUTION: Suspicious activity detected. Monitor this IP for patterns.`;
    } else {
      return 'No immediate threat detected. Continue normal monitoring.';
    }
  }

  async trainFromLogs(): Promise<void> {
    const recentLogs = await storage.getThreatLogs(1000);
    
    // Analyze patterns from blocked vs allowed requests
    const blockedRequests = recentLogs.filter(log => log.blocked);
    const allowedRequests = recentLogs.filter(log => !log.blocked);

    // Update pattern confidence based on historical accuracy
    for (const pattern of this.threatPatterns) {
      const blockedMatches = blockedRequests.filter(log => 
        pattern.pattern.test(log.ipAddress || '') || 
        pattern.pattern.test(log.description || '')
      ).length;

      const allowedMatches = allowedRequests.filter(log => 
        pattern.pattern.test(log.ipAddress || '') || 
        pattern.pattern.test(log.description || '')
      ).length;

      const totalMatches = blockedMatches + allowedMatches;
      if (totalMatches > 0) {
        pattern.confidence = Math.min(0.95, blockedMatches / totalMatches);
      }
    }
  }

  async generateSecurityRecommendations(websiteId?: string): Promise<string[]> {
    const recentLogs = await storage.getThreatLogs(500);
    const recommendations: string[] = [];

    // Analyze attack patterns
    const attackTypes = new Map<string, number>();
    const topAttackSources = new Map<string, number>();

    for (const log of recentLogs) {
      if (log.blocked) {
        attackTypes.set(log.threatType, (attackTypes.get(log.threatType) || 0) + 1);
        topAttackSources.set(log.ipAddress, (topAttackSources.get(log.ipAddress) || 0) + 1);
      }
    }

    // Generate recommendations based on patterns
    if (attackTypes.get('sql_injection') && attackTypes.get('sql_injection')! > 10) {
      recommendations.push('Consider implementing parameterized queries and input sanitization for SQL injection protection');
    }

    if (attackTypes.get('xss') && attackTypes.get('xss')! > 5) {
      recommendations.push('Enable Content Security Policy (CSP) headers to prevent XSS attacks');
    }

    const topAttacker = Array.from(topAttackSources.entries()).sort((a, b) => b[1] - a[1])[0];
    if (topAttacker && topAttacker[1] > 20) {
      recommendations.push(`Consider blocking IP ${topAttacker[0]} - responsible for ${topAttacker[1]} attacks`);
    }

    // Rate limiting recommendations
    const highVolumeIPs = Array.from(topAttackSources.entries()).filter(([_, count]) => count > 50);
    if (highVolumeIPs.length > 0) {
      recommendations.push('Implement stricter rate limiting - multiple IPs showing high volume attack patterns');
    }

    return recommendations;
  }

  getBehavioralStats(): Record<string, any> {
    const stats = {
      totalTrackedIPs: this.behavioralFeatures.size,
      anomalousIPs: 0,
      avgRequestsPerIP: 0,
      topThreatSources: [] as Array<{ ip: string; score: number; requests: number }>
    };

    let totalRequests = 0;
    for (const [ip, feature] of Array.from(this.behavioralFeatures.entries())) {
      totalRequests += feature.requestCount;
      
      if (feature.threatScore > 0.5) {
        stats.anomalousIPs++;
      }

      stats.topThreatSources.push({
        ip,
        score: feature.threatScore,
        requests: feature.requestCount
      });
    }

    stats.avgRequestsPerIP = stats.totalTrackedIPs > 0 ? totalRequests / stats.totalTrackedIPs : 0;
    stats.topThreatSources.sort((a, b) => b.score - a.score).splice(10); // Keep top 10

    return stats;
  }
}

export const mlThreatEngine = new MLThreatEngine();