import { useEffect, useState } from "react";
import { wafWebSocket } from "@/lib/websocket";
import { DashboardStats } from "@/types/waf";
import type { ThreatLog } from "@shared/schema";

interface WebSocketState {
  connected: boolean;
  stats: DashboardStats | null;
  recentThreats: ThreatLog[];
  lastUpdate: string | null;
}

export function useWebSocket() {
  const [state, setState] = useState<WebSocketState>({
    connected: false,
    stats: null,
    recentThreats: [],
    lastUpdate: null,
  });

  useEffect(() => {
    // Connection status handler
    wafWebSocket.onMessage('connection', (data) => {
      setState(prev => ({ ...prev, connected: data.connected }));
    });

    // Dashboard updates handler
    wafWebSocket.onMessage('dashboard_update', (data) => {
      setState(prev => ({
        ...prev,
        stats: data.stats,
        recentThreats: data.recentThreats || [],
        lastUpdate: data.timestamp,
      }));
    });

    // Error handler
    wafWebSocket.onMessage('error', (data) => {
      console.error('WebSocket error:', data.error);
      setState(prev => ({ ...prev, connected: false }));
    });

    // Connect to WebSocket
    wafWebSocket.connect();

    // Cleanup on unmount
    return () => {
      wafWebSocket.removeHandler('connection');
      wafWebSocket.removeHandler('dashboard_update');
      wafWebSocket.removeHandler('error');
      wafWebSocket.disconnect();
    };
  }, []);

  return {
    connected: state.connected,
    stats: state.stats,
    recentThreats: state.recentThreats,
    lastUpdate: state.lastUpdate,
    sendMessage: wafWebSocket.send.bind(wafWebSocket),
  };
}
