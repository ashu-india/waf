import { storage } from './storage';
import type { ComplianceStandard } from '../shared/schema';

interface ComplianceRule {
  id: string;
  standard: string;
  requirement: string;
  description: string;
  automated: boolean;
  severity: 'low' | 'medium' | 'high' | 'critical';
  checkFunction: () => Promise<ComplianceCheckResult>;
}

interface ComplianceCheckResult {
  passed: boolean;
  score: number;
  issues: string[];
  recommendations: string[];
  evidence?: string;
}

interface ComplianceReport {
  standard: string;
  overallScore: number;
  totalChecks: number;
  passedChecks: number;
  failedChecks: number;
  criticalIssues: number;
  details: Array<{
    rule: string;
    result: ComplianceCheckResult;
  }>;
  nextReview: Date;
}

class ComplianceEngine {
  private complianceRules: ComplianceRule[] = [];

  constructor() {
    this.initializeComplianceRules();
  }

  private initializeComplianceRules(): void {
    // GDPR Compliance Rules
    this.complianceRules.push(
      {
        id: 'gdpr-data-encryption',
        standard: 'GDPR',
        requirement: 'Article 32 - Data Encryption',
        description: 'Ensure all personal data is encrypted in transit and at rest',
        automated: true,
        severity: 'critical',
        checkFunction: this.checkDataEncryption.bind(this)
      },
      {
        id: 'gdpr-access-logs',
        standard: 'GDPR',
        requirement: 'Article 30 - Access Logging',
        description: 'Maintain comprehensive access logs for personal data',
        automated: true,
        severity: 'high',
        checkFunction: this.checkAccessLogging.bind(this)
      },
      {
        id: 'gdpr-data-retention',
        standard: 'GDPR',
        requirement: 'Article 5 - Data Retention',
        description: 'Implement data retention policies and automatic deletion',
        automated: true,
        severity: 'high',
        checkFunction: this.checkDataRetention.bind(this)
      }
    );

    // PCI-DSS Compliance Rules
    this.complianceRules.push(
      {
        id: 'pci-network-security',
        standard: 'PCI-DSS',
        requirement: 'Requirement 1 - Network Security',
        description: 'Implement and maintain firewall configuration',
        automated: true,
        severity: 'critical',
        checkFunction: this.checkNetworkSecurity.bind(this)
      },
      {
        id: 'pci-encryption',
        standard: 'PCI-DSS',
        requirement: 'Requirement 4 - Encryption',
        description: 'Encrypt transmission of cardholder data',
        automated: true,
        severity: 'critical',
        checkFunction: this.checkCardDataEncryption.bind(this)
      },
      {
        id: 'pci-access-control',
        standard: 'PCI-DSS',
        requirement: 'Requirement 7 - Access Control',
        description: 'Restrict access to cardholder data',
        automated: true,
        severity: 'high',
        checkFunction: this.checkAccessControl.bind(this)
      }
    );

    // HIPAA Compliance Rules
    this.complianceRules.push(
      {
        id: 'hipaa-access-control',
        standard: 'HIPAA',
        requirement: '164.312(a)(1) - Access Control',
        description: 'Implement access control for PHI systems',
        automated: true,
        severity: 'critical',
        checkFunction: this.checkHIPAAAccessControl.bind(this)
      },
      {
        id: 'hipaa-audit-controls',
        standard: 'HIPAA',
        requirement: '164.312(b) - Audit Controls',
        description: 'Implement audit controls for PHI access',
        automated: true,
        severity: 'high',
        checkFunction: this.checkAuditControls.bind(this)
      },
      {
        id: 'hipaa-integrity',
        standard: 'HIPAA',
        requirement: '164.312(c)(1) - Integrity',
        description: 'Protect PHI from improper alteration',
        automated: true,
        severity: 'high',
        checkFunction: this.checkDataIntegrity.bind(this)
      }
    );

    // SOC2 Compliance Rules
    this.complianceRules.push(
      {
        id: 'soc2-security',
        standard: 'SOC2',
        requirement: 'Security Principle',
        description: 'Implement security controls to protect systems',
        automated: true,
        severity: 'critical',
        checkFunction: this.checkSOC2Security.bind(this)
      },
      {
        id: 'soc2-availability',
        standard: 'SOC2',
        requirement: 'Availability Principle',
        description: 'Ensure system availability and performance',
        automated: true,
        severity: 'high',
        checkFunction: this.checkSystemAvailability.bind(this)
      },
      {
        id: 'soc2-monitoring',
        standard: 'SOC2',
        requirement: 'Monitoring Controls',
        description: 'Implement continuous monitoring and alerting',
        automated: true,
        severity: 'medium',
        checkFunction: this.checkMonitoringControls.bind(this)
      }
    );
  }

