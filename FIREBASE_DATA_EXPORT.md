# GDG VCET — Complete Firebase Data Export

**Export Date:** 2026-11-20T16:36:41.221Z
**Firebase Project ID:** `gdgoc-vcet`

## 1. Cloud Firestore: Events Collection

### Dev to Cloud: Zero to Hero (`dev-to-cloud`)

- **Status:** Registration Open
- **Dates:** 2026-12-01 to 2026-12-04T15:00:00+05:30
- **Location:** Vidyavardhini's College of Engineering and Technology, Vasai (Seminar Hall)
- **Format:** in-person
- **Capacity:** 135 seats
- **Current Registered Count (Live Firestore Counter):** **129**
- **Price Note:** Free event (Registration required)
- **Created At:** 2026-11-14T03:30:09.148Z
- **Updated At:** 2026-11-20T14:48:31.021Z

#### Workshop Structure & Highlights

- **Headline:** Dev to Cloud: Zero to Hero
- **Subheading:** A four-day intensive, hands-on workshop series organized by Google Developer Groups on Campus VCET. Take your application from local code to a smart, containerized, serverless AI agent deployed on Google Cloud.
- **Badge:** GDG VCET Flagship Hands-on Series · Dec 1–4, 2026

##### Learning Objectives (6)

1. **Fullstack Architecture & Core Experience** (blue): Connect client UI, backend REST endpoints, and database storage for an AI-ready campus notes and events assistant.
1. **Retrieval-Augmented Generation (RAG)** (green): Embed unstructured campus documents and synthesize trustworthy answers with verbatim source references.
1. **Autonomous Tool-Using AI Agents** (green): Equip agents with real action tools like search_notes, list_events, and set_reminder using Google ADK or LangGraph.
1. **Serverless Containerization on Cloud Run** (yellow): Write production-grade Dockerfiles, deploy microservices to Google Cloud Run, and scale to zero during idle periods.
1. **Production Secrets & Spend Governance** (yellow): Store API keys in Google Cloud Secret Manager and implement budget alerts and instance limits to eliminate surprise costs.
1. **Security Hardening & Live Demo Audits** (red): Verify input sanitization, prompt-injection defense, rate-limiting, and error handling before shipping live to users.

##### Agenda Sessions (20)

| Day | Time | Track | Title | Description |
|---|---|---|---|---|
| Day 1 | 10:00 AM – 10:30 AM | Senior Primer | **Concept Primer: Anatomy of Modern Web Applications** | Deconstructing frontend, REST APIs, and databases. How requests flow end-to-end, REST conventions, and how to structure data models for AI agents. |
| Day 1 | 10:30 AM – 11:30 AM | Guided Build | **Guided Build: Workspace Setup & Core Screens** | Clone starter repo, install dependencies, run locally, and construct the chat panel, file upload form, and notes view. |
| Day 1 | 11:30 AM – 11:40 AM | Break | **Mid-Session Refreshment Break** | Quick coffee and networking break. |
| Day 1 | 11:40 AM – 12:50 PM | Hands-on Lab | **Hands-on Lab: Feature Implementation & Agent Documents Table** | Build notes search, event filter queries, and create the documents table and upload endpoint that the AI agent will consume on Day 2. |
| Day 1 | 12:50 PM – 01:10 PM | Checkpoint | **Day 1 Checkpoint & Day 2 Preview** | Commit changes to Git, push day1-complete branch to GitHub, verify running local application with mentors, and preview AI concepts. |
| Day 2 | 10:00 AM – 10:30 AM | Senior Primer | **Concept Primer: LLMs, Embeddings, RAG & Autonomous Agents** | How large language models work, dense embeddings vs keyword search, vector distance metrics, agent tool dispatching, and safety guardrails. |
| Day 2 | 10:30 AM – 11:30 AM | Guided Build | **Guided Build: Firestore Vector Store & Tool-Calling Agent** | Ingest campus notices and FAQs into vector storage, implement Grounded RAG with citations, and bind actions (search_notes, list_events, set_reminder). |
| Day 2 | 11:30 AM – 11:40 AM | Break | **Mid-Session Refreshment Break** | Quick break and lab synchronization. |
| Day 2 | 11:40 AM – 12:50 PM | Hands-on Lab | **Hands-on Lab: Custom Agent Tools & Prompt-Injection Evals** | Add a custom tool, write 10-15 test evaluation queries, benchmark answer quality, and run prompt-injection attacks to test safety guardrails. |
| Day 2 | 12:50 PM – 01:10 PM | Checkpoint | **Day 2 Checkpoint & Stretch Preview** | Live demo answering queries with citations and executing tool actions. Preview Day 3 Cloud deployment and explore local Gemma/Ollama stretch goals. |
| Day 3 | 10:00 AM – 10:30 AM | Senior Primer | **Concept Primer: Containers, Serverless & Production CI/CD** | Containers vs virtual machines, why serverless scales to zero, IAM least privilege, why secrets never go into Git, and continuous delivery flows. |
| Day 3 | 10:30 AM – 11:30 AM | Guided Build | **Guided Build: Multi-Stage Dockerfile & Cloud Run Deployment** | Write minimal multi-stage Dockerfiles, configure GCP project, establish budget alerts, deploy to Google Cloud Run, and mount Secret Manager keys. |
| Day 3 | 11:30 AM – 11:40 AM | Break | **Mid-Session Refreshment Break** | Quick break and deployment check. |
| Day 3 | 11:40 AM – 12:50 PM | Hands-on Lab | **Hands-on Lab: GitHub Actions CI/CD & Production Vector Store** | Configure automated redeployments on push, connect hosted Firestore vector database in production, inspect Cloud Logging, and test revision rollback. |
| Day 3 | 12:50 PM – 01:10 PM | Checkpoint | **Day 3 Checkpoint: Live Public URLs Verification** | Live check of each attendee's public Cloud Run URL and /health endpoint. Preview Day 4 production audit. |
| Day 4 | 10:00 AM – 10:30 AM | Security Briefing | **Briefing: What AI Agents & Rapid Prototypes Miss** | Reviewing the 13-point audit checklist: secret leakage, prompt injection vulnerabilities, rate limits, token quotas, CORS headers, and error masking. |
| Day 4 | 10:30 AM – 11:30 AM | Hands-on Audit | **Hands-on Audit: Checklist Execution & Refactoring** | Audit the agent-built app against the checklist, compare against the reviewed reference architecture, and patch security and reliability gaps. |
| Day 4 | 11:30 AM – 11:40 AM | Break | **Mid-Session Refreshment Break** | Quick break before final demo showcase. |
| Day 4 | 11:40 AM – 12:50 PM | Live Showcase | **Project Showcase & Live Peer Demos** | Attendees demonstrate their live, cloud-deployed campus assistants answering from campus notes and executing tool commands. |
| Day 4 | 12:50 PM – 01:20 PM | Ceremony & Awards | **Closing Ceremony & Certification for Working Deployments** | Official GDG on Campus VCET Certificates of Completion distributed for verified working deployments, plus flagship hackathon preview. |

##### Sponsors & Partners (3)

- **Google Developer Groups** (TITLE · Global Community): Global community program providing student developers with official learning pathways, technology tools, and mentorship.
- **Google Cloud** (GOLD · Cloud Infrastructure): Supporting serverless Cloud Run infrastructure, developer tools, and Secret Manager access for attendee deployments.
- **VCET Vasai** (PLATFORM · Host Institution): Vidyavardhini's College of Engineering and Technology, hosting workshop venue, seminar halls, and high-speed computer labs.

##### Frequently Asked Questions (6)

- **Q: What will we build during the 4 days?**
  *A: You will build an AI-powered Campus Notes and Events Assistant from scratch. Day 1 sets up the fullstack application; Day 2 integrates RAG and autonomous tools; Day 3 deploys to Google Cloud Run with CI/CD; and Day 4 audits, hardens, and demos the working app.*
- **Q: What happens if I get stuck or miss a step?**
  *A: Every single day has dedicated starter branches (day1-start, day2-start, day3-start, day3-complete). You can switch branches anytime to catch up, and roving floor mentors from the Web, AI, and Cloud teams are always on hand to assist.*
- **Q: Is this workshop free to attend?**
  *A: Yes! Dev to Cloud: Zero to Hero is 100% free for all selected participants, organized by GDG on Campus VCET with hands-on mentoring.*
- **Q: What are the daily timings?**
  *A: Each session runs from 10:00 AM IST for approximately 3 hours 10 minutes to 4 hours per day (Dec 1 to Dec 4, 2026), structured with concept primers, guided builds, hands-on lab sprints, and daily verification checkpoints.*
- **Q: Who receives a Certificate of Completion?**
  *A: Certificates are awarded to attendees who complete all 4 days and demonstrate a working, audited deployment during the Day 4 showcase.*
- **Q: What if I cannot set up a personal Google Cloud account?**
  *A: No problem! We provide access to a shared organizer project environment with sandboxed credentials and Google Cloud Shell so that no student is blocked.*

## 2. Cloud Firestore Collections & Security Rules Access Status

| Collection | Access Status | Document Count / Details |
|---|---|---|
| `events` | Accessible | 1 document(s) |
| `registrations` | Restricted (Server SDK Only) | Blocked by firestore.rules: "match /registrations/{docId} { allow read, write: if false; }" |
| `email_logs` | Restricted (Server SDK Only) | Blocked by firestore.rules: "match /email_logs/{docId} { allow read, write: if false; }" |
| `audit_logs` | Restricted (Server SDK Only) | Blocked by firestore.rules: "match /audit_logs/{docId} { allow read, write: if false; }" |
| `users` | Restricted (Server SDK Only) | Blocked by firestore.rules: "match /users/{docId} { allow read, write: if false; }" |
| `certificates` | Restricted (Server SDK Only) | Blocked by firestore.rules: "match /certificates/{docId} { allow read, write: if false; }" |

## 3. Local Dual-Engine Mirror: Registrations (127 Participants)

The application uses a dual-engine architecture: when server-side Firebase Admin credentials are not locally injected, registrations synchronize to the local SQLite mirror.

| Ref ID | Full Name | Email | College | Department | Year | Status | Checked In |
|---|---|---|---|---|---|---|---|
| `GDG-VCET-2025-0842` | Atharva Joshi | atharva.joshi@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Computer Engg | 3rd Year | confirmed | No |
| `GDG-VCET-2025-0843` | Pooja Sharma | pooja.sharma@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Information Tech | 4th Year | confirmed | Yes |
| `GDG-VCET-2025-0844` | Rahul Tiwari | rahul.tiwari@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | AI & Data Science | 2nd Year | confirmed | Yes |
| `GDG-VCET-2025-0845` | Aniket Kulkarni | aniket.kulkarni@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Electronics & Telecomm | 3rd Year | confirmed | No |
| `GDG-VCET-2025-0005` | Student Developer #5 | student5@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Computer Engg | 2nd Year | confirmed | Yes |
| `GDG-VCET-2025-0006` | Student Developer #6 | student6@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Information Tech | 3rd Year | confirmed | Yes |
| `GDG-VCET-2025-0007` | Student Developer #7 | student7@vcet.edu.in | Thakur College of Engineering | AI & Data Science | 4th Year | confirmed | Yes |
| `GDG-VCET-2025-0008` | Student Developer #8 | student8@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Electronics & Telecomm | 1st Year | confirmed | Yes |
| `GDG-VCET-2025-0009` | Student Developer #9 | student9@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Other Engineering | 2nd Year | confirmed | Yes |
| `GDG-VCET-2025-0010` | Student Developer #10 | student10@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Computer Engg | 3rd Year | confirmed | Yes |
| `GDG-VCET-2025-0011` | Student Developer #11 | student11@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Information Tech | 4th Year | confirmed | Yes |
| `GDG-VCET-2025-0012` | Student Developer #12 | student12@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | AI & Data Science | 1st Year | confirmed | Yes |
| `GDG-VCET-2025-0013` | Student Developer #13 | student13@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Electronics & Telecomm | 2nd Year | confirmed | Yes |
| `GDG-VCET-2025-0014` | Student Developer #14 | student14@vcet.edu.in | Thakur College of Engineering | Other Engineering | 3rd Year | confirmed | Yes |
| `GDG-VCET-2025-0015` | Student Developer #15 | student15@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Computer Engg | 4th Year | confirmed | Yes |
| `GDG-VCET-2025-0016` | Student Developer #16 | student16@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Information Tech | 1st Year | confirmed | Yes |
| `GDG-VCET-2025-0017` | Student Developer #17 | student17@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | AI & Data Science | 2nd Year | confirmed | Yes |
| `GDG-VCET-2025-0018` | Student Developer #18 | student18@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Electronics & Telecomm | 3rd Year | confirmed | Yes |
| `GDG-VCET-2025-0019` | Student Developer #19 | student19@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Other Engineering | 4th Year | confirmed | No |
| `GDG-VCET-2025-0020` | Student Developer #20 | student20@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Computer Engg | 1st Year | confirmed | No |
| `GDG-VCET-2025-0021` | Student Developer #21 | student21@vcet.edu.in | Thakur College of Engineering | Information Tech | 2nd Year | confirmed | No |
| `GDG-VCET-2025-0022` | Student Developer #22 | student22@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | AI & Data Science | 3rd Year | confirmed | No |
| `GDG-VCET-2025-0023` | Student Developer #23 | student23@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Electronics & Telecomm | 4th Year | confirmed | No |
| `GDG-VCET-2025-0024` | Student Developer #24 | student24@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Other Engineering | 1st Year | confirmed | No |
| `GDG-VCET-2025-0025` | Student Developer #25 | student25@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Computer Engg | 2nd Year | confirmed | No |
| `GDG-VCET-2025-0026` | Student Developer #26 | student26@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Information Tech | 3rd Year | confirmed | No |
| `GDG-VCET-2025-0027` | Student Developer #27 | student27@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | AI & Data Science | 4th Year | confirmed | No |
| `GDG-VCET-2025-0028` | Student Developer #28 | student28@vcet.edu.in | Thakur College of Engineering | Electronics & Telecomm | 1st Year | confirmed | No |
| `GDG-VCET-2025-0029` | Student Developer #29 | student29@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Other Engineering | 2nd Year | confirmed | No |
| `GDG-VCET-2025-0030` | Student Developer #30 | student30@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Computer Engg | 3rd Year | confirmed | No |
| `GDG-VCET-2025-0031` | Student Developer #31 | student31@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Information Tech | 4th Year | confirmed | No |
| `GDG-VCET-2025-0032` | Student Developer #32 | student32@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | AI & Data Science | 1st Year | confirmed | No |
| `GDG-VCET-2025-0033` | Student Developer #33 | student33@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Electronics & Telecomm | 2nd Year | confirmed | No |
| `GDG-VCET-2025-0034` | Student Developer #34 | student34@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Other Engineering | 3rd Year | confirmed | No |
| `GDG-VCET-2025-0035` | Student Developer #35 | student35@vcet.edu.in | Thakur College of Engineering | Computer Engg | 4th Year | confirmed | No |
| `GDG-VCET-2025-0036` | Student Developer #36 | student36@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Information Tech | 1st Year | confirmed | No |
| `GDG-VCET-2025-0037` | Student Developer #37 | student37@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | AI & Data Science | 2nd Year | confirmed | No |
| `GDG-VCET-2025-0038` | Student Developer #38 | student38@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Electronics & Telecomm | 3rd Year | confirmed | No |
| `GDG-VCET-2025-0039` | Student Developer #39 | student39@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Other Engineering | 4th Year | confirmed | No |
| `GDG-VCET-2025-0040` | Student Developer #40 | student40@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Computer Engg | 1st Year | confirmed | No |
| `GDG-VCET-2025-0041` | Student Developer #41 | student41@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Information Tech | 2nd Year | confirmed | No |
| `GDG-VCET-2025-0042` | Student Developer #42 | student42@vcet.edu.in | Thakur College of Engineering | AI & Data Science | 3rd Year | confirmed | No |
| `GDG-VCET-2025-0043` | Student Developer #43 | student43@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Electronics & Telecomm | 4th Year | confirmed | No |
| `GDG-VCET-2025-0044` | Student Developer #44 | student44@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Other Engineering | 1st Year | confirmed | No |
| `GDG-VCET-2025-0045` | Student Developer #45 | student45@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Computer Engg | 2nd Year | confirmed | No |
| `GDG-VCET-2025-0046` | Student Developer #46 | student46@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Information Tech | 3rd Year | confirmed | No |
| `GDG-VCET-2025-0047` | Student Developer #47 | student47@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | AI & Data Science | 4th Year | confirmed | No |
| `GDG-VCET-2025-0048` | Student Developer #48 | student48@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Electronics & Telecomm | 1st Year | confirmed | No |
| `GDG-VCET-2025-0049` | Student Developer #49 | student49@vcet.edu.in | Thakur College of Engineering | Other Engineering | 2nd Year | confirmed | No |
| `GDG-VCET-2025-0050` | Student Developer #50 | student50@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Computer Engg | 3rd Year | confirmed | No |
| `GDG-VCET-2025-0051` | Student Developer #51 | student51@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Information Tech | 4th Year | confirmed | No |
| `GDG-VCET-2025-0052` | Student Developer #52 | student52@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | AI & Data Science | 1st Year | confirmed | No |
| `GDG-VCET-2025-0053` | Student Developer #53 | student53@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Electronics & Telecomm | 2nd Year | confirmed | No |
| `GDG-VCET-2025-0054` | Student Developer #54 | student54@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Other Engineering | 3rd Year | confirmed | No |
| `GDG-VCET-2025-0055` | Student Developer #55 | student55@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Computer Engg | 4th Year | confirmed | No |
| `GDG-VCET-2025-0056` | Student Developer #56 | student56@vcet.edu.in | Thakur College of Engineering | Information Tech | 1st Year | confirmed | No |
| `GDG-VCET-2025-0057` | Student Developer #57 | student57@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | AI & Data Science | 2nd Year | confirmed | No |
| `GDG-VCET-2025-0058` | Student Developer #58 | student58@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Electronics & Telecomm | 3rd Year | confirmed | No |
| `GDG-VCET-2025-0059` | Student Developer #59 | student59@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Other Engineering | 4th Year | confirmed | No |
| `GDG-VCET-2025-0060` | Student Developer #60 | student60@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Computer Engg | 1st Year | confirmed | No |
| `GDG-VCET-2025-0061` | Student Developer #61 | student61@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Information Tech | 2nd Year | confirmed | No |
| `GDG-VCET-2025-0062` | Student Developer #62 | student62@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | AI & Data Science | 3rd Year | confirmed | No |
| `GDG-VCET-2025-0063` | Student Developer #63 | student63@vcet.edu.in | Thakur College of Engineering | Electronics & Telecomm | 4th Year | confirmed | No |
| `GDG-VCET-2025-0064` | Student Developer #64 | student64@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Other Engineering | 1st Year | confirmed | No |
| `GDG-VCET-2025-0065` | Student Developer #65 | student65@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Computer Engg | 2nd Year | confirmed | No |
| `GDG-VCET-2025-0066` | Student Developer #66 | student66@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Information Tech | 3rd Year | confirmed | No |
| `GDG-VCET-2025-0067` | Student Developer #67 | student67@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | AI & Data Science | 4th Year | confirmed | No |
| `GDG-VCET-2025-0068` | Student Developer #68 | student68@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Electronics & Telecomm | 1st Year | confirmed | No |
| `GDG-VCET-2025-0069` | Student Developer #69 | student69@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Other Engineering | 2nd Year | confirmed | No |
| `GDG-VCET-2025-0070` | Student Developer #70 | student70@vcet.edu.in | Thakur College of Engineering | Computer Engg | 3rd Year | confirmed | No |
| `GDG-VCET-2025-0071` | Student Developer #71 | student71@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Information Tech | 4th Year | confirmed | No |
| `GDG-VCET-2025-0072` | Student Developer #72 | student72@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | AI & Data Science | 1st Year | confirmed | No |
| `GDG-VCET-2025-0073` | Student Developer #73 | student73@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Electronics & Telecomm | 2nd Year | confirmed | No |
| `GDG-VCET-2025-0074` | Student Developer #74 | student74@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Other Engineering | 3rd Year | confirmed | No |
| `GDG-VCET-2025-0075` | Student Developer #75 | student75@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Computer Engg | 4th Year | confirmed | No |
| `GDG-VCET-2025-0076` | Student Developer #76 | student76@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Information Tech | 1st Year | confirmed | No |
| `GDG-VCET-2025-0077` | Student Developer #77 | student77@vcet.edu.in | Thakur College of Engineering | AI & Data Science | 2nd Year | confirmed | No |
| `GDG-VCET-2025-0078` | Student Developer #78 | student78@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Electronics & Telecomm | 3rd Year | confirmed | No |
| `GDG-VCET-2025-0079` | Student Developer #79 | student79@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Other Engineering | 4th Year | confirmed | No |
| `GDG-VCET-2025-0080` | Student Developer #80 | student80@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Computer Engg | 1st Year | confirmed | No |
| `GDG-VCET-2025-0081` | Student Developer #81 | student81@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Information Tech | 2nd Year | confirmed | No |
| `GDG-VCET-2025-0082` | Student Developer #82 | student82@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | AI & Data Science | 3rd Year | confirmed | No |
| `GDG-VCET-2025-0083` | Student Developer #83 | student83@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Electronics & Telecomm | 4th Year | confirmed | No |
| `GDG-VCET-2025-0084` | Student Developer #84 | student84@vcet.edu.in | Thakur College of Engineering | Other Engineering | 1st Year | confirmed | No |
| `GDG-VCET-2025-0085` | Student Developer #85 | student85@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Computer Engg | 2nd Year | confirmed | No |
| `GDG-VCET-2025-0086` | Student Developer #86 | student86@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Information Tech | 3rd Year | confirmed | No |
| `GDG-VCET-2025-0087` | Student Developer #87 | student87@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | AI & Data Science | 4th Year | confirmed | No |
| `GDG-VCET-2025-0088` | Student Developer #88 | student88@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Electronics & Telecomm | 1st Year | confirmed | No |
| `GDG-VCET-2025-0089` | Student Developer #89 | student89@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Other Engineering | 2nd Year | confirmed | No |
| `GDG-VCET-2025-0090` | Student Developer #90 | student90@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Computer Engg | 3rd Year | confirmed | No |
| `GDG-VCET-2025-0091` | Student Developer #91 | student91@vcet.edu.in | Thakur College of Engineering | Information Tech | 4th Year | confirmed | No |
| `GDG-VCET-2025-0092` | Student Developer #92 | student92@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | AI & Data Science | 1st Year | confirmed | No |
| `GDG-VCET-2025-0093` | Student Developer #93 | student93@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Electronics & Telecomm | 2nd Year | confirmed | No |
| `GDG-VCET-2025-0094` | Student Developer #94 | student94@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Other Engineering | 3rd Year | confirmed | No |
| `GDG-VCET-2025-0095` | Student Developer #95 | student95@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Computer Engg | 4th Year | confirmed | No |
| `GDG-VCET-2025-0096` | Student Developer #96 | student96@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Information Tech | 1st Year | confirmed | No |
| `GDG-VCET-2025-0097` | Student Developer #97 | student97@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | AI & Data Science | 2nd Year | confirmed | No |
| `GDG-VCET-2025-0098` | Student Developer #98 | student98@vcet.edu.in | Thakur College of Engineering | Electronics & Telecomm | 3rd Year | confirmed | No |
| `GDG-VCET-2025-0099` | Student Developer #99 | student99@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Other Engineering | 4th Year | confirmed | No |
| `GDG-VCET-2025-0100` | Student Developer #100 | student100@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Computer Engg | 1st Year | confirmed | No |
| `GDG-VCET-2025-0101` | Student Developer #101 | student101@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Information Tech | 2nd Year | confirmed | No |
| `GDG-VCET-2025-0102` | Student Developer #102 | student102@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | AI & Data Science | 3rd Year | confirmed | No |
| `GDG-VCET-2025-0103` | Student Developer #103 | student103@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Electronics & Telecomm | 4th Year | confirmed | No |
| `GDG-VCET-2025-0104` | Student Developer #104 | student104@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Other Engineering | 1st Year | confirmed | No |
| `GDG-VCET-2025-0105` | Student Developer #105 | student105@vcet.edu.in | Thakur College of Engineering | Computer Engg | 2nd Year | confirmed | No |
| `GDG-VCET-2025-0106` | Student Developer #106 | student106@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Information Tech | 3rd Year | confirmed | No |
| `GDG-VCET-2025-0107` | Student Developer #107 | student107@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | AI & Data Science | 4th Year | confirmed | No |
| `GDG-VCET-2025-0108` | Student Developer #108 | student108@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Electronics & Telecomm | 1st Year | confirmed | No |
| `GDG-VCET-2025-0109` | Student Developer #109 | student109@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Other Engineering | 2nd Year | confirmed | No |
| `GDG-VCET-2025-0110` | Student Developer #110 | student110@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Computer Engg | 3rd Year | confirmed | No |
| `GDG-VCET-2025-0111` | Student Developer #111 | student111@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Information Tech | 4th Year | confirmed | No |
| `GDG-VCET-2025-0112` | Student Developer #112 | student112@vcet.edu.in | Thakur College of Engineering | AI & Data Science | 1st Year | confirmed | No |
| `GDG-VCET-2025-0113` | Student Developer #113 | student113@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Electronics & Telecomm | 2nd Year | confirmed | No |
| `GDG-VCET-2025-0114` | Student Developer #114 | student114@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Other Engineering | 3rd Year | confirmed | No |
| `GDG-VCET-2025-0115` | Student Developer #115 | student115@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Computer Engg | 4th Year | confirmed | No |
| `GDG-VCET-2025-0116` | Student Developer #116 | student116@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Information Tech | 1st Year | confirmed | No |
| `GDG-VCET-2025-0117` | Student Developer #117 | student117@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | AI & Data Science | 2nd Year | confirmed | No |
| `GDG-VCET-2025-0118` | Student Developer #118 | student118@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Electronics & Telecomm | 3rd Year | confirmed | No |
| `GDG-VCET-2025-0119` | Student Developer #119 | student119@vcet.edu.in | Thakur College of Engineering | Other Engineering | 4th Year | confirmed | No |
| `GDG-VCET-2025-0120` | Student Developer #120 | student120@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Computer Engg | 1st Year | confirmed | No |
| `GDG-VCET-2025-0121` | Student Developer #121 | student121@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Information Tech | 2nd Year | confirmed | No |
| `GDG-VCET-2025-0122` | Student Developer #122 | student122@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | AI & Data Science | 3rd Year | confirmed | No |
| `GDG-VCET-2025-0123` | Student Developer #123 | student123@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Electronics & Telecomm | 4th Year | confirmed | No |
| `GDG-VCET-2025-0124` | Student Developer #124 | student124@vcet.edu.in | Vidyavardhini's College of Engineering and Technology | Other Engineering | 1st Year | confirmed | No |
| `GDG-VCET-2025-0125` | Sanity Check | sanity-check-register@example.com | Test College | CS | 2nd Year | confirmed | No |
| `GDG-VCET-2025-0126` | Sanity Check 2 | sanity-check-register-2@example.com | Test College | CS | 2nd Year | confirmed | No |
| `GDG-VCET-2025-0127` | Suraj Jayant Phirke | suraj.s2409467105@vcet.edu.in | Vidyavardhini's College of Engineering & Technology | Computer Engineering | 4th Year | confirmed | No |

