import type { NextConfig } from "next";

const config: NextConfig = {
  // Keep the project's hand-written AGENTS.md intact on startup.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