  async runComplianceCheck(standard?: string): Promise<ComplianceReport[]> {
    const reports: ComplianceReport[] = [];
    const standards = standard ? [standard] : ['GDPR', 'PCI-DSS', 'HIPAA', 'SOC2'];

    for (const std of standards) {
      const rules = this.complianceRules.filter(rule => rule.standard === std);
      const report: ComplianceReport = {
        standard: std,
        overallScore: 0,
        totalChecks: rules.length,
        passedChecks: 0,
        failedChecks: 0,
        criticalIssues: 0,
        details: [],
        nextReview: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
      };

      let totalScore = 0;

      for (const rule of rules) {
        const result = await rule.checkFunction();
        
        if (result.passed) {
          report.passedChecks++;
        } else {
          report.failedChecks++;
          if (rule.severity === 'critical') {
            report.criticalIssues++;
          }
        }

        totalScore += result.score;
        report.details.push({ rule: rule.requirement, result });
      }

      report.overallScore = Math.round(totalScore / rules.length);
      reports.push(report);

      // Update database
      await this.updateComplianceStandard(std, report);
    }

    return reports;
  }

  private async updateComplianceStandard(standard: string, report: ComplianceReport): Promise<void> {
    const existing = await storage.getComplianceStandards();
    const standardRecord = existing.find(s => s.name === standard);

    if (standardRecord) {
      await storage.updateComplianceStandard(standardRecord.id, {
        progress: report.overallScore,
        status: report.overallScore >= 90 ? 'compliant' : report.overallScore >= 70 ? 'in-progress' : 'non-compliant',
        lastAudit: new Date()
      });
    }
  }

  // Compliance Check Functions
  private async checkDataEncryption(): Promise<ComplianceCheckResult> {
    // Check if HTTPS is enforced
    const websites = await storage.getWebsites();
    const httpsEnabled = websites.every(site => site.domain.startsWith('https://'));
    
    return {
      passed: httpsEnabled,
      score: httpsEnabled ? 100 : 0,
      issues: httpsEnabled ? [] : ['HTTPS not enforced on all websites'],
      recommendations: httpsEnabled ? [] : ['Enable HTTPS/TLS 1.3 encryption for all websites'],
      evidence: `${websites.length} websites checked, HTTPS: ${httpsEnabled ? 'Enabled' : 'Disabled'}`
    };
  }

  private async checkAccessLogging(): Promise<ComplianceCheckResult> {
    const logs = await storage.getThreatLogs("100" as any);
    const recentLogs = logs.filter(log => log.timestamp && log.timestamp.getTime() > Date.now() - 24 * 60 * 60 * 1000);
    
    return {
      passed: recentLogs.length > 0,
      score: recentLogs.length > 0 ? 100 : 50,
      issues: recentLogs.length > 0 ? [] : ['Insufficient access logging detected'],
      recommendations: recentLogs.length > 0 ? [] : ['Implement comprehensive access logging'],
      evidence: `${recentLogs.length} access events logged in last 24 hours`
    };
  }

