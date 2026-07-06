# AI Social Media Automation Workflow

An end-to-end automation workflow that accepts a content topic and schedule, generates an optimized social media caption using OpenAI (`gpt-4o-mini`), serves a dynamic HTML/CSS visual card preview, coordinates human email approvals, and handles publication to mock Facebook and Instagram feed endpoints.

---

## Architecture Diagram

```mermaid
graph TD
    UI[HTML Dashboard Form] -->|1. Submit Topic & Schedule| Express[Express Server API]
    Express -->|2. Trigger Trigger Node| n8n_Start[n8n Webhook: Submit]
    n8n_Start -->|3. Generate Content| OpenAI[OpenAI API Node]
    OpenAI -->|4. Construct URLs & Context| SetNode[n8n Set Variable Node]
    SetNode -->|5. Send Approval Email| AdminGmail[Gmail/SMTP Approval Node]
    
    AdminGmail -->|6. Review Email| Admin[Administrator Click]
    Admin -->|7. Approved / Rejected| Express
    
    Express -->|8. Callback Dispatch| n8n_Callback[n8n Webhook: Callback]
    n8n_Callback -->|9. Decision Check| IF_Approved{Approved?}
    
    IF_Approved -->|No| RejectNotify[Gmail: Send Reject Mail]
    IF_Approved -->|Yes| WaitTime[n8n Wait: Until Scheduled Time]
    
    WaitTime -->|10. Check Target Platforms| IF_FB{Facebook?}
    IF_FB -->|Yes| PublishFB[HTTP Request: Publish Facebook]
    IF_FB -->|No / Done| IF_IG{Instagram?}
    IF_IG -->|Yes| PublishIG[HTTP Request: Publish Instagram]
    
    PublishFB -->|Mock API POST| Express
    PublishIG -->|Mock API POST| Express
    
    PublishIG -->|11. Send Success Email| SuccessNotify[Gmail: Send Success Mail]
```

---

## Folder Structure

```
AI Social Agent/
├── README.md                 # Project Setup & Guide
├── .env                      # Active Environment Config
├── .env.example              # Sample Environment Config
├── server/
│   ├── index.js              # Express API Server (Webhook Router & Mock Publisher)
│   ├── package.json          # Node Server Dependencies
│   └── routes/
│       ├── approval.js       # Approve & Reject HTTP Handlers
│       └── publish.js        # Mock Facebook & Instagram Publishing Targets
├── templates/
│   ├── email_approval.html   # Styled Email Approval Markup
│   └── image_card.html       # Rich Glassmorphic Post Asset Template
├── public/
│   ├── index.html            # Campaign Input Dashboard Form
│   ├── style.css             # Shared Premium Styling
│   ├── approved.html         # Post Approval Landing Page
│   └── rejected.html         # Post Rejection Landing Page
└── workflow/
    └── workflow.json         # Complete Importable n8n Workflow JSON
```

---

## Setup & Installation

### Prerequisite Checklist
- **Node.js** (v18.0.0 or higher recommended)
- **n8n** (installed locally, hosted via Docker, or cloud instance)
- **OpenAI API Key** (for caption generation)
- **Gmail Account / OAuth2 App / SMTP Credentials** (for automated notifications)

---

### Step 1: Initialize the Express Backend
1. Open your terminal in the workspace directory.
2. Navigate to the `server/` directory:
   ```bash
   cd server
   ```
3. Install the required Node packages:
   ```bash
   npm install
   ```
4. Start the Express server:
   ```bash
   npm run start
   ```
   *The server will boot and display the local dashboard URL: `http://localhost:3000`*

---

### Step 2: Configure Environment Variables
Verify or edit the `.env` file in the root project folder:
```env
PORT=3000
N8N_SUBMIT_WEBHOOK_URL=http://localhost:5678/webhook-test/submit-campaign
N8N_APPROVAL_WEBHOOK_URL=http://localhost:5678/webhook-test/approval-callback
PUBLISH_DELAY=1500
```
*(If your n8n runs on a different port or in production, update the `localhost:5678` URLs accordingly)*

---

### Step 3: Import n8n Workflow
1. Open your n8n Editor dashboard.
2. Click the **Workflows** settings (or use `Ctrl + O` / `Cmd + O` keyboard shortcut).
3. Select **Import from file...** and choose `workflow/workflow.json` from this repository.
4. Set up the required credentials for the following nodes:
   - **OpenAI: Generate Caption**: Add/select your OpenAI API key credentials.
   - **Gmail Nodes**: Select your Gmail OAuth2 credentials (or replace them with standard **Email Send (SMTP)** nodes if you use SMTP).
5. Set the workflow to **Active** (toggle in the top-right corner of the n8n canvas).

---

## API Documentation

### Webhook & Submission Endpoints
- **`POST /webhook/submit`**: Handles payloads dispatched from the Campaign form, forwarding them directly to n8n's start node.
- **`GET /card/view`**: Generates a dynamic HTML template with live queries from the database (captions, platform tags, schedule) for email preview.

### Decision Handlers
- **`GET /approve`**: Resumes execution inside n8n, forwards decision details, and redirects the administrator to the success panel.
- **`GET /reject`**: Cancels workflow execution inside n8n and displays a rejection panel to the administrator.

### Mock Social Integrations
- **`POST /publish/facebook`**: Mock endpoint simulating Facebook Graph API page post.
- **`POST /publish/instagram`**: Mock endpoint simulating Instagram Content Publishing API.

---

## Verification & Testing Guide

1. Open your browser and navigate to the local dashboard: `http://localhost:3000`.
2. Enter a campaign topic (e.g. *"Announcing a new summer coffee flavor: Iced Lavender Matcha Latte!"*).
3. Set the schedule for **1 hour from now**, check the platforms, and click **Generate Campaign**.
4. Check your Express server terminal logs to verify the event is captured and sent to n8n.
5. In n8n, check the execution history:
   - You should see the workflow start.
   - OpenAI generates the caption.
   - n8n sends an email to the configured admin address.
6. Open your mail client, find the approval email, click **View Image Card Preview** to check the visual graphic.
7. Click **Approve & Publish**.
8. The browser will open the beautiful Glassmorphic confirmation page, and the n8n execution will resume, wait until the scheduled time, log mock publication events in your Express console, and send a completion email.
