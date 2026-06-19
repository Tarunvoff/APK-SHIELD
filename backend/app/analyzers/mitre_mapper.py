"""
APKShield AI — MITRE ATT&CK Mobile Mapping Table
Static lookup: finding type → MITRE ATT&CK for Mobile (v14)
No API calls — deterministic and fast.
"""
from typing import Optional
from dataclasses import dataclass


@dataclass
class MitreEntry:
    technique_id: str
    technique: str
    tactic: str
    url: str


# ─── Master MITRE ATT&CK Mobile Mapping ──────────────────────────────────────
MITRE_MAPPING: dict[str, MitreEntry] = {
    # Input Capture / Credential Theft
    "ACCESSIBILITY_SERVICE": MitreEntry("T1417", "Input Capture", "Collection", "https://attack.mitre.org/techniques/T1417/"),
    "ACCESSIBILITY_ABUSE": MitreEntry("T1417", "Input Capture", "Collection", "https://attack.mitre.org/techniques/T1417/"),
    "KEYLOGGER": MitreEntry("T1417", "Input Capture", "Collection", "https://attack.mitre.org/techniques/T1417/"),
    "GUI_INPUT_CAPTURE": MitreEntry("T1417.001", "GUI Input Capture", "Collection", "https://attack.mitre.org/techniques/T1417/001/"),
    "CREDENTIAL_HARVEST": MitreEntry("T1417.001", "GUI Input Capture", "Collection", "https://attack.mitre.org/techniques/T1417/001/"),
    "OVERLAY_ATTACK": MitreEntry("T1417.001", "GUI Input Capture", "Collection", "https://attack.mitre.org/techniques/T1417/001/"),

    # SMS / OTP Interception
    "SMS_INTERCEPTION": MitreEntry("T1412", "Capture SMS Messages", "Collection", "https://attack.mitre.org/techniques/T1412/"),
    "READ_SMS": MitreEntry("T1412", "Capture SMS Messages", "Collection", "https://attack.mitre.org/techniques/T1412/"),
    "SEND_SMS": MitreEntry("T1412", "Capture SMS Messages", "Collection", "https://attack.mitre.org/techniques/T1412/"),
    "OTP_THEFT": MitreEntry("T1412", "Capture SMS Messages", "Collection", "https://attack.mitre.org/techniques/T1412/"),
    "SMS_MANAGER": MitreEntry("T1412", "Capture SMS Messages", "Collection", "https://attack.mitre.org/techniques/T1412/"),

    # Dynamic Code / Payload Loading
    "DYNAMIC_CODE_LOADING": MitreEntry("T1407", "Download New Code at Runtime", "Defense Evasion", "https://attack.mitre.org/techniques/T1407/"),
    "DEX_CLASS_LOADER": MitreEntry("T1407", "Download New Code at Runtime", "Defense Evasion", "https://attack.mitre.org/techniques/T1407/"),
    "PATH_CLASS_LOADER": MitreEntry("T1407", "Download New Code at Runtime", "Defense Evasion", "https://attack.mitre.org/techniques/T1407/"),
    "REFLECTION_API": MitreEntry("T1407", "Download New Code at Runtime", "Defense Evasion", "https://attack.mitre.org/techniques/T1407/"),

    # Location Tracking
    "LOCATION_TRACKING": MitreEntry("T1430", "Location Tracking", "Collection", "https://attack.mitre.org/techniques/T1430/"),
    "ACCESS_FINE_LOCATION": MitreEntry("T1430", "Location Tracking", "Collection", "https://attack.mitre.org/techniques/T1430/"),
    "ACCESS_COARSE_LOCATION": MitreEntry("T1430", "Location Tracking", "Collection", "https://attack.mitre.org/techniques/T1430/"),

    # Obfuscation / Packing
    "PACKER_DETECTED": MitreEntry("T1406", "Obfuscated Files or Information", "Defense Evasion", "https://attack.mitre.org/techniques/T1406/"),
    "OBFUSCATION": MitreEntry("T1406", "Obfuscated Files or Information", "Defense Evasion", "https://attack.mitre.org/techniques/T1406/"),
    "STRING_OBFUSCATION": MitreEntry("T1406", "Obfuscated Files or Information", "Defense Evasion", "https://attack.mitre.org/techniques/T1406/"),
    "BASE64_ENCODED_PAYLOAD": MitreEntry("T1406", "Obfuscated Files or Information", "Defense Evasion", "https://attack.mitre.org/techniques/T1406/"),
    "COMMERCIAL_PROTECTOR": MitreEntry("T1406", "Obfuscated Files or Information", "Defense Evasion", "https://attack.mitre.org/techniques/T1406/"),

    # C2 / Network
    "C2_COMMUNICATION": MitreEntry("T1437", "Application Layer Protocol", "Command and Control", "https://attack.mitre.org/techniques/T1437/"),
    "HARDCODED_URL": MitreEntry("T1437", "Application Layer Protocol", "Command and Control", "https://attack.mitre.org/techniques/T1437/"),
    "HARDCODED_API_KEY": MitreEntry("T1552", "Unsecured Credentials", "Credential Access", "https://attack.mitre.org/techniques/T1552/"),
    "HARDCODED_IP": MitreEntry("T1437", "Application Layer Protocol", "Command and Control", "https://attack.mitre.org/techniques/T1437/"),

    # Anti-Analysis / Defense Evasion
    "ROOT_DETECTION": MitreEntry("T1629", "Impair Defenses", "Defense Evasion", "https://attack.mitre.org/techniques/T1629/"),
    "ANTI_DEBUG": MitreEntry("T1629.001", "Disable or Modify Tools", "Defense Evasion", "https://attack.mitre.org/techniques/T1629/001/"),
    "ANTI_EMULATOR": MitreEntry("T1629", "Impair Defenses", "Defense Evasion", "https://attack.mitre.org/techniques/T1629/"),
    "ANTI_TAMPER": MitreEntry("T1629", "Impair Defenses", "Defense Evasion", "https://attack.mitre.org/techniques/T1629/"),

    # WebView / Drive-by
    "WEBVIEW_INJECTION": MitreEntry("T1456", "Drive-by Compromise", "Initial Access", "https://attack.mitre.org/techniques/T1456/"),
    "WEBVIEW_JAVASCRIPT_INTERFACE": MitreEntry("T1456", "Drive-by Compromise", "Initial Access", "https://attack.mitre.org/techniques/T1456/"),
    "JAVASCRIPT_EXECUTION": MitreEntry("T1456", "Drive-by Compromise", "Initial Access", "https://attack.mitre.org/techniques/T1456/"),

    # Data Exfiltration
    "DATA_EXFILTRATION": MitreEntry("T1646", "Exfiltration Over C2 Channel", "Exfiltration", "https://attack.mitre.org/techniques/T1646/"),
    "FILE_UPLOAD": MitreEntry("T1646", "Exfiltration Over C2 Channel", "Exfiltration", "https://attack.mitre.org/techniques/T1646/"),
    "CONTACT_THEFT": MitreEntry("T1636.003", "Contact List", "Collection", "https://attack.mitre.org/techniques/T1636/003/"),
    "READ_CONTACTS": MitreEntry("T1636.003", "Contact List", "Collection", "https://attack.mitre.org/techniques/T1636/003/"),
    "CALL_LOG_ACCESS": MitreEntry("T1636.002", "Call Log", "Collection", "https://attack.mitre.org/techniques/T1636/002/"),

    # Audio / Camera Spying
    "MICROPHONE_ACCESS": MitreEntry("T1429", "Audio Capture", "Collection", "https://attack.mitre.org/techniques/T1429/"),
    "RECORD_AUDIO": MitreEntry("T1429", "Audio Capture", "Collection", "https://attack.mitre.org/techniques/T1429/"),
    "CAMERA_ACCESS": MitreEntry("T1512", "Video Capture", "Collection", "https://attack.mitre.org/techniques/T1512/"),

    # Persistence / Privilege
    "DEVICE_ADMIN": MitreEntry("T1626", "Abuse Elevation Control Mechanism", "Privilege Escalation", "https://attack.mitre.org/techniques/T1626/"),
    "REQUEST_INSTALL_PACKAGES": MitreEntry("T1474", "Supply Chain Compromise", "Initial Access", "https://attack.mitre.org/techniques/T1474/"),
    "SYSTEM_ALERT_WINDOW": MitreEntry("T1417.001", "GUI Input Capture", "Collection", "https://attack.mitre.org/techniques/T1417/001/"),
    "QUERY_ALL_PACKAGES": MitreEntry("T1418", "Software Discovery", "Discovery", "https://attack.mitre.org/techniques/T1418/"),

    # Cryptographic Weaknesses
    "MD5_USAGE": MitreEntry("T1600", "Weaken Encryption", "Defense Evasion", "https://attack.mitre.org/techniques/T1600/"),
    "SHA1_USAGE": MitreEntry("T1600", "Weaken Encryption", "Defense Evasion", "https://attack.mitre.org/techniques/T1600/"),
    "WEAK_CRYPTO": MitreEntry("T1600", "Weaken Encryption", "Defense Evasion", "https://attack.mitre.org/techniques/T1600/"),
    "HARDCODED_KEY": MitreEntry("T1552", "Unsecured Credentials", "Credential Access", "https://attack.mitre.org/techniques/T1552/"),
    "HARDCODED_IV": MitreEntry("T1552", "Unsecured Credentials", "Credential Access", "https://attack.mitre.org/techniques/T1552/"),

    # Process Execution
    "RUNTIME_EXEC": MitreEntry("T1623", "Command and Scripting Interpreter", "Execution", "https://attack.mitre.org/techniques/T1623/"),
    "PROCESS_BUILDER": MitreEntry("T1623", "Command and Scripting Interpreter", "Execution", "https://attack.mitre.org/techniques/T1623/"),
    "NATIVE_CODE": MitreEntry("T1623", "Command and Scripting Interpreter", "Execution", "https://attack.mitre.org/techniques/T1623/"),

    # Storage / Credential
    "INSECURE_DATA_STORAGE": MitreEntry("T1533", "Data from Local System", "Collection", "https://attack.mitre.org/techniques/T1533/"),
    "CLEARTEXT_CREDENTIALS": MitreEntry("T1552.001", "Credentials In Files", "Credential Access", "https://attack.mitre.org/techniques/T1552/001/"),
    "UNPROTECTED_KEYSTORE": MitreEntry("T1635", "Steal Application Access Token", "Credential Access", "https://attack.mitre.org/techniques/T1635/"),

    # Network Security
    "CLEARTEXT_TRAFFIC": MitreEntry("T1557", "Adversary-in-the-Middle", "Collection", "https://attack.mitre.org/techniques/T1557/"),
    "SSL_PINNING_BYPASS": MitreEntry("T1557", "Adversary-in-the-Middle", "Collection", "https://attack.mitre.org/techniques/T1557/"),
    "CERTIFICATE_VALIDATION_DISABLED": MitreEntry("T1557", "Adversary-in-the-Middle", "Collection", "https://attack.mitre.org/techniques/T1557/"),
}


def get_mitre_for_finding(finding_type: str) -> Optional[MitreEntry]:
    """
    Look up MITRE ATT&CK entry for a given finding type.
    Normalizes the key and tries fuzzy matching.
    """
    normalized = finding_type.upper().replace(" ", "_").replace("-", "_")

    # Direct lookup
    if normalized in MITRE_MAPPING:
        return MITRE_MAPPING[normalized]

    # Fuzzy: check if any known key is a substring
    for key, entry in MITRE_MAPPING.items():
        if key in normalized or normalized in key:
            return entry

    return None


def map_finding_to_mitre(finding_type: str) -> dict:
    """
    Returns MITRE fields dict for a given finding type.
    Returns empty fields if no mapping found.
    """
    entry = get_mitre_for_finding(finding_type)
    if entry:
        return {
            "mitre_id": entry.technique_id,
            "mitre_technique": entry.technique,
            "mitre_tactic": entry.tactic,
        }
    return {"mitre_id": None, "mitre_technique": None, "mitre_tactic": None}