  private async checkDataRetention(): Promise<ComplianceCheckResult> {
    // Check if old logs are being cleaned up
    const logs = await storage.getThreatLogs("1000" as any);
    const oldLogs = logs.filter(log => log.timestamp && log.timestamp.getTime() < Date.now() - 365 * 24 * 60 * 60 * 1000);
    
    return {
      passed: oldLogs.length < 50, // Acceptable threshold
      score: oldLogs.length < 50 ? 100 : 70,
      issues: oldLogs.length >= 50 ? ['Old data not properly archived/deleted'] : [],
      recommendations: oldLogs.length >= 50 ? ['Implement automated data retention policies'] : [],
      evidence: `${oldLogs.length} logs older than 1 year found`
    };
  }

  private async checkNetworkSecurity(): Promise<ComplianceCheckResult> {
    const securityRules = await storage.getSecurityRules();
    const firewallRules = securityRules.filter(rule => rule.ruleType === 'ip_filtering' || rule.ruleType === 'rate_limiting');
    
    return {
      passed: firewallRules.length >= 5,
      score: Math.min(100, firewallRules.length * 20),
      issues: firewallRules.length < 5 ? ['Insufficient network security rules'] : [],
      recommendations: firewallRules.length < 5 ? ['Implement comprehensive firewall rules'] : [],
      evidence: `${firewallRules.length} network security rules configured`
    };
  }

  private async checkCardDataEncryption(): Promise<ComplianceCheckResult> {
    // Simulate checking for proper encryption of sensitive data
    const websites = await storage.getWebsites();
    const ecommerceIssues = websites.filter(site => 
      site.securityProfile === 'ecommerce' && !site.sslCertificate
    );
    
    return {
      passed: ecommerceIssues.length === 0,
      score: ecommerceIssues.length === 0 ? 100 : 60,
      issues: ecommerceIssues.length > 0 ? ['E-commerce sites without proper SSL certificates'] : [],
      recommendations: ecommerceIssues.length > 0 ? ['Enable SSL certificates for all e-commerce sites'] : [],
      evidence: `${ecommerceIssues.length} e-commerce sites with encryption issues`
    };
  }

  private async checkAccessControl(): Promise<ComplianceCheckResult> {
    const securityRules = await storage.getSecurityRules();
    const accessRules = securityRules.filter(rule => rule.ruleType === 'access_control');
    
    return {
      passed: accessRules.length >= 3,
      score: Math.min(100, accessRules.length * 25),
      issues: accessRules.length < 3 ? ['Insufficient access control rules'] : [],
      recommendations: accessRules.length < 3 ? ['Implement role-based access controls'] : [],
      evidence: `${accessRules.length} access control rules configured`
    };
  }

  private async checkHIPAAAccessControl(): Promise<ComplianceCheckResult> {
    const websites = await storage.getWebsites();
    const healthcareIssues = websites.filter(site => 
      site.securityProfile === 'healthcare' && site.status !== 'online'
    );
    
    return {
      passed: healthcareIssues.length === 0,
      score: healthcareIssues.length === 0 ? 100 : 75,
      issues: healthcareIssues.length > 0 ? ['Healthcare sites with access control issues'] : [],
      recommendations: healthcareIssues.length > 0 ? ['Review healthcare site security configurations'] : [],
      evidence: `${healthcareIssues.length} healthcare sites with potential issues`
    };
  }

  private async checkAuditControls(): Promise<ComplianceCheckResult> {
    const logs = await storage.getThreatLogs("500" as any);
    const auditLogs = logs.filter(log => log.threatType === 'audit' || log.description?.includes('access'));
    
    return {
      passed: auditLogs.length >= 10,
      score: Math.min(100, auditLogs.length * 5),
      issues: auditLogs.length < 10 ? ['Insufficient audit trail'] : [],
      recommendations: auditLogs.length < 10 ? ['Enable comprehensive audit logging'] : [],
      evidence: `${auditLogs.length} audit events recorded`
    };
  }

