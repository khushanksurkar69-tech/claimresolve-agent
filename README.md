# ClaimResolve – The Patient's Insurance Advocate

**Team Group Zero** · Agentic Arena, TECHNEX'26 (SVPCET, Nagpur) · Problem statement **BIO-01**

ClaimResolve is an AI agent that takes a rejected health insurance claim and works it until it is resolved. It reads the claim documents, searches the policy for the clauses that matter, decides whether the rejection is wrong, drafts an evidence-backed appeal, follows up when the insurer goes quiet, and escalates step by step. The patient approves every appeal or complaint before it is sent.

- **Live prototype:** https://claimresolve-groupzero.vercel.app/
- **Demo video:** https://youtu.be/9YVgUKqy4Ok

## What is real in this prototype

| Part | How it works |
| --- | --- |
| AI reasoning | Free OpenRouter models (default: NVIDIA Nemotron 3 Ultra) or Google Gemini, with **function calling**. The model decides which tool to call next; nothing is pre-scripted in live mode. |
| Document reading | Real PDFs are read in the browser with pdf.js. Click any document to see exactly what the AI sees. |
| Policy search | Keyword search over the policy wording, split into numbered clauses. |
| Privacy | Patient name, phone, policy number, email and address are masked before any text reaches the AI. |
| Security | Every document and insurer email is scanned for prompt-injection patterns. Suspicious files are quarantined; the AI only sees a notice. |
| Human in the loop | Appeals and complaints wait for patient approval. Only low-risk actions (re-sending the patient's own files, reminders) are pre-approved. |
| Automation | The agent schedules its own follow-ups. Use **Auto clock** or **Fast-forward 7 days**, and it sends reminders and escalates by itself. |
| Mock insurer | You play the TPA/insurer and can type any reply. The agent reads it and decides what to do. |

If no AI key is configured, the page runs in **offline scripted mode**, which replays the two sample cases without AI. Use this as a backup if the internet is unreliable during a demo.

## Agent tools

`list_documents`, `read_document`, `search_policy`, `record_facts`, `record_decision`, `draft_letter`, `send_documents`, `send_reminder`, `schedule_follow_up`, `notify_patient`, `close_case`

Escalation ladder: CareLink TPA → Insurer Grievance Cell → Regulator grievance portal → Insurance Ombudsman (all simulated).

## Try it

1. Select **Ramesh Patil** (gallbladder surgery rejected as "pre-existing disease") and click **Start the agent**.
2. Watch the timeline: each step shows the tool the AI called and why.
3. Review the drafted appeal, edit it if you like, and click **Approve and send**.
4. Open **Side by side** and reply as the insurer: ask for documents, reject again, approve, or try the **Manipulation test**.
5. Stay silent and click **Fast-forward 7 days** to see the reminder, then the escalation.
6. Click **Security test: upload a malicious file** to see a hidden-instruction PDF quarantined.
7. Select **Anil Wankhede** (cosmetic rhinoplasty) to see the agent decide honestly that the claim is not covered.
8. Use **+ New case (upload)** with your own PDFs.

## Deploy on Vercel

The agent works with **OpenRouter** (free models) or **Google Gemini**. Add one key in Vercel: **Project → Settings → Environment Variables**.

**Option A: OpenRouter, free (recommended)**
1. Create a key at https://openrouter.ai/keys
2. Add `OPENROUTER_API_KEY` = your key
3. Optional: `OPENROUTER_MODEL` (default `nvidia/nemotron-3-ultra-550b-a55b:free`; backup `google/gemma-4-31b-it:free`)

**Option B: Google Gemini**
1. Create a key at https://aistudio.google.com/apikey
2. Add `GEMINI_API_KEY` = your key, optional `GEMINI_MODEL` (default `gemini-3.8-flash`)

Then **Redeploy** (Deployments → ⋯ → Redeploy). The top bar should show **Live AI**. If both keys are set, OpenRouter is used.

Free models have rate limits and can be busy; the app retries automatically. Free providers may log requests, which is one reason the app masks personal details and the sample data is fictional.

Never put an API key in the code or on GitHub. Keys stay in Vercel, and `api/llm.js` forwards requests on the server.

## Project structure

```
index.html        The whole app: UI, agent loop, tools, security checks, offline mode
api/llm.js        Vercel serverless function that forwards requests to OpenRouter or Gemini
samples/*.pdf     Fictional sample documents (policy, rejection letters, reports, a malicious file)
```

## Planned for the hackathon build

ASP.NET Core Web API, Microsoft Semantic Kernel, SQL Server for case memory, Hangfire for scheduled follow-ups, embedding-based policy search, real email sending and reading, and a React dashboard based on this design.

## Team

| Member | College |
| --- | --- |
| Khushank Surkar (Team Leader) | Nagpur College of Pharmacy |
| Bhargav Nikhade | YCC College of Engineering |
| Nayan Hajare | YCC College of Engineering |
| Himanshu Kakde | Web Gurukul |

Third-party components: OpenRouter API, NVIDIA Nemotron / Google Gemma / Gemini models, pdf.js (Mozilla, Apache 2.0), Plus Jakarta Sans (Google Fonts). All patients, policies, insurers and TPAs in the sample data are fictional.
