export const MALWARE_FAMILIES = {
  "Banking Trojan": {
    icon: "🏦",
    color: "from-red-600 to-rose-700 text-red-200 border-red-500/30",
    description: "Designed to steal credentials, bypass MFA, and capture SMS OTPs from banking users.",
  },
  "Spyware": {
    icon: "🕵️",
    color: "from-amber-600 to-orange-700 text-amber-200 border-amber-500/30",
    description: "Silently monitors user actions, steals contact lists, tracks locations, or records audio.",
  },
  "Adware": {
    icon: "📺",
    color: "from-blue-600 to-indigo-700 text-blue-200 border-blue-500/30",
    description: "Injects aggressive, persistent, and unwanted advertisements into the user interface.",
  },
  "RAT": {
    icon: "🐀",
    color: "from-purple-600 to-violet-700 text-purple-200 border-purple-500/30",
    description: "Remote Access Trojan allowing full control, screen streaming, and shell access by remote actors.",
  },
  "Dropper": {
    icon: "📦",
    color: "from-zinc-600 to-slate-700 text-zinc-200 border-zinc-500/30",
    description: "Acts as a carrier, unpacking and launching more dangerous second-stage payloads.",
  },
  "Phishing APK": {
    icon: "🎣",
    color: "from-teal-600 to-emerald-700 text-teal-200 border-teal-500/30",
    description: "Uses overlay screens or webviews to mirror real apps and harvest credentials.",
  },
  "Credential Stealer": {
    icon: "🔑",
    color: "from-rose-600 to-red-700 text-rose-200 border-rose-500/30",
    description: "Targeted attack harvesting saved passwords, account databases, or private keys.",
  },
  "Ransomware": {
    icon: "🔒",
    color: "from-red-700 to-red-950 text-red-100 border-red-800/40",
    description: "Encrypts user files, locks screens, and demands payment for access recovery.",
  },
  "Stalkerware": {
    icon: "👣",
    color: "from-yellow-600 to-amber-700 text-yellow-200 border-yellow-500/30",
    description: "Monitors personal data, messages, calls, and location without active consent.",
  },
  "Potentially Unwanted App": {
    icon: "⚠️",
    color: "from-gray-600 to-gray-700 text-gray-200 border-gray-500/30",
    description: "May contain excessive tracking, drain battery, or bypass security standards.",
  },
  "Unknown": {
    icon: "🛡️",
    color: "from-zinc-700 to-zinc-800 text-zinc-300 border-zinc-700",
    description: "No specific malware family detected. Standard code execution behavior.",
  },
};
export type MalwareFamilyName = keyof typeof MALWARE_FAMILIES;
