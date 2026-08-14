// ─── Knowledge Base ────────────────────────────────────────────────────────
// Static KB articles used for AI context and quick-reference suggestions.

const KNOWLEDGE_BASE = [
  {
    id: "KB001",
    category: "Network",
    title: "Cannot connect to the internet",
    keywords: ["network", "internet", "wifi", "connection", "no internet", "offline"],
    solution: "1. Restart router/modem. 2. Check network adapter settings. 3. Run 'ipconfig /release' then 'ipconfig /renew' in CMD. 4. Disable and re-enable network adapter. 5. Flush DNS: 'ipconfig /flushdns'.",
    severity: "High"
  },
  {
    id: "KB002",
    category: "Network",
    title: "Slow internet / high latency",
    keywords: ["slow", "latency", "speed", "ping", "lag", "bandwidth"],
    solution: "1. Run a speed test. 2. Check for background downloads/updates. 3. Restart router. 4. Connect via ethernet instead of Wi-Fi. 5. Contact ISP if speeds are below plan.",
    severity: "Medium"
  },
  {
    id: "KB003",
    category: "Hardware",
    title: "Computer won't turn on",
    keywords: ["power", "won't start", "not turning on", "dead", "no power", "black screen"],
    solution: "1. Check power cable connections. 2. Try a different power outlet. 3. Hold power button 10s for hard reset. 4. Check if monitor is connected. 5. If laptop, remove battery and hold power 30s, then reconnect.",
    severity: "Critical"
  },
  {
    id: "KB004",
    category: "Hardware",
    title: "Overheating / fan noise",
    keywords: ["hot", "overheat", "fan", "noise", "temperature", "throttle", "slow"],
    solution: "1. Clean dust from vents and fans. 2. Ensure adequate ventilation. 3. Check thermal paste (advanced). 4. Use HWMonitor to check temps. 5. Reduce workload / close heavy apps.",
    severity: "Medium"
  },
  {
    id: "KB005",
    category: "Software",
    title: "Application crashes or freezes",
    keywords: ["crash", "freeze", "not responding", "hang", "app", "application", "closes"],
    solution: "1. Force quit (Task Manager > End Task). 2. Restart application. 3. Update the application. 4. Clear app cache/temp files. 5. Reinstall the application. 6. Check Windows Event Viewer for error logs.",
    severity: "Medium"
  },
  {
    id: "KB006",
    category: "Software",
    title: "Blue Screen of Death (BSOD)",
    keywords: ["bsod", "blue screen", "stop error", "crash", "reboot", "kernel", "dump"],
    solution: "1. Note the error code. 2. Restart and check if it recurs. 3. Run 'sfc /scannow' in admin CMD. 4. Check recently installed drivers/software. 5. Run Windows Memory Diagnostic. 6. Update drivers.",
    severity: "Critical"
  },
  {
    id: "KB007",
    category: "Account",
    title: "Forgot password / cannot login",
    keywords: ["password", "login", "forgot", "locked out", "account", "credentials", "reset"],
    solution: "1. Use 'Forgot Password' link on login page. 2. Contact IT admin for account reset. 3. Check Caps Lock. 4. Try alternate credentials. 5. Check if account is locked (5+ failed attempts).",
    severity: "High"
  },
  {
    id: "KB008",
    category: "Account",
    title: "Multi-factor authentication (MFA) issues",
    keywords: ["mfa", "two factor", "2fa", "authenticator", "otp", "code", "verification"],
    solution: "1. Ensure phone time is synced (auto-sync recommended). 2. Check if authenticator app needs update. 3. Use backup codes if available. 4. Contact IT for MFA reset.",
    severity: "High"
  },
  {
    id: "KB009",
    category: "Email",
    title: "Cannot send or receive emails",
    keywords: ["email", "mail", "outlook", "gmail", "send", "receive", "smtp", "inbox"],
    solution: "1. Check internet connection. 2. Verify email server settings (SMTP/IMAP). 3. Check spam/junk folder. 4. Check mailbox storage quota. 5. Re-enter email password. 6. Restart email client.",
    severity: "High"
  },
  {
    id: "KB010",
    category: "Email",
    title: "Suspected phishing email",
    keywords: ["phishing", "scam", "suspicious", "spam", "malware", "link", "attachment"],
    solution: "1. Do NOT click any links or download attachments. 2. Report to IT security team immediately. 3. Forward email as attachment to security@company.com. 4. Delete from inbox after reporting.",
    severity: "Critical"
  },
  {
    id: "KB011",
    category: "Printer",
    title: "Printer not printing",
    keywords: ["printer", "print", "paper", "jam", "queue", "not printing", "offline"],
    solution: "1. Check printer is powered on and connected. 2. Clear print queue (Services > Print Spooler > Restart). 3. Check for paper jams. 4. Reinstall printer driver. 5. Ensure correct printer is selected as default.",
    severity: "Medium"
  },
  {
    id: "KB012",
    category: "Storage",
    title: "Low disk space",
    keywords: ["disk", "storage", "full", "space", "drive", "C drive", "low space"],
    solution: "1. Run Disk Cleanup (Windows built-in). 2. Empty Recycle Bin. 3. Uninstall unused apps. 4. Move large files to external drive/cloud. 5. Use TreeSize or WinDirStat to identify large files.",
    severity: "Medium"
  },
  {
    id: "KB013",
    category: "Security",
    title: "Virus / malware detected",
    keywords: ["virus", "malware", "ransomware", "infected", "antivirus", "trojan", "spyware"],
    solution: "1. Disconnect from network immediately. 2. Run full antivirus scan. 3. Use Malwarebytes for secondary scan. 4. Contact IT security team. 5. Do NOT pay ransom. 6. Restore from backup if needed.",
    severity: "Critical"
  },
  {
    id: "KB014",
    category: "VPN",
    title: "VPN not connecting",
    keywords: ["vpn", "remote", "connect", "tunnel", "access", "corporate", "work from home"],
    solution: "1. Check internet connection first. 2. Restart VPN client. 3. Try a different VPN server/location. 4. Check credentials. 5. Disable firewall temporarily to test. 6. Reinstall VPN client.",
    severity: "High"
  },
  {
    id: "KB015",
    category: "Software",
    title: "Software installation failure",
    keywords: ["install", "installation", "setup", "error", "failed", "permission", "admin"],
    solution: "1. Run installer as Administrator (right-click > Run as admin). 2. Disable antivirus temporarily. 3. Check disk space. 4. Download fresh copy of installer. 5. Check Windows compatibility mode.",
    severity: "Medium"
  },
  {
    id: "KB016",
    category: "Hardware",
    title: "External device not recognized (USB, etc.)",
    keywords: ["usb", "external", "device", "not recognized", "drive", "peripheral", "detected"],
    solution: "1. Try different USB port. 2. Try device on another computer. 3. Update USB drivers. 4. Check Device Manager for errors. 5. Try a different cable.",
    severity: "Low"
  },
  {
    id: "KB017",
    category: "Performance",
    title: "Computer running very slowly",
    keywords: ["slow", "performance", "lagging", "freezing", "sluggish", "ram", "memory"],
    solution: "1. Restart the computer. 2. Check Task Manager for high CPU/RAM usage. 3. Disable startup programs (msconfig). 4. Run disk cleanup. 5. Check for malware. 6. Upgrade RAM if consistently maxed.",
    severity: "Medium"
  },
  {
    id: "KB018",
    category: "Display",
    title: "Monitor display issues (flickering, no signal)",
    keywords: ["monitor", "display", "flicker", "no signal", "screen", "resolution", "black"],
    solution: "1. Check all cable connections. 2. Try different cable/port. 3. Restart graphics driver (Win+Ctrl+Shift+B). 4. Update GPU drivers. 5. Test monitor on another computer.",
    severity: "Medium"
  },
  {
    id: "KB019",
    category: "Backup",
    title: "Data loss / deleted files",
    keywords: ["deleted", "lost", "data loss", "recovery", "backup", "restore", "missing files"],
    solution: "1. Check Recycle Bin first. 2. Use Ctrl+Z to undo recent deletion. 3. Check backup solutions (OneDrive, backup software). 4. Use Recuva for file recovery. 5. Contact IT for server-side recovery.",
    severity: "Critical"
  },
  {
    id: "KB020",
    category: "Software",
    title: "Browser not loading websites",
    keywords: ["browser", "chrome", "firefox", "edge", "website", "loading", "error", "404", "403"],
    solution: "1. Check internet connection. 2. Clear browser cache and cookies. 3. Disable browser extensions. 4. Try incognito mode. 5. Reset browser settings. 6. Try a different browser.",
    severity: "Medium"
  }
];

/**
 * Search knowledge base for relevant articles based on ticket content.
 * @param {string} text - Ticket title + description combined
 * @param {number} limit - Max articles to return
 * @returns {Array} Matching KB articles
 */
function searchKB(text, limit = 3) {
  if (!text) return [];
  const lower = text.toLowerCase();
  const scored = KNOWLEDGE_BASE.map(article => {
    let score = 0;
    article.keywords.forEach(kw => {
      if (lower.includes(kw)) score += 2;
    });
    if (lower.includes(article.category.toLowerCase())) score += 1;
    if (lower.includes(article.title.toLowerCase())) score += 3;
    return { ...article, score };
  });
  return scored
    .filter(a => a.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/**
 * Get all unique categories from KB
 */
function getKBCategories() {
  return [...new Set(KNOWLEDGE_BASE.map(a => a.category))];
}
