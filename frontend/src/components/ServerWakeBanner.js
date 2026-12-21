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
        background: "rgba(99, 102, 241, 0.16)",
        borderBottom: "1px solid rgba(99, 102, 241, 0.35)",
        color: "#e0e7ff",
        textAlign: "center",
        padding: "10px 16px",
        fontSize: "0.9rem",
        backdropFilter: "blur(10px)",
      }}
    >
      Waking up the server… the first request can take up to 30–50 seconds on the free tier.
    </div>
  );
}

export default ServerWakeBanner;
