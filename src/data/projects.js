export const projects = [
  {
    id: 1,
    badge: "[BLUE TEAM] · Primary — SOC Analyst",
    category: "Blue Team",
    title: "Home SOC Lab: Wazuh SIEM, Suricata IDS & pfSense",
    description:
      "Built a segmented four-VM defensive monitoring lab integrating Wazuh SIEM, Suricata IDS, pfSense firewall syslog, VirusTotal API enrichment, and automated iptables blocking. Validated end-to-end detection with custom XML and Suricata rules, CVE scanning, and a custom SOC dashboard.",
    tags: ["WAZUH SIEM", "SURICATA IDS", "PFSENSE"],
    thumbnail: "/images/home-soc-lab.jpeg",
    problem:
      "Single-host monitoring lacked network segmentation, packet-level visibility, firewall telemetry, and automated containment. Initial deployment also hit real operational snags: reversed Host-Only/NAT subnet assumptions in VMware, a misrouted Ubuntu default gateway, Windows Firewall blocking inbound ICMP pings, an unquoted PowerShell path and CMD mismatch during agent install, OpenSSH refusing connections, and Windows Security logs failing to surface VMware USB insertions.",
    howFixed:
      "Configured dual-NIC routing across Host-Only (192.168.204.0/24) and NAT (192.168.75.0/24), assigned a static Host-Only IP to Ubuntu while keeping NAT as the default gateway, corrected PowerShell quoting/execution, pivoted USB detection to Microsoft-Windows-DriverFrameworks-UserMode/Operational (Event ID 2003), forwarded Suricata eve.json and pfSense syslog into Wazuh, linked repeated SSH failures to a 300-second firewall-drop active response, added ipset GeoIP filtering, and built a custom SOC dashboard. Standard iptables DROP rules stay silent without explicit logging rules, and the public VirusTotal API enforces a 4 requests/minute limit—both noted transparently.",
    steps: [
      "Inspected live DNS, TCP, TLS, QUIC, and UDP traffic in Wireshark and mapped dual-NIC topology across Ubuntu Wazuh (192.168.204.128), Kali Linux (192.168.204.129), Windows 10 (192.168.204.130), and pfSense CE 2.7.2 (LAN 192.168.204.1, WAN 192.168.75.133).",
      "Deployed Wazuh 4.14.3 (Manager, Indexer, Dashboard), enrolled kali-agent (001) and windows-agent (002), and verified alerting via failed SSH logins (Rule 5710, Level 5, 4 alerts) plus baseline AppArmor denials (Rule 52002, Level 3).",
      "Enabled real-time File Integrity Monitoring on Kali (/etc/week2_test_file, Rules 554/550/553) and Windows (C:\\Windows\\System32 and Startup folder, 600s frequency, report_changes enabled).",
      "Wrote custom Wazuh XML rules (100100 Linux new user, 100101 SSH failed password, 100102 Windows USB insertion) and bound Rule 100101 to local firewall-drop active response (timeout 300), verified in iptables -L -n and active-responses.log.",
      "Deployed Suricata 8.0.3 on Kali's Host-Only interface (af-packet), tuned three custom rules (thresholded Nmap SYN scan, suspicious HTTP content, rate-based ICMP flood), and ingested /var/log/suricata/eve.json into Wazuh as JSON.",
      "Loaded ipset hash:net GeoIP blocklists (China: 8,803, Russia: 11,270, Iran: 1,920 CIDRs) into iptables INPUT DROP rules, tested /etc/hosts domain blocking, and verified pfSense syslog delivery (PFSENSE_TEST_MESSAGE_14) in wazuh-archives-*.",
      "Integrated VirusTotal hash enrichment (Rules 87101 and 87103), mapped alerts to MITRE ATT&CK (T1078, T1548, T1070.004), ran Vulnerability Detection (197 Windows CVEs + 1 Kali High CVE-2025-68616 on weasyprint 62.3 = 198 total: 1 Critical, 154 High, 42 Medium, 1 Low), and built a custom SOC overview dashboard."
    ],
    codeSnippet: {
      title: "Custom Wazuh Detection Rules (local_rules.xml)",
      language: "XML",
      code: `<group name="local,syslog,sshd,windows,">
  <rule id="100100" level="8">
    <if_group>syslog</if_group>
    <match>new user</match>
    <description>Custom: New user account created on Linux system</description>
    <group>account_created,local,</group>
  </rule>
  <rule id="100101" level="6">
    <if_group>sshd</if_group>
    <match>Failed password</match>
    <description>Custom: SSH failed password attempt detected</description>
    <group>authentication_failed,local,</group>
  </rule>
  <rule id="100102" level="7">
    <if_group>windows</if_group>
    <field name="win.system.channel">Microsoft-Windows-DriverFrameworks-UserMode/Operational</field>
    <field name="win.system.eventID">2003</field>
    <description>Custom: USB/device insertion detected on Windows system</description>
    <group>usb_event,local,windows,</group>
  </rule>
</group>`
    },
    screenshotNote: "Crop browser bookmark bars, personal tabs, and host paths before publishing.",
    screenshots: [
      {
        title: "Lab Network Architecture",
        caption: "Four-VM segmented topology linking Wazuh Manager, Suricata IDS, Windows endpoint, and pfSense gateway across Host-Only and NAT networks."
      },
      {
        title: "Custom Wazuh XML Rules",
        caption: "Detection rules for Linux account creation, SSH failed password attempts, and Windows USB device insertion."
      },
      {
        title: "Active Response Enforcement",
        caption: "Temporary iptables DROP entry and active-responses.log confirmation triggered by repeated SSH authentication failures."
      },
      {
        title: "Suricata & Wazuh Unified Alerts",
        caption: "Packet-level IDS detections ingested into the Wazuh dashboard for combined host and network correlation."
      },
      {
        title: "GeoIP Blocklist Verification",
        caption: "Kernel ipset tables populated with country CIDR ranges referenced by iptables INPUT rules."
      },
      {
        title: "Custom SOC Dashboard",
        caption: "Severity breakdown, top rules triggered, top source IPs, and agent event volume."
      }
    ]
  },
  {
    id: 2,
    badge: "[INCIDENT RESPONSE] · Primary — SOC & IR",
    category: "Incident Response",
    title: "Insider Threat IR & Pre-Exfiltration Detection",
    description:
      "Investigated a four-stage insider data theft under NIST SP 800-61 where confidential client data was Base64-encoded via certutil.exe, exfiltrated over HTTP POST, and deleted. Recovered the exact payload and engineered a Level 10 Wazuh rule to alert at the encoding stage before exfiltration.",
    tags: ["WAZUH FIM", "CYBERCHEF", "NIST SP 800-61"],
    thumbnail: "/images/insider-threat.jpeg",
    problem:
      "On monitored endpoint DESKTOP-O8SJ5EQ, a rogue local admin staged Client_Database.txt (57 bytes), obfuscated it using living-off-the-land utility certutil.exe, sent it via HTTP POST to a Netcat listener on port 8080, and wiped C:\\Espionage\\* with Remove-Item. Default settings lacked Event ID 4688 command-line auditing, outbound HTTP DLP, Host-Only network inspection, and a high-severity pre-exfiltration alert.",
    howFixed:
      "Verified that real-time Wazuh FIM (Rules 550 and 553) retained full metadata, admin SID, and cryptographic hashes inside the SIEM index even after endpoint deletion. Stripped certutil certificate wrappers in CyberChef to decode the exact stolen record, documented formal containment/eradication/recovery actions, and authored custom Level 10 Rule 100001 chained on if_sid 550 to flag .b64 creation inside C:\\Espionage—moving detection to the staging step (an estimated ~30–90 seconds ahead of exfiltration).",
    steps: [
      "Reconstructed the two-minute timeline (April 7, 2026, 12:20–12:22 PM UTC+5): file creation (Rule 550), Base64 encoding to system_cache.b64 (Rule 550), exfiltration checksum update (MD5 25f32786cc9dbbc77af97d19ad53ed6d, SHA-256 14fc142301b03ebefcfcb3a1e32c85df5bbbe99a139b5647a6bc0a700ce51864), and Remove-Item cleanup (Rule 553).",
      "Mapped each stage to MITRE ATT&CK Enterprise techniques: T1074 (Data Staged), T1027 (Obfuscated Files or Information), T1048 (Exfiltration Over Alternative Protocol), and T1070 (Indicator Removal on Host).",
      "Removed -----BEGIN CERTIFICATE----- and -----END CERTIFICATE----- wrappers from the intercepted listener capture and decoded the payload in CyberChef (CLIENT: Cyberster | ACCT: 4459 | PW: AdminPassword2026!).",
      "Documented NIST SP 800-61 containment (account disable, network isolation without powering off to preserve RAM, immutable SIEM export), eradication (48-hour log review, persistence/scheduled-task audit), and recovery steps.",
      "Implemented custom Wazuh Rule 100001 (Level 10, tagged T1027) and recommended enabling Event ID 4688, DLP controls, quarterly FIM audits, and WORM log exports within one hour."
    ],
    codeSnippet: {
      title: "Pre-Exfiltration Wazuh Rule (Rule 100001)",
      language: "XML",
      code: `<group name="local,fim,exfiltration">
  <rule id="100001" level="10">
    <if_sid>550</if_sid>
    <field name="file">\\.b64$</field>
    <field name="file">Espionage</field>
    <description>Potential exfil staging: Base64 encoded file created in C:\\Espionage</description>
    <mitre>
      <id>T1027</id>
    </mitre>
  </rule>
</group>`
    },
    screenshots: [
      {
        title: "FIM Pre-Deletion Preservation",
        caption: "SIEM document details showing captured file size (0 → 57 bytes), hashes, and administrator SID retained independently of the endpoint."
      },
      {
        title: "Anti-Forensic Deletion Alert",
        caption: "Real-time deletion record logged after the staging directory was wiped."
      },
      {
        title: "CyberChef Payload Decode",
        caption: "Base64 decoding recipe recovering the exact plaintext client record."
      }
    ]
  },
  {
    id: 3,
    badge: "[MALWARE ANALYSIS] · Primary — Cybersecurity Analyst",
    category: "Malware Analysis",
    title: "Malware Triage & Suricata Rule Engineering",
    description:
      "Performed airgapped static analysis and ANY.RUN sandboxing on two contrasting Windows malware families—Trojan.Bladabindi (RAT) and Win32.Infostealer.Dexter (POS infostealer). Extracted verified host/network IOCs and validated custom Suricata rules via offline PCAP replay.",
    tags: ["STATIC ANALYSIS", "ANY.RUN", "SURICATA"],
    thumbnail: "/images/malware-triage.jpeg",
    problem:
      "Defenders needed repeatable static/dynamic triage and reliable IOCs across two distinct threat models—persistent remote control (hostr.exe) and payment-data theft (win33.exe)—without risking outbound infection or misinterpreting sandbox crashes as clean verdicts.",
    howFixed:
      "Airgapped the Kali analysis VM by disabling NAT (confirming 100% outbound ping loss), locked extracted payloads to read-only (chmod 400), recorded a clean 1.8 MB baseline PCAP, combined static inspection with hash-only VirusTotal checks, and ran both samples in ANY.RUN while transparently separating confirmed artifacts from crash-reporting noise. Both sandbox runs returned \"No threats detected\" due to runtime crashes, so custom Suricata replay rules (sid:100001, sid:100002) were built strictly from confirmed eve.json traffic observed in offline PCAP replay rather than synthetic assumptions.",
    steps: [
      "Confirmed Host-Only isolation, secured payloads (chmod 400), documented SHA-256/MD5 hashes (hostr.exe: 6f201afc797370ac6e33fafec41a794a2eb44c1bfd7d9079e3633ebe7bbb41e1; win33.exe: 4eabb1adc035f035e010c0d0d259c683e18193f509946652ed8aa7c5d92b6a92), and captured baseline_hostonly_kali_days29_30.pcap.",
      "Ran file, exiftool, binwalk, and ASCII vs. UTF-16LE strings—uncovering Bladabindi's internal name mismatch (max.exe), .NET v2.0.50727 markers, embedded gzip blob (0x15CB4), and SoapHttpClientProtocol, alongside Dexter's Base64 index tables, Run-key persistence, injection APIs (CreateRemoteThread, WriteProcessMemory), mutexes (UpdateMutex:, WindowsServiceStabilityMutex), dropped artifact hints (SecureDll.dll, strokes.log), hardcoded IP 151.248.115.107, and URI /w19218317418621031041543/gateway.php.",
      "Verified reputation strictly via VirusTotal hash lookups: 63/71 vendors flagged hostr.exe (trojan.msil/bladabindi) and 64/71 flagged win33.exe (trojan.dexter/poxters).",
      "Executed both binaries in ANY.RUN (Win10 Pro 64-bit), capturing process chains (hostr.exe -> hostr.exe -> werfault.exe with zero dropped files; win33.exe -> iexplore.exe -> WerFault.exe leaving WER, crash dump, and CryptnetUrlCache artifacts) and exporting both session PCAPs.",
      "Authored two custom Suricata signatures and verified live hits in fast.log via offline PCAP replay."
    ],
    codeSnippet: {
      title: "Custom Suricata Signatures (PCAP Replay)",
      language: "Suricata",
      code: `# Detects DNS lookup for www.virustotal.com observed during offline replay.
alert dns any any -> any any (msg:"WEEK5 Custom DNS query for www.virustotal.com"; dns.query; content:"www.virustotal.com"; nocase; sid:100001; rev:1;)

# Detects traffic to resolved IP observed in replay.
alert ip any any -> 34.54.88.138 any (msg:"WEEK5 Custom traffic to resolved VirusTotal IP 34.54.88.138"; sid:100002; rev:1;)`
    },
    screenshots: [
      {
        title: "Airgap & Read-Only Lockdown",
        caption: "Failed outbound ping output and chmod 400 permissions proving isolated offline handling."
      },
      {
        title: "Static Metadata & Binwalk Output",
        caption: "PE32 metadata highlighting the max.exe mismatch, embedded gzip offset, and Base64 tables."
      },
      {
        title: "VirusTotal Hash Reputation",
        caption: "Multi-vendor detection ratios (63/71 and 64/71) without sample uploads."
      },
      {
        title: "ANY.RUN Process Trees",
        caption: "Sandbox execution chains showing hostr.exe crash sequence and win33.exe spawning iexplore.exe."
      },
      {
        title: "Offline PCAP Replay Alerts",
        caption: "fast.log entries confirming both custom Suricata signatures fired against replayed packets."
      }
    ]
  },
  {
    id: 4,
    badge: "[EMAIL SECURITY] · Primary — SOC / Email IR",
    category: "Email Security",
    title: "BEC Impersonation & Super Timeline Investigation",
    description:
      "Determined whether an executive intentionally leaked a confidential spreadsheet (m57biz.xls) or replied to a spoofed impersonation email. Exposed a display-name mismatch inside Outlook PST, corroborated local file execution across Prefetch, LNK, and Registry MRU, and filtered a full-disk Super Timeline down to 8 core events.",
    tags: ["OUTLOOK PST", "AUTOPSY", "EZ TOOLS"],
    thumbnail: "/images/bec.jpeg",
    problem:
      "A sensitive spreadsheet (m57biz.xls, 291,840 bytes) was sent outside the organization. Investigators had to verify whether the CFO knowingly leaked the file or responded to what appeared to be an urgent request from the company President.",
    howFixed:
      "Ingested the split EnCase disk image (nps-2008-jean.E01/.E02) in UTC, parsed outlook.pst, exposed the reply-chain spoofing mismatch (alison@m57.biz display text routing to tuckgorge@gmail.com), corroborated local opening across three independent Windows artifacts, and narrowed the Autopsy Super Timeline to 8 decisive events exported as CSV. External SMTP server logs and Gmail account records would still be needed for final legal attribution—noted openly in the report.",
    steps: [
      "Created the case in Autopsy 4.22.1, locked timezone to (GMT+0:00) UTC, verified image MD5 (78a52b5bac78f4e711607707ac0e3f93), and ran Email Parser, Keyword Search, Recent Activity, and Plaso timeline modules.",
      "Triaged 261 parsed messages in outlook.pst, isolating the July 20, 2008 thread: inbound request (01:22:45 UTC), outbound reply attaching m57biz.xls (01:28:00 UTC) quoting [mailto:tuckgorge@gmail.com], and follow-up message (05:03:40 UTC) asking not to tell anyone.",
      "Parsed m57biz.lnk with LECmd 2026.5.0 (target Desktop\\m57biz.xls, 01:28:03–01:28:04 UTC, serial 744FC21F, machine ID jean-13fbf038a3) and EXCEL.EXE-1C75F8D6.pf with PECmd 2026.5.0 (run count 2, last run 01:27:40 UTC, explicitly referencing M57BIZ.XLS).",
      "Analyzed NTUSER.DAT in Registry Explorer 2026.5.0, confirming RecentDocs\\.xls (01:28:04 UTC) and Office\\9.0\\Excel\\Recent Files (File1 = Desktop\\m57biz.xls, last write 01:28:13 UTC).",
      "Applied a Start Big, Filter Down workflow in the Autopsy Timeline Editor: full disk → July 20, 2008 (2,017 events) → 01:23:45–01:31:15 UTC + keyword m57biz (8 core events), exported to jean_filtered_timeline_0125_0130.csv."
    ],
    screenshotNote: "Skip the case-metadata examiner screenshot since it displays another name.",
    screenshots: [
      {
        title: "Raw Email Spoofing Mismatch",
        caption: "Quoted message text exposing alison@m57.biz [mailto:tuckgorge@gmail.com]."
      },
      {
        title: "Outbound Reply with Attachment",
        caption: "Sent PST message carrying m57biz.xls (291,840 bytes)."
      },
      {
        title: "Excel Prefetch References",
        caption: "PECmd output showing last run (01:27:40 UTC) and M57BIZ.XLS loaded in memory."
      },
      {
        title: "Registry RecentDocs & Excel MRU",
        caption: "NTUSER.DAT entries confirming local opening inside the user profile."
      },
      {
        title: "Filtered Super Timeline",
        caption: "Timeline Editor narrowed to the 8 core m57biz events."
      }
    ]
  },
  {
    id: 5,
    badge: "[FORENSICS] · Supporting — DFIR",
    category: "Forensics",
    supportingLabel: "Supporting Breadth Case Study (Digital Forensics / DFIR)",
    title: "Windows Endpoint DFIR Pipeline",
    description:
      "Executed an end-to-end Windows forensic pipeline spanning FTK Imager E01 acquisition, Autopsy deleted-file carving, automated PowerShell live artifact triage, browser SQLite hashing, and LECmd shortcut correlation across two removable USB drives.",
    tags: ["FTK IMAGER", "AUTOPSY", "PECMD / LECMD"],
    thumbnail: "/images/dfir-pipeline.jpeg",
    problem:
      "Producing defensible endpoint findings required acquiring disk evidence without modifying source state, handling tool timeouts during live Windows collection, verifying file-hiding techniques, and correlating browser activity with removable-media access across separate artifact types.",
    howFixed:
      "Created a hash-verified physical E01 image with Chain of Custody documentation, demonstrated NTFS Alternate Data Streams detection, carved deleted/encrypted files in Autopsy, built a repeatable PowerShell triage script (falling back cleanly to Get-WinEvent when the EvtxECmd download server timed out), hashed Chrome/Firefox/Edge SQLite databases, and correlated 469 Recent Items LNK files into a unified UTC Excel timeline. Documented real limits candidly: software write-blocking (MD5/SHA-1), 32/37 triage checklist items completed (5 pending/environmental gaps such as empty Event 4625 logs and manual thumbcache image export), and noting that LNK shortcuts confirm access rather than copy or upload.",
    steps: [
      "Imaged a test USB drive in FTK Imager (usbimage.E01, MD5 8e2fd532873a5fbd9b04d824773d6d36, SHA-1 c92b1d127d1ed9be32ac390decb051a94f9afb44, no bad blocks), logged Chain of Custody, and demonstrated NTFS Alternate Data Streams (file.txt:hidden.txt surfaced via dir /r).",
      "Processed usbimage.E01 in Autopsy 4.22.1, carving 169 deleted items (including VirtualBox_7_2_6_r172322_Win_exe) and flagging 2 password-protected encrypted ZIP archives.",
      "Executed an automated Administrator PowerShell collector on Windows 10: exported Security.evtx (16,846,848 bytes; 65 Type 2/7 logons, 719 Event 4672, 687 Type 5, 0 Event 1102 log clears), hashed/parsed 130 Prefetch .pf files via PECmd (835 run timestamps; TASKHOSTW.EXE led at 126 runs; 73 path-heuristic flags reviewed as benign OS/Edge paths), copied 10 thumbcache DBs (thumbcache_96.db 3.1 MB), inventoried Edge cache (380 files, 70,899,340 bytes), and logged 5 Recycle Bin $I/$R records.",
      "Generated SHA-256 hashes for Chrome History, Firefox places.sqlite/cookies.sqlite, and Edge History, reviewing URLs and cached assets in DB Browser for SQLite, BrowsingHistoryView, and ChromeCacheView.",
      "Parsed 469 Recent Items LNK files in LECmd, isolating drive D: activity across two USB serials—01B892FC (client_data.txt) and A24E5978 (deleted_test file.txt, evidence_folder, notes.txt, report.txt, this is a forensic test.txt)—and mapped them alongside browser timestamps in a unified UTC Excel timeline."
    ],
    screenshotNote: "Crop personal usernames/paths before publishing.",
    screenshots: [
      {
        title: "FTK Imager Verify Results",
        caption: "Matching MD5 and SHA-1 hashes with no bad blocks."
      },
      {
        title: "Autopsy Carved & Encrypted Items",
        caption: "Deleted item count (169) and flagged password-protected ZIP archives (2)."
      },
      {
        title: "Automated Triage Output Tree",
        caption: "Organized PowerShell directory for event logs, Prefetch CSVs, thumbcache hashes, browser inventory, and Recycle Bin records."
      },
      {
        title: "Filtered Removable-Media LNK CSV",
        caption: "LECmd output tying drive D: paths to the two USB volume serial numbers."
      },
      {
        title: "Unified UTC Timeline",
        caption: "Combined Excel view correlating browser activity and USB shortcut accesses."
      }
    ]
  },
  {
    id: 6,
    badge: "[BLUE TEAM] · Threat Intelligence & Honeypot",
    category: "Blue Team",
    title: "Honeypot Attack Vector Dashboard",
    description:
      "Cyber Threat Intelligence dashboard visualizing real-time RDP (port 3389) attack telemetry from a deliberately exposed Windows 10 VM using Sysmon (ID 3 & 4625), PowerShell log parsing, GeoIP enrichment, and an interactive React-Leaflet world map.",
    tags: ["SYSMON", "POWERSHELL", "REACT-LEAFLET", "GEOIP API"],
    thumbnail: "/images/honeypot-dashboard.jpeg",
    liveUrl: "https://honeypotdashboard.netlify.app",
    problem:
      "Raw Windows Event Logs and exposed RDP (port 3389) brute-force noise on a Windows 10 VM lacked real-time LAN filtering, external-only IP extraction, geolocation enrichment, and a unified Mission Control view without deploying a heavy enterprise SIEM.",
    howFixed:
      "Exposed a Windows 10 VM (Hyper-V / VirtualBox) with weakened RDP (port 3389) credentials in a DMZ/port-forwarded zone, enabled Sysinternals Sysmon Event ID 3 (Network Connection) alongside Security Event ID 4625 (Failed Logon), built a continuous PowerShell parser to filter LAN traffic and write SourceIP/DestinationPort/Timestamp to CSV, enriched attacker IPs via GeoIP API (Country, City, ISP, Lat/Long), and visualized live attacks in React + Tailwind CSS + React-Leaflet.",
    steps: [
      "The Trap (Windows 10 Honeypot): Deployed a Windows 10 VM in a DMZ / port-forwarded zone exposing RDP on Port 3389 with intentionally weakened credentials to attract automated scanners, ransomware actors, and brute-force bots.",
      "Telemetry Collection (Sysmon & Event Logs): Configured Sysinternals Sysmon Event ID 3 (Network Connection) to capture exact attacker source IPs pre-login and Windows Security Event ID 4625 (Failed Logon) to separate simple port scans from active brute-force attempts.",
      "Log Parsing & Data Transformation (PowerShell): Built a custom PowerShell script that continuously polls the Windows Event Log API, filters out internal LAN traffic, and writes SourceIP, DestinationPort, and Timestamp into a structured CSV in real time.",
      "IP Geolocation & Enrichment (GeoIP API): Integrated a third-party GeoIP API (ipgeolocation.io) to query each newly captured attacker IP for Country, City, ISP, and Latitude/Longitude coordinates.",
      "Mission Control Dashboard (React & Leaflet): Built a React.js + Vite + Tailwind CSS frontend with Leaflet / React-Leaflet to plot live attack origins on an interactive world map, stream incoming attacker logs with country flags, and chart top attacking countries and peak attack times."
    ],
    highlights: [
      { label: "Environment", value: "Windows 10 VM (Hyper-V / VirtualBox), DMZ / Port Forwarding (RDP 3389)" },
      { label: "Telemetry", value: "Sysinternals Sysmon (Event ID 3) & Windows Event Viewer (Event ID 4625)" },
      { label: "Pipeline", value: "Custom PowerShell Event Log Poller → CSV Store → GeoIP API (ipgeolocation.io)" },
      { label: "Frontend", value: "React.js, Vite, Tailwind CSS, Leaflet / React-Leaflet" }
    ],
    codeSnippet: {
      title: "Architecture & Telemetry Flow",
      language: "Architecture",
      code: `Attacker (Internet)
       |
       | RDP/Scan (Port 3389)
       v
+-----------------------+
| Windows 10 Honeypot   |
| (Vulnerable VM)       |
+-----------------------+
       |
       | Generates Telemetry
       v
+-----------------------+
| Windows Event Logs    |
| (Sysmon ID 3 & 4625)  |
+-----------------------+
       |
       | PowerShell Script
       v
+-----------------------+
|   Log Parser          |
| (Extracts IP & Port)  |
+-----------------------+
       |
       v
+-----------------------+      +------------------+
|    CSV Data Store     | ---> |    GeoIP API     |
+-----------------------+      +------------------+
       |                                |
       | Enriched with                  | Returns Coords
       | Lat/Long                       | & Country
       v                                v
+--------------------------------------------------+
|               React Dashboard                    |
|          (World Map & Live Stats)                |
+--------------------------------------------------+`
    },
    screenshots: [
      {
        title: "Interactive World Map",
        caption: "React-Leaflet geospatial plot mapping live RDP attacker Latitude/Longitude coordinates."
      },
      {
        title: "Live Attack Log Stream",
        caption: "Real-time feed of incoming external IPs, destination ports, timestamps, and country flags."
      },
      {
        title: "Attack Analytics",
        caption: "Top attacking countries, ISP breakdown, and peak attack-time metrics."
      }
    ]
  }
];
