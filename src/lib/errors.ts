export function getErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  return String(error);
}

export function getDatabaseErrorMessage(error: unknown) {
  const message = getErrorMessage(error);
  const normalized = message.toLowerCase();

  if (normalized.includes("querysrv")) {
    return "MongoDB DNS lookup failed. Atlas SRV resolution is being blocked. Whitelist your IP in Atlas and, if needed, switch to a non-SRV mongodb:// connection string.";
  }

  if (normalized.includes("authentication failed") || normalized.includes("bad auth")) {
    return "MongoDB authentication failed. Recheck the Atlas username and password in .env.local.";
  }

  if (normalized.includes("eacces") || message.includes(":27017")) {
    return "Your current network is blocking outbound access to MongoDB Atlas on port 27017. Use a mobile hotspot, VPN, local MongoDB, or deploy the app to Vercel and connect Atlas there.";
  }

  return message;
}
