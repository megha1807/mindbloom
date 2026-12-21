import React, { useEffect, useState } from "react";

function ServerWakeBanner() {
  const [wakingUp, setWakingUp] = useState(false);

  useEffect(() => {
    const handler = (event) => {
      setWakingUp(Boolean(event.detail?.wakingUp));
    };
    window.addEventListener("mindbloom:server-status", handler);
    return () => window.removeEventListener("mindbloom:server-status", handler);
  }, []);

  if (!wakingUp) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        background: "#eef3e8",
        borderBottom: "1px solid rgba(91, 138, 110, 0.25)",
        color: "#24362c",
        textAlign: "center",
        padding: "10px 16px",
        fontSize: "0.9rem",
        fontWeight: 500,
      }}
    >
      Waking up the server… the first request can take up to 30 to 50 seconds on the free tier.
    </div>
  );
}

export default ServerWakeBanner;