  private async checkDataIntegrity(): Promise<ComplianceCheckResult> {
    // Check for data integrity violations
    const logs = await storage.getThreatLogs("200" as any);
    const integrityViolations = logs.filter(log => 
      log.threatType === 'attack' && log.description?.includes('modification')
    );
    
    return {
      passed: integrityViolations.length === 0,
      score: integrityViolations.length === 0 ? 100 : 80,
      issues: integrityViolations.length > 0 ? ['Potential data integrity violations detected'] : [],
      recommendations: integrityViolations.length > 0 ? ['Implement data integrity monitoring'] : [],
      evidence: `${integrityViolations.length} integrity violations found`
    };
  }

  private async checkSOC2Security(): Promise<ComplianceCheckResult> {
    const securityRules = await storage.getSecurityRules();
    const activeRules = securityRules.filter(rule => rule.isActive);
    
    return {
      passed: activeRules.length >= 10,
      score: Math.min(100, activeRules.length * 8),
      issues: activeRules.length < 10 ? ['Insufficient security controls'] : [],
      recommendations: activeRules.length < 10 ? ['Implement additional security rules'] : [],
      evidence: `${activeRules.length} active security rules configured`
    };
  }

  private async checkSystemAvailability(): Promise<ComplianceCheckResult> {
    const websites = await storage.getWebsites();
    const onlineSites = websites.filter(site => site.status === 'online');
    const availabilityScore = websites.length > 0 ? (onlineSites.length / websites.length) * 100 : 100;
    
    return {
      passed: availabilityScore >= 99,
      score: Math.round(availabilityScore),
      issues: availabilityScore < 99 ? ['System availability below acceptable threshold'] : [],
      recommendations: availabilityScore < 99 ? ['Investigate system availability issues'] : [],
      evidence: `${availabilityScore.toFixed(1)}% system availability`
    };
  }

  private async checkMonitoringControls(): Promise<ComplianceCheckResult> {
    const logs = await storage.getThreatLogs("100" as any);
    const recentLogs = logs.filter(log => 
      log.timestamp && log.timestamp.getTime() > Date.now() - 60 * 60 * 1000
    );
    
    return {
      passed: recentLogs.length > 0,
      score: recentLogs.length > 0 ? 100 : 60,
      issues: recentLogs.length === 0 ? ['No recent monitoring events'] : [],
      recommendations: recentLogs.length === 0 ? ['Verify monitoring system functionality'] : [],
      evidence: `${recentLogs.length} monitoring events in last hour`
    };
  }

  async generateComplianceRecommendations(): Promise<string[]> {
    const reports = await this.runComplianceCheck();
    const recommendations: string[] = [];

    for (const report of reports) {
      if (report.overallScore < 80) {
        recommendations.push(`${report.standard}: Overall compliance score is ${report.overallScore}%. Immediate attention required.`);
      }

      if (report.criticalIssues > 0) {
        recommendations.push(`${report.standard}: ${report.criticalIssues} critical compliance issues detected. Address immediately.`);
      }

      // Add specific recommendations from failed checks
      for (const detail of report.details) {
        if (!detail.result.passed && detail.result.recommendations.length > 0) {
          recommendations.push(`${report.standard} - ${detail.rule}: ${detail.result.recommendations[0]}`);
        }
      }
    }

    return recommendations.slice(0, 10); // Return top 10 recommendations
  }

  async scheduleAutomaticCompliance(): Promise<void> {
    // Schedule daily compliance checks
    console.log('Scheduling automatic compliance monitoring...');
    
    // In a real implementation, this would set up cron jobs or scheduled tasks
    // For now, we'll simulate by running checks periodically
    setInterval(async () => {
      console.log('Running scheduled compliance check...');
      await this.runComplianceCheck();
    }, 24 * 60 * 60 * 1000); // Daily
  }
}

export const complianceEngine = new ComplianceEngine();