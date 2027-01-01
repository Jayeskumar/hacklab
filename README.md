# HackLab

Practice cybersecurity with 12 guided rooms and 36 tasks. Start in a simulated Linux terminal, follow a network trace, or investigate a suspicious sign-in. Each task includes a hint and an explanation. Complete a room to earn XP once, for up to 1,000 XP.

![HackLab room browser](./assets/preview.webp)

| Learning path | Rooms | Estimated time |
| --- | --- | --- |
| Cybersecurity 101 | Linux Fundamentals, Networking Basics, Phishing Detection, Access Control | 50 min |
| Web defense | Inside HTTP, Session Cookies, Security Headers, Firewall Rules | 65 min |
| Security analyst | Log Analysis, USB Forensics, Image Metadata, Incident Response | 75 min |

## GitHub Pages

1. Open [Settings → Pages](https://github.com/Jayeskumar/hacklab/settings/pages).
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select **main** and **/ (root)**, then **Save**.
4. When GitHub reports a successful deployment, use **Visit site**. The default project address is `https://jayeskumar.github.io/hacklab/`.

The site uses relative asset URLs and hash routes such as `#room/linux` so direct links work under the project path. No build, API keys, server functions, or external CDNs are required.

## Local development

From the repository directory, run `python3 -m http.server 8080 --bind 127.0.0.1` and open <http://127.0.0.1:8080/>. Use HTTP so the browser can load the JavaScript modules. Run `node --test tests/lab.test.mjs` with Node 22.12 or later to check the curriculum and terminal.

- Edit the paths, scenarios, hints, and answer keys in [rooms.js](rooms.js). Keep existing room IDs and task order stable to preserve progress.
- The terminal in [terminal.js](terminal.js) implements a fixed set of commands over fictional files in memory. Type `help` for the list.
- [app.js](app.js) handles navigation, local progress, filters, and answer checks. [style.css](style.css) handles responsive layouts and artwork.

## Scope and privacy

All case data is fictional. The exercises run in the browser and never launch virtual machines or connect to target systems. Answers and XP are visible to anyone inspecting the client. Use this for practice, not proctored assessment.

Your display name, bookmarks and progress are saved in local storage on this browser. There are no logins, analytics, or cross-device sync. Clearing site data removes them. Use the avatar menu to reset progress while retaining bookmarks.

Geist is bundled under the [SIL Open Font License](assets/Geist-LICENSE.txt). Icons are from [Lucide](assets/Lucide-LICENSE.txt). Pixel artwork was generated for HackLab.
