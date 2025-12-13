import type { ConnectionStatus as StatusType } from "../hooks/useWebSocket";

export interface ConnectionStatusProps {
  status: StatusType;
}

const statusConfig = {
  connected: {
    label: "Connected",
    color: "#22c55e",
    backgroundColor: "#dcfce7",
  },
  disconnected: {
    label: "Disconnected",
    color: "#ef4444",
    backgroundColor: "#fee2e2",
  },
  reconnecting: {
    label: "Reconnecting",
    color: "#eab308",
    backgroundColor: "#fef9c3",
  },
} as const;

export function ConnectionStatus({ status }: ConnectionStatusProps) {
  const config = statusConfig[status];

  return (
    <div
      data-testid="connection-status"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "8px",
        padding: "6px 12px",
        borderRadius: "6px",
        fontSize: "14px",
        fontWeight: 500,
        backgroundColor: config.backgroundColor,
        color: config.color,
        border: `1px solid ${config.color}33`,
      }}
    >
      <div
        style={{
          width: "8px",
          height: "8px",
          borderRadius: "50%",
          backgroundColor: config.color,
          animation: status === "reconnecting" ? "pulse 2s infinite" : "none",
        }}
      />
      <span>{config.label}</span>
      <style>{`
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }
      `}</style>
    </div>
  );
}
