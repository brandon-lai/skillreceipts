export const SITE_NAME = "Skill Receipts"
export const SITE_DESCRIPTION =
  "An open benchmark that tests whether popular AI agent skills do what their READMEs claim, with error bars, cost and a plain verdict per claim."

export const SITE_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000"

export const REPO_URL = "https://github.com/brandon-lai/skillreceipts"

/** The date this build's simulated dataset was generated from SIM_SEED; shown on the changelog. */
export const LAUNCHED = "2026-12-01"
