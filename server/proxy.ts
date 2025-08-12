import { IncomingMessage, ServerResponse } from 'http';
import { URL } from 'url';
import https from 'https';
import http from 'http';
import { storage } from './storage';

export interface ProxyRequest {
  originalUrl: string;
  headers: Record<string, string>;
  method: string;
  body?: string;
  ip: string;
  userAgent: string;
  referer?: string;
}

export interface SecurityAnalysis {
  threatLevel: 'low' | 'medium' | 'high' | 'critical';
  blockedReasons: string[];
  riskScore: number;
  recommendations: string[];
}

class ReverseProxy {
  private rateLimiter = new Map<string, { count: number; resetTime: number }>();
  private suspiciousIPs = new Set<string>();

  async analyzeRequest(req: ProxyRequest): Promise<SecurityAnalysis> {
    const analysis: SecurityAnalysis = {
      threatLevel: 'low',
      blockedReasons: [],
      riskScore: 0,
      recommendations: []
    };

    // SQL Injection detection
    const sqlPatterns = [
      /(\bunion\b.*\bselect\b)|(\bselect\b.*\bunion\b)/i,
      /(\bdrop\b.*\btable\b)|(\bdelete\b.*\bfrom\b)/i,
      /(\binsert\b.*\binto\b.*\bvalues\b)/i,
      /'.*(\sor\s|\sand\s).*'/i,
      /(\bexec\b|\bexecute\b).*\(/i
    ];

    for (const pattern of sqlPatterns) {
      if (pattern.test(req.originalUrl) || pattern.test(req.body || '')) {
        analysis.blockedReasons.push('SQL injection attempt detected');
        analysis.riskScore += 30;
      }
    }

    // XSS detection
    const xssPatterns = [
      /<script[^>]*>.*?<\/script>/gi,
      /javascript:/i,
      /on\w+\s*=/i,
      /<iframe[^>]*>.*?<\/iframe>/gi,
      /eval\s*\(/i
    ];

    for (const pattern of xssPatterns) {
      if (pattern.test(req.originalUrl) || pattern.test(req.body || '')) {
        analysis.blockedReasons.push('Cross-site scripting (XSS) attempt detected');
        analysis.riskScore += 25;
      }
    }

    // Path traversal detection
    const pathTraversalPatterns = [
      /\.\.\//g,
      /\.\.%2F/gi,
      /%2e%2e%2f/gi,
      /\.\.\\/g
    ];

    for (const pattern of pathTraversalPatterns) {
      if (pattern.test(req.originalUrl)) {
        analysis.blockedReasons.push('Path traversal attempt detected');
        analysis.riskScore += 20;
      }
    }

    // Rate limiting check
    const rateLimitExceeded = this.checkRateLimit(req.ip);
    if (rateLimitExceeded) {
      analysis.blockedReasons.push('Rate limit exceeded');
      analysis.riskScore += 15;
    }

    // Suspicious user agent detection
    const suspiciousUA = [
      /sqlmap/i,
      /nikto/i,
      /nessus/i,
      /masscan/i,
      /nmap/i,
      /curl/i,
      /wget/i,
      /python-requests/i
    ];

    for (const pattern of suspiciousUA) {
      if (pattern.test(req.userAgent)) {
        analysis.blockedReasons.push('Suspicious user agent detected');
        analysis.riskScore += 10;
      }
    }

    // Set threat level based on risk score
    if (analysis.riskScore >= 50) {
      analysis.threatLevel = 'critical';
    } else if (analysis.riskScore >= 30) {
      analysis.threatLevel = 'high';
    } else if (analysis.riskScore >= 15) {
      analysis.threatLevel = 'medium';
    }

    // Generate recommendations
    if (analysis.blockedReasons.length > 0) {
      analysis.recommendations.push('Block this request immediately');
      analysis.recommendations.push('Add IP to suspicious list for monitoring');
    }

    return analysis;
  }

  private checkRateLimit(ip: string): boolean {
    const now = Date.now();
    const windowMs = 60000; // 1 minute window
    const maxRequests = 100;

    const record = this.rateLimiter.get(ip);
    if (!record || now > record.resetTime) {
      this.rateLimiter.set(ip, { count: 1, resetTime: now + windowMs });
      return false;
    }

    record.count++;
    if (record.count > maxRequests) {
      this.suspiciousIPs.add(ip);
      return true;
    }

    return false;
  }

  async proxyRequest(req: IncomingMessage, res: ServerResponse, targetUrl: string): Promise<void> {
    const proxyReq: ProxyRequest = {
      originalUrl: req.url || '/',
      headers: req.headers as Record<string, string>,
      method: req.method || 'GET',
      ip: req.socket.remoteAddress || 'unknown',
      userAgent: req.headers['user-agent'] || 'unknown',
      referer: req.headers.referer
    };

    // Collect request body for POST/PUT requests
    if (req.method === 'POST' || req.method === 'PUT') {
      let body = '';
      req.on('data', chunk => {
        body += chunk.toString();
      });
      req.on('end', async () => {
        proxyReq.body = body;
        await this.handleProxyRequest(proxyReq, res, targetUrl);
      });
    } else {
      await this.handleProxyRequest(proxyReq, res, targetUrl);
    }
  }

  private async handleProxyRequest(proxyReq: ProxyRequest, res: ServerResponse, targetUrl: string): Promise<void> {
    try {
      // Analyze the request for security threats
      const analysis = await this.analyzeRequest(proxyReq);

      // Log the threat
      await storage.createThreatLog({
        threatType: analysis.threatLevel === 'low' ? 'info' : 'attack',
        ipAddress: proxyReq.ip,
        description: analysis.blockedReasons.join(', ') || 'Clean request',
        blocked: analysis.blockedReasons.length > 0,
        severity: analysis.threatLevel
      });

      // Block the request if threats detected
      if (analysis.blockedReasons.length > 0) {
        res.writeHead(403, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          error: 'Request blocked by WAF',
          reasons: analysis.blockedReasons,
          threatLevel: analysis.threatLevel
        }));
        return;
      }

      // Forward the request to the origin server
      const url = new URL(targetUrl);
      const options = {
        hostname: url.hostname,
        port: url.port || (url.protocol === 'https:' ? 443 : 80),
        path: proxyReq.originalUrl,
        method: proxyReq.method,
        headers: {
          ...proxyReq.headers,
          'X-Forwarded-For': proxyReq.ip,
          'X-Forwarded-Proto': 'https',
          'X-Real-IP': proxyReq.ip
        }
      };

      const client = url.protocol === 'https:' ? https : http;
      const forwardReq = client.request(options, (forwardRes) => {
        // Add security headers
        res.writeHead(forwardRes.statusCode || 200, {
          ...forwardRes.headers,
          'X-Content-Type-Options': 'nosniff',
          'X-Frame-Options': 'DENY',
          'X-XSS-Protection': '1; mode=block',
          'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
          'Referrer-Policy': 'strict-origin-when-cross-origin'
        });

        forwardRes.pipe(res);
      });

      forwardReq.on('error', (err) => {
        res.writeHead(502, { 'Content-Type': 'text/plain' });
        res.end('Bad Gateway');
      });

      if (proxyReq.body) {
        forwardReq.write(proxyReq.body);
      }
      forwardReq.end();

    } catch (error) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('Internal Server Error');
    }
  }

  getSuspiciousIPs(): string[] {
    return Array.from(this.suspiciousIPs);
  }

  clearSuspiciousIP(ip: string): void {
    this.suspiciousIPs.delete(ip);
  }
}

export const reverseProxy = new ReverseProxy();