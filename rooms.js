// Each question includes a teaching note, a hint and the reasoning behind the answer.
// These are practice exercises. All answers are intentionally available on the client.
function task(title, lesson, question, answer, hint, why, options) {
  return { title, lesson, question, answer, hint, why, options };
}

export const paths = [
  {
    id: 'foundations',
    name: 'Cybersecurity 101',
    icon: 'terminal',
    description: 'Master the basics of Linux, networking, and online security with hands-on labs.',
    rooms: ['linux', 'networks', 'phishing', 'access'],
  },
  {
    id: 'web',
    name: 'Web defense',
    icon: 'globe',
    description: 'Follow a browser request, protect sessions, and review a web server’s network policy.',
    rooms: ['http', 'cookies', 'headers', 'firewall'],
  },
  {
    id: 'soc',
    name: 'Security analyst',
    icon: 'fingerprint',
    description: 'Investigate alerts, interpret digital evidence, and make a containment decision.',
    rooms: ['logs', 'usb', 'metadata', 'response'],
  },
];

export const rooms = [
  {
    id: 'linux',
    title: 'Linux Fundamentals',
    category: 'Linux',
    level: 'Easy',
    minutes: 15,
    summary: 'Navigate a Linux terminal and find a hidden flag.',
    source: 'Training terminal',
    tasks: [
      task(
        'Find your bearings',
        'A shell takes text commands. Try pwd (print working directory) in this simulated terminal to see where you are. A path starting with / begins at the root of the filesystem.',
        'What is the full path of your current directory?',
        '/home/analyst',
        'Enter pwd, then copy the entire output line, including the first slash.',
        'The shell starts in /home/analyst, the analyst account’s home directory.',
      ),
      task(
        'Explore the files',
        'Use ls to list the directory, then cat followed by a file name to read its contents. Open the briefing to learn where the evidence is kept.',
        'Which directory does the briefing ask you to check?',
        'evidence',
        'Run cat briefing.txt. Enter only the directory name.',
        'The evidence directory holds the material for this case. Use cd evidence to enter it.',
      ),
      task(
        'Capture the flag',
        'A flag is a marker you submit to show you found something. Enter the evidence directory with cd evidence. Files beginning with a dot are hidden from a normal listing. Use ls -a to include them, then cat to read the hidden file.',
        'What is the complete flag, including the braces?',
        'LAB{dot_files}',
        'Inside evidence, enter cat .flag. From home you can use cat evidence/.flag.',
        'A dot hides a file from the default listing. It gives no protection against someone who can read it.',
      ),
    ],
  },
  {
    id: 'networks',
    title: 'Networking Basics',
    category: 'Networking',
    level: 'Easy',
    minutes: 15,
    summary: 'Trace a DNS lookup and follow a connection.',
    source: 'Packet summary · capture 01',
    data: `CLIENT    192.0.2.14
RESOLVER  192.0.2.53

09:11:01  UDP  192.0.2.14:51021 → 192.0.2.53:53
          DNS query: A learn.example
09:11:01  UDP  192.0.2.53:53 → 192.0.2.14:51021
          DNS answer: learn.example A 203.0.113.8
09:11:02  TCP  192.0.2.14:51022 → 203.0.113.8:443
          SYN
09:11:02  TCP  203.0.113.8:443 → 192.0.2.14:51022
          SYN, ACK
09:11:03  TLS  ClientHello: learn.example`,
    tasks: [
      task(
        'Read a DNS answer',
        'The Domain Name System (DNS) turns names into addresses. A DNS A record pairs a name with an IPv4 address. Look for the resolver’s reply.',
        'Which IPv4 address did learn.example resolve to?',
        '203.0.113.8',
        'Look after the A in the DNS answer.',
        'The resolver at 192.0.2.53 returned 203.0.113.8 as the address for this website.',
      ),
      task(
        'Identify the service port',
        'A port identifies a communication endpoint on a host. Each arrow points from a source address and port to a destination. SYN marks the start of a TCP connection.',
        'Which destination port received the first TCP SYN?',
        '443',
        'Read the digits after the colon to the right of the arrow on the first TCP line.',
        '443 is the conventional HTTPS port. The client chose 51022 as its temporary local port.',
      ),
      task(
        'Interpret the handshake',
        'Transport Layer Security (TLS) can protect traffic against eavesdropping and modification. ClientHello is the client’s opening message.',
        'What does this capture establish?',
        'The client started a TLS handshake',
        'The capture ends before the server finishes the handshake.',
        'A ClientHello shows an attempt. To confirm success you would need more of the exchange.',
        ['The site is trustworthy', 'The client started a TLS handshake', 'A file download finished'],
      ),
    ],
  },
  {
    id: 'phishing',
    title: 'Phishing Detection',
    category: 'Blue team',
    level: 'Easy',
    minutes: 10,
    summary: 'Spot the warning signs in a suspicious email.',
    source: 'Mailbox · message 082',
    data: `Company directory
Official domain: northwind.example
IT help desk: help@northwind.example

From: IT Help Desk <help@northwind.example>
Reply-To: verify@quick-mail.example
Subject: Your account expires in 15 minutes!

We need to confirm your details immediately.
Use the link below or your mailbox will close.

[ Keep my mailbox ]
Displayed link: portal.northwind.example
Link preview: https://northwind.example.quick-mail.example/verify`,
    tasks: [
      task(
        'Inspect the sender',
        'A familiar display name can be misleading. The Reply-To header tells your mail app where to send a reply. Compare it to the company directory.',
        'What domain would receive your reply?',
        'quick-mail.example',
        'Read the part after @ in Reply-To.',
        'Replies go to an outside domain. This difference calls for independent verification.',
      ),
      task(
        'Check the destination',
        'Read the host name from the right. In this exercise, the registered domain is the last two labels before the path. A company name can appear inside someone else’s subdomain.',
        'Which registered domain owns the link destination?',
        'quick-mail.example',
        'Use the link preview, then ignore /verify and take the last two labels.',
        'The official name was placed to the left of quick-mail.example. The link leads outside the company.',
      ),
      task(
        'Respond safely',
        'Pressure to act quickly can cause readers to skip checks. Use trusted contact details you already have and preserve useful evidence for investigators.',
        'What is the safest next action?',
        'Report the email and contact IT through the directory',
        'Use a channel that the message cannot control.',
        'Reporting lets the security team check for related messages while you verify the request independently.',
        [
          'Reply to ask whether this is real',
          'Open the link in private browsing',
          'Report the email and contact IT through the directory',
        ],
      ),
    ],
  },
  {
    id: 'access',
    title: 'Access Control',
    category: 'Linux',
    level: 'Easy',
    minutes: 10,
    summary: 'Review Linux permissions and limit file access.',
    source: 'File permission review',
    data: `$ ls -l
-rw-rw-r--  1  ava  audit  284  report.txt
-rw-------  1  ava  audit  120  notes.txt

$ id sam
uid=1012(sam) groups=staff,audit

Policy for report.txt
Owner: read and write
Audit team: read only
Everyone else: no access

Numeric key
read = 4   write = 2   execute = 1`,
    tasks: [
      task(
        'Read the permission string',
        'Skip the first character (the file type). The next three groups of three show owner, group, and other permissions. A dash means a permission is absent.',
        'Who owns report.txt?',
        'ava',
        'The owner is listed before the group name audit.',
        'Ava is the owner. The first rw- grants the owner read and write access.',
      ),
      task(
        'Find excess access',
        'Sam belongs to audit. Check the middle triplet for report.txt. A w allows changes to the file.',
        'Which action can Sam perform that violates the policy?',
        'Write to report.txt',
        'Compare the middle rw- with read only.',
        'Sam inherits write access from the audit group. The final r-- also exposes the report to others.',
        ['Execute report.txt', 'Write to report.txt', 'Read notes.txt'],
      ),
      task(
        'Apply least privilege',
        'Add the numeric values within each triplet. Write one digit for the owner, one for the group, and one for everyone else. Grant only what the policy requires.',
        'Which three-digit mode matches the policy?',
        '640',
        'Read plus write is 4 + 2. Read alone is 4. No access is 0.',
        '640 gives the owner rw-, the audit group r--, and everyone else ---.',
      ),
    ],
  },
  {
    id: 'logs',
    title: 'Log Analysis',
    category: 'Blue team',
    level: 'Medium',
    minutes: 20,
    summary: 'Reconstruct an unusual sign-in from event logs.',
    source: 'Identity provider · UTC',
    data: `08:01  ana   OK     192.0.2.5     device=A
08:04  teo   FAIL   192.0.2.7     device=B
08:05  teo   OK     192.0.2.7     device=B
08:06  ana   FAIL   203.0.113.9   device=X
08:07  ana   FAIL   203.0.113.9   device=X
08:09  ana   FAIL   203.0.113.9   device=X
08:10  ana   OK     203.0.113.9   device=X
08:11  ana   EXPORT 203.0.113.9   device=X

Inventory: ana=A  teo=B
Alert rule: 3 failures then success within 5 minutes
for one user and source IP.`,
    tasks: [
      task(
        'Correlate events',
        'Group records by account and source address, then compare the times. Treat an alert as a lead to investigate.',
        'Which user triggered the alert rule?',
        'ana',
        'Look for three FAIL events followed by OK for the same user and address.',
        'Ana’s three failures and a success span four minutes. Teo has only one failure.',
      ),
      task(
        'Trace the source',
        'Compare successful sign-ins with the inventory. The same user can have multiple sessions, and an IP address alone cannot identify a person.',
        'Which source IP is associated with the unrecognized device?',
        '203.0.113.9',
        'Device X is missing from the inventory.',
        'The sign-in and export share an address and device ID. Check the session record for stronger evidence.',
      ),
      task(
        'Set the investigation window',
        'Review activity after the sign-in. Sensitive actions can change the urgency of an investigation.',
        'At what time did the export occur? Use HH:MM.',
        '08:11',
        'Find the EXPORT line. Times are in UTC.',
        'The export followed one minute after sign-in. Preserve the audit trail and verify the activity with Ana through a trusted channel.',
      ),
    ],
  },
  {
    id: 'firewall',
    title: 'Firewall Rules',
    category: 'Networking',
    level: 'Medium',
    minutes: 20,
    summary: 'Evaluate network traffic against an ordered policy.',
    source: 'Inbound policy · first match wins',
    data: `Destination: web-01
ID  Source          Protocol  Port  Action
10  192.0.2.25      TCP       22    ALLOW
20  any             TCP       22    DENY
30  any             TCP       443   ALLOW
40  any             any       any   DENY

Connection requests
A  192.0.2.25     TCP 22
B  203.0.113.51   TCP 22
C  203.0.113.51   UDP 443
D  203.0.113.51   TCP 443`,
    tasks: [
      task(
        'Follow the rule order',
        'Start at the top. A rule applies only if the source, protocol and port all match. Stop as soon as a rule matches.',
        'Which rule ID handles request A?',
        '10',
        'The first rule names this exact source address.',
        'Rule 10 allows A. The later deny rule never sees it.',
      ),
      task(
        'Distinguish protocols',
        'TCP and UDP can use the same port number for different traffic. Check every column for request C.',
        'Which rule ID handles request C?',
        '40',
        'Rule 30 specifies TCP. C uses UDP.',
        'C reaches the default deny rule. D matches rule 30 because it uses TCP.',
      ),
      task(
        'Review a change',
        'A proposed edit moves rule 20 above rule 10. Evaluate which connection would see a different first match.',
        'Which request would change from allowed to denied?',
        'A',
        'Look for a specific exception that would be hidden by a broader deny.',
        'Request A would hit the broad TCP 22 deny first. Always test exceptions when reordering rules.',
        ['B', 'D', 'A', 'C'],
      ),
    ],
  },
  {
    id: 'http',
    title: 'Inside HTTP',
    category: 'Web security',
    level: 'Easy',
    minutes: 10,
    summary: 'Read an HTTP exchange from request to response.',
    source: 'Browser · network inspector',
    data: `Request 1
GET /profile HTTP/1.1
Host: club.example

Response 1
HTTP/1.1 302 Found
Location: /login
Cache-Control: no-store

Request 2
GET /login HTTP/1.1
Host: club.example

Response 2
HTTP/1.1 200 OK
Content-Type: text/html
Cache-Control: no-store`,
    tasks: [
      task(
        'Read the request',
        'The first line of an HTTP request lists the method, request target and protocol version. The method says what the browser wants to do.',
        'Which method requested the profile?',
        'GET',
        'Read the first word before /profile.',
        'GET asks the server for a representation of a resource.',
      ),
      task(
        'Follow the redirect',
        'A response code in the 300 range can redirect the browser. A 302 response uses the Location header to give a new destination.',
        'Which path did the server redirect the browser to?',
        '/login',
        'Include the leading slash from Location.',
        'The browser followed the redirect with a second GET to /login.',
      ),
      task(
        'Check the result',
        'A 200 response means the requested resource was served successfully. Match it to the right request before drawing conclusions.',
        'What was successfully returned?',
        'The login page',
        'Match Response 2 to Request 2.',
        'Only the login page returned 200. There is no evidence that the browser received the private profile.',
        ['The private profile', 'The login page', 'A password reset link'],
      ),
    ],
  },
  {
    id: 'cookies',
    title: 'Session Cookies',
    category: 'Web security',
    level: 'Medium',
    minutes: 15,
    summary: 'Compare cookie settings with a session policy.',
    source: 'Browser · cookie storage',
    data: `Host: account.example
Name     Secure   HttpOnly   SameSite   Path
session  yes      no         Lax        /
prefs    yes      no         Strict     /
lang     no       no         Lax        /

Session requirements
• Transmit over HTTPS only.
• Prevent page scripts from reading the value.
• Allow normal cross-site top-level GET navigation.
• Withhold on cross-site form POST requests.`,
    tasks: [
      task(
        'Check transport',
        'A cookie lets the browser carry state between requests. Secure restricts transmission to secure connections on this site.',
        'Which cookie lacks the Secure attribute?',
        'lang',
        'Locate the no in the Secure column.',
        'The language preference lacks Secure. The session already meets its transport requirement.',
      ),
      task(
        'Limit script access',
        'HttpOnly prevents a page script from reading a cookie through document.cookie. The browser still includes it in appropriate requests.',
        'Which attribute must be added to session to meet the script requirement?',
        'HttpOnly',
        'Look at the session row’s only no.',
        'HttpOnly limits exposure of the session value. It cannot prevent scripts from triggering requests.',
      ),
      task(
        'Balance navigation and privacy',
        'SameSite controls when cookies accompany cross-site requests. Strict excludes ordinary cross-site entry links, Lax permits top-level safe navigations, and None allows broader use subject to browser rules.',
        'Which explicit SameSite setting meets both navigation requirements?',
        'Lax',
        'An ordinary top-level GET should work, while a cross-site POST should omit the cookie.',
        'Explicit Lax supports the required navigation. Keep server-side request protections in place too.',
        ['Strict', 'Lax', 'None'],
      ),
    ],
  },
  {
    id: 'headers',
    title: 'Security Headers',
    category: 'Web security',
    level: 'Medium',
    minutes: 20,
    summary: 'Audit the browser protections on a private page.',
    source: 'Response · staff.example',
    data: `HTTP/2 200
Content-Type: text/html
Cache-Control: public, max-age=600
Content-Security-Policy: default-src 'self'; frame-ancestors 'self'
X-Content-Type-Options: nosniff

Page: private payroll statement
Policy:
1. No cache may store the statement.
2. No site may embed the page, even staff.example.
3. Disable MIME type sniffing.`,
    tasks: [
      task(
        'Review storage',
        'Cache-Control governs how HTTP caches handle responses. A public response can be stored by shared caches. A private response may still be stored by a browser.',
        'Which Cache-Control value satisfies policy 1?',
        'no-store',
        'Choose the directive that forbids storage even in private caches.',
        'no-store tells compliant caches to avoid storing this response.',
        ['private', 'no-store', 'max-age=60'],
      ),
      task(
        'Control framing',
        'The frame-ancestors directive lists the origins allowed to embed a page. The self keyword includes this page’s own origin.',
        'Which directive would satisfy policy 2?',
        "frame-ancestors 'none'",
        'Remove all allowed ancestors, including the current origin.',
        'Disallowing all ancestors prevents the page being loaded in a frame, including on staff.example.',
        ["frame-ancestors 'self'", 'frame-ancestors *', "frame-ancestors 'none'"],
      ),
      task(
        'Verify content handling',
        'MIME types tell a browser how to interpret a response. X-Content-Type-Options can instruct the browser to respect the declared type.',
        'Which existing value addresses policy 3?',
        'nosniff',
        'Read the last response header.',
        'nosniff tells the browser to enforce MIME checks for scripts and styles. The server still needs to send correct types.',
      ),
    ],
  },
  {
    id: 'response',
    title: 'Incident Response',
    category: 'Blue team',
    level: 'Hard',
    minutes: 25,
    summary: 'Triage an alert and contain a compromised session.',
    source: 'Case 214 · incident timeline (UTC)',
    data: `13:01  sid=14  device=A  user=lee  login
13:02  sid=22  device=Q  user=lee  login
13:03  sid=14  device=A  user=lee  view
13:05  sid=22  device=Q  user=lee  export_started
13:06  Lee confirms A only via verified call
13:07  sid=22  export in progress, bytes unknown

Approved playbook
• Stop active unauthorized transfers immediately.
• Revoke affected sessions. Retain all audit records.
• Check transfer logs before determining exposure.
• Escalate confirmed incidents to the response lead.`,
    tasks: [
      task(
        'Scope the incident',
        'Correlate the verified device with the session IDs. Distinguish actions that share an account but use different sessions.',
        'Which session ID initiated the unauthorized export?',
        '22',
        'Find the export on the device Lee did not recognize. Enter only the number.',
        'Device Q used session 22 for the export. The known device used session 14.',
      ),
      task(
        'Contain the activity',
        'Time matters when data is moving. Follow the approved playbook and preserve evidence for review.',
        'Which action best matches the immediate priority?',
        'Stop the export and revoke session 22',
        'Choose the option that interrupts the active transfer without destroying records.',
        'Stop the unauthorized transfer and revoke the session. Retain evidence and notify the response lead promptly.',
        [
          'Wait for the export to finish',
          'Stop the export and revoke session 22',
          'Delete the account and its history',
        ],
      ),
      task(
        'Report what you know',
        'Separate a confirmed action from the amount of data it exposed. An export start event alone cannot quantify a transfer.',
        'Which status update is supported by the evidence?',
        'Unauthorized export started, volume unconfirmed',
        'There are no byte counts in the timeline.',
        'Check transfer and destination logs to establish scope. Record the uncertainty until those checks are complete.',
        [
          'Unauthorized export started, volume unconfirmed',
          'All files were transferred',
          'No data left the system',
        ],
      ),
    ],
  },
  {
    id: 'usb',
    title: 'USB Forensics',
    category: 'Forensics',
    level: 'Medium',
    minutes: 15,
    summary: 'Correlate removable media and file events.',
    source: 'Workstation 3 · device events (UTC)',
    data: `11:01:00  ATTACH  serial=AE42  volume=E:
11:02:00  ATTACH  serial=BC18  volume=F:
11:03:30  READ    C:/work/roster.csv
11:03:32  CREATE  F:/roster.csv   8412 bytes
11:04:00  DETACH  serial=BC18
11:05:00  DETACH  serial=AE42

Approved media inventory
AE42  Finance  |  DV55  Operations`,
    tasks: [
      task(
        'Map a device',
        'A drive letter can be reassigned when a device reconnects. Associate the letter with the serial number during this time window.',
        'Which device serial was mapped to the destination of the CREATE event?',
        'BC18',
        'Follow the F: volume back to ATTACH.',
        'BC18 was attached as F: during the event. Its serial is absent from the approved list.',
      ),
      task(
        'Build a timeline',
        'The time between attach and detach limits the window in which the device was connected. Use timestamps from the same clock.',
        'How many seconds was BC18 connected?',
        '120',
        'Convert the interval from 11:02:00 to 11:04:00 into seconds.',
        'Two minutes is 120 seconds. The file creation falls inside this window.',
      ),
      task(
        'Assess the evidence',
        'Names and times suggest a relationship. Establishing that two files contain the same data requires a content comparison.',
        'Which finding is directly supported?',
        'A file named roster.csv was created on F:',
        'Avoid claims about exact contents or who used the device.',
        'A creation event records a name and destination. Confirm the contents and operator separately.',
        [
          'A named employee stole data',
          'Both files have identical contents',
          'A file named roster.csv was created on F:',
        ],
      ),
    ],
  },
  {
    id: 'metadata',
    title: 'Image Metadata',
    category: 'Forensics',
    level: 'Medium',
    minutes: 15,
    summary: 'Reconcile photo timestamps and review privacy risks.',
    source: 'Case image · extracted metadata',
    data: `Filename          field-07.jpg
DateTimeOriginal  2026-03-04 00:15:00
OffsetTimeOriginal  +02:00
GPSLatitude       0.0000
GPSLongitude      0.0000
Software          PhotoDesk
FileModifiedUTC   2026-03-04 09:12:00

Sharing policy
Preserve original evidence and remove location
fields from copies before public release.`,
    tasks: [
      task(
        'Read the right clock',
        'The camera may record capture time in DateTimeOriginal. A filesystem modification time can change later when a file is edited or copied.',
        'Which field records the claimed capture time?',
        'DateTimeOriginal',
        'Look for the original date and time, independent of file modification.',
        'DateTimeOriginal is the camera’s recorded time. Metadata can be edited, so corroborate it when timing matters.',
      ),
      task(
        'Normalize to UTC',
        'The offset +02:00 means local time is two hours ahead of UTC. Subtract two hours and check whether the date changes.',
        'What is the UTC capture time? Use YYYY-MM-DD HH:MM.',
        '2026-03-03 22:15',
        'Moving back two hours from 00:15 crosses midnight.',
        'The UTC date is March 3, one day earlier than the camera’s local date.',
      ),
      task(
        'Prepare a public copy',
        'Location fields can reveal private places. Zeroes might be placeholders. Apply the policy consistently and protect the original.',
        'Which workflow follows the policy?',
        'Strip GPS fields from a copy and verify the result',
        'Preserve the source and check the actual metadata of the output.',
        'Keep the original unchanged. Verify that the release copy no longer contains location fields.',
        [
          'Rename the file before release',
          'Strip GPS fields from a copy and verify the result',
          'Remove all metadata from the original',
        ],
      ),
    ],
  },
];

rooms.forEach((room, index) => {
  room.tile = index;
  room.xp = { Easy: 50, Medium: 100, Hard: 150 }[room.level];
});
