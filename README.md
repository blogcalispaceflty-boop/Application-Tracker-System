# Applicant Tracking System (ATS) & HRIS

A real-time, enterprise-secured **Applicant Tracking, Onboarding, HR Operations, and Offboarding System** covering the complete 9-module employee lifecycle.

Built on **Laravel 13**, **Inertia.js v3**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and powered by a **real-time Redis cache, queue, and WebSocket (Laravel Reverb) architecture** with **multi-portal API ingestion**.

### Complete 01–09 System Architecture Coverage
| Module | Scope | Live Route |
| :--- | :--- | :--- |
| **01 Workforce Planning** | Headcount requests, job requisitions, and approvals | `/workforce-planning` |
| **02 Recruitment & Sourcing** | Job postings, Indeed/LinkedIn/ZipRecruiter API integration, applicant tracking | `/job-openings`, `/dashboard`, `/api/v1/portals/*` |
| **03 Screening & Assessments** | Digitized 6-page employment application, assessments, and evaluations | `/assessments`, `/apply` |
| **04 Interviews & Selection** | Interview scheduling, weighted scorecards, panel feedback, hiring decisions | `/interviews` |
| **05 Offer Management** | Compensation approvals, offer letters, and e-signatures | `/offers` |
| **06 Employee Onboarding** | Employment paperwork, document verification, and HR clearance | `/onboarding`, `/onboarding/checklist` |
| **07 Talent Pool & Employee Management** | Permanent employee profiles, location assignments, and encrypted records | `/employees` |
| **08 HR Operations** | Attendance, time off, assets, compliance training, performance, and changes | `/hr-operations` |
| **09 Offboarding** | Separations, asset returns, access revocation, and archived employment records | `/offboarding` |

---

## Table of Contents

1. [System Vision & Core Modules](#1-system-vision--core-modules)
2. [Current Tech Stack & Required Additions](#2-current-tech-stack--required-additions)
3. [High-Level System Architecture](#3-high-level-system-architecture)
4. [Real-Time Redis Cache & Event Architecture](#4-real-time-redis-cache--event-architecture)
5. [Multi-Portal API Integration Blueprint](#5-multi-portal-api-integration-blueprint)
6. [Security & HR Compliance Architecture](#6-security--hr-compliance-architecture)
7. [Database Schema Blueprint](#7-database-schema-blueprint)
8. [UI / Navigation & Screen Inventory](#8-ui--navigation--screen-inventory)
9. [Environment & Infrastructure Configuration](#9-environment--infrastructure-configuration)
10. [Phased Implementation Roadmap](#10-phased-implementation-roadmap)
11. [Development & Verification Commands](#11-development--verification-commands)

---

## 1. System Vision & Core Modules

The platform manages the complete **Hiring & Employee Lifecycle** across multiple residential properties (e.g., *Palm Terrace*, *Crest & Mission*, *Alameda Terrace & Gateway*, *Phoenix, AZ*) and property management roles (*Property Manager*, *Leasing Agent*, *PM Intern – Floater*, *Maintenance*).

```text
Job Opening ─▶ Application ─▶ Screening ─▶ Assessment ─▶ Interview ─▶ Offer ─▶ Onboarding ─▶ Active Employee
```

### Module 1: Recruitment & Hiring Pipeline
- **Recruitment Dashboard**: Live 8-stage Hiring & Employee Lifecycle stepper, KPI summary cards (*Open Roles*, *Active Candidates*, *Onboarding*, *Active Employees*), and filterable **Candidate Pipeline** table (by Position, Property, Stage, Status).
- **Job Requisitions (Openings)**: Property-scoped job openings with compensation ranges, requirements, approval status, and portal syndication toggles.
- **Digital Excel Employment Application (Digitized 6-Page PDF Form)**:
  - **Step 1 — Position, Personal Data & Availability**: Company/Position/Property selection, EEO & ADA reasonable accommodation notice, salary expectations, full name (Last/Middle/First), address, phone/email, under-18 child labor verification, schedule availability (with protected-class accommodation footnote), out-of-town & overtime availability, start date, referral/portal source, prior company employment, US work authorization & visa sponsorship (with Form I-9 3-day federal notice).
  - **Step 2 — Driving Record & Remarks**: Valid driver's license (state + encrypted license number), traffic violations/explanation, reliable vehicle ownership, active California auto insurance, additional remarks.
  - **Step 3 — Education, Licenses & Certifications**: Structured entries for High School, College/University, Technical/GED, and Licenses/Certifications/Skills (e.g., Yardi, Fair Housing, CAM) with graduation status, credits, degree, major/minor, and GPA.
  - **Step 4 — Employment History (10-Year) & Conduct Disclosures**: Repeatable employer records (company, phone, address, supervisor, contact permission, dates, last title, key accomplishments, reason for leaving) plus discharge/resignation, 12-month disciplinary action, 12-month performance evaluation score/range, and non-compete/non-solicitation agreement disclosures.
  - **Step 5 — Professional References, Military Service & Resume Upload**: 3 unrelated professional references, optional military service details (branch, duration, rank, discharge date, relevant skills), and encrypted resume/document upload.
  - **Step 6 — Applicant's Acknowledgment & E-Signature**: Full legal certification, reference release, at-will employment acknowledgment, pre-employment testing/background check authorization, California Applicants public-records waiver checkbox, and auditable digital signature (typed legal name, timestamp, IP address, user-agent, SHA-256 content hash).
- **Excel Screening Forms & Assessments**: Structured pre-screening questionnaires and role-specific assessments (e.g., *92% Assessment Score*, skill tags such as *Yardi Experience*, *Leasing & Marketing*, *Bilingual (Spanish)*).
- **Interview & Offer Management**:
  - Multi-stage interview tracker (*Recruiter Screen → Hiring Manager Interview → Regional Interview → Offer*).
  - Weighted **Interview Scorecard** (*Customer Service*, *Leasing Knowledge*, *Fair Housing Knowledge*, *Yardi Skills* with Overall Score `/5`).
  - Timestamped **Interview Notes** and hiring recommendations (*Extend Offer*).
  - **Employment Offer** generator & tracker (hourly/salary rate, position, property, employment type, start date, e-signature status: *Pending Candidate Signature*, *Offer Accepted*).

### Module 2: Excel Onboarding
- **Onboarding Dashboard**: Live KPI cards (*Active Onboarding*, *Paperwork in Progress*, *Pending HR Review*, *Ready to Start*, *Completed Onboarding*) and *Onboarding by Position* breakdown.
- **Individual Onboarding Tracker**: Real-time progress bar (e.g., `75%` / `6/8`) and 8-item compliance checklist:
  1. Offer Letter
  2. Personal Information Form
  3. Employment Eligibility Verification (I-9)
  4. Federal Tax Form (W-4)
  5. State Tax Form
  6. Payroll Information
  7. Employee Handbook Acknowledgment
  8. Property-Specific Training
- **HR Actions**: *Send Reminder*, *Review Documents*, *Mark Ready to Start*, and automatic promotion to **Active Employee** upon completion.

### Module 3: Employee Management & Talent Pool
- **Talent Pool (Onboarded Employees)**: Aggregated metrics (*Total Onboarded*, *Active Employees*, *Future Opportunities*, *Internal Transfers*) and searchable employee directory.
- **Employee Profile**: Unique Employee ID (e.g., `EXL-EMP-00145`), active status, property assignment, reporting manager, hire date, and tabbed sections (*Overview*, *Employment Documents*, *Property Assignment*, *Training*, *Performance*, *Time Off*, *Activity*).
- **Training & Compliance**: Tracking for *Onboarding Training*, *Leasing & Fair Housing*, *Yardi System Training*, and *Annual Compliance* due dates.
- **Time Off & Attendance**: YTD balances (*PTO*, *Sick*, *Holiday*) and time-off request workflow.
- **Confidentiality Controls**: Restricted HR access banner and encrypted storage for sensitive records (I-9, SSN, payroll, benefits, personal information).

### Module 4: Reports, Analytics & Settings / Permissions
- Time-to-hire, source-of-hire (portal attribution), property staffing levels, onboarding compliance SLA metrics, and granular Role-Based Access Control (RBAC).

---

## 2. Current Tech Stack & Required Additions

### Already Installed in This Laravel Instance
| Layer | Package / Tool | Version |
| :--- | :--- | :--- |
| **Runtime** | PHP | `^8.3` (8.5 compatible) |
| **Backend Framework** | `laravel/framework` | `^13.17` |
| **Authentication** | `laravel/fortify` | `^1.37` (Auth, 2FA, Password Reset) |
| **SPA Bridge** | `inertiajs/inertia-laravel` + `@inertiajs/react` | `^3.0` |
| **Typed Routing** | `laravel/wayfinder` + `@laravel/vite-plugin-wayfinder` | `^0.1` |
| **Frontend UI** | React `^19.2`, TypeScript `^5.7`, Tailwind CSS `^4.0`, Radix UI, `lucide-react`, `sonner` | Installed |
| **Build Tool** | Vite Plus (`vite-plus`) | `^1.8` |
| **Quality & Testing** | Pest `^5.3`, Larastan `^3.9`, Laravel Pint `^1.27`, Laravel Debugbar `^4.4` | Installed |

### Packages to Add During Implementation
| Purpose | Package | Why |
| :--- | :--- | :--- |
| **Redis Client** | PHP `phpredis` extension (preferred) or `predis/predis` | High-performance Redis cache, locks, queues, and pub/sub |
| **API Auth (Portals)** | `laravel/sanctum` | Scoped machine-to-machine API tokens for external job portals & integrations |
| **Real-Time WebSockets** | `laravel/reverb` + `laravel-echo` + `pusher-js` | First-party Laravel WebSocket server backed by Redis for live UI updates |
| **Queue Dashboard** | `laravel/horizon` | Redis queue worker supervision, retries, metrics, and failed-job management |
| **RBAC (Optional)** | `spatie/laravel-permission` *(or native Policies + Role Enums)* | Fine-grained HR, Recruiter, Regional Manager, and Property Manager permissions |
| **PDF / E-Sign (Later)** | `barryvdh/laravel-dompdf` or Spatie Browsershot + DocuSign/Dropbox Sign API | Offer letter generation and signed document archival |

---

## 3. High-Level System Architecture

```mermaid
flowchart LR
    subgraph Portals["External Job Portals & Sources"]
        P1["Indeed / LinkedIn"]
        P2["ZipRecruiter / Glassdoor"]
        P3["Career Site / Screening Forms"]
        P4["E-Sign / HRIS Webhooks"]
    end

    subgraph Security["API Edge & Security Layer"]
        WAF["WAF / TLS 1.3"]
        RL["Redis Rate Limiter"]
        HMAC["HMAC-SHA256 + Replay Guard"]
        AUTH["Sanctum Scoped Token"]
    end

    subgraph Laravel["Laravel 13 Application Core"]
        API["API v1 Gateway (/api/v1/portals/*)"]
        NORM["Portal Adapter + Canonical DTO"]
        IDEM["Redis Idempotency Lock"]
        JOBS["Redis Queues (Horizon Workers)"]
        SVC["Domain Services (ATS / Onboarding / HRIS)"]
        OBS["Model Observers & Cache Invalidator"]
    end

    subgraph Data["Data & Real-Time Layer"]
        DB[("PostgreSQL / MySQL (Encrypted PII)")]
        S3[("Private S3 / Encrypted Docs")]
        REDIS[("Redis Cluster\nCache | Locks | Queues | PubSub")]
        REVERB["Laravel Reverb (WebSockets)"]
    end

    subgraph Client["React 19 + Inertia v3 UI"]
        UI["Dashboard / Pipeline / Onboarding / Profiles"]
    end

    Portals --> WAF --> RL --> HMAC --> AUTH --> API
    API --> NORM --> IDEM --> JOBS
    JOBS --> SVC
    SVC --> DB
    SVC --> S3
    SVC --> OBS
    OBS --> REDIS
    OBS --> REVERB
    REDIS <--> REVERB
    REVERB <-->|Private Channels| UI
    Laravel <-->|Inertia v3 + Wayfinder| UI
```

---

## 4. Real-Time Redis Cache & Event Architecture

To keep the ATS responsive in real time across recruiters, HR, and regional property managers, Redis is separated into **dedicated logical databases (or key prefixes)** so cache eviction never disrupts queues, sessions, or WebSockets.

### 4.1 Redis Database / Namespace Allocation
| Redis DB | Purpose | Eviction Policy |
| :--- | :--- | :--- |
| `DB 0` | **Application Cache** (KPIs, pipeline counts, badges, filters) | `allkeys-lru` |
| `DB 1` | **Sessions & Auth Locks** (encrypted user sessions, 2FA state) | `noeviction` |
| `DB 2` | **Queues (Horizon)** (`portal-ingest`, `notifications`, `documents`, `default`) | `noeviction` |
| `DB 3` | **Broadcasting & Pub/Sub** (Laravel Reverb scaling & event fan-out) | `noeviction` |
| `DB 4` | **Rate Limiting & Idempotency** (API throttling, webhook replay nonces, distributed locks) | `volatile-ttl` |

### 4.2 Caching Strategy & Key Design
Use **versioned/tagged keys** with short-to-medium TTLs + **event-driven invalidation** (never stale dashboards):

| Cache Key Pattern | Data Stored | TTL | Invalidated On |
| :--- | :--- | :--- | :--- |
| `ats:v1:sidebar:badges:{scopeHash}` | Sidebar counters (`Applications: 12`, `Onboarding: 3`, `Pending HR Review: 1`, `Active Employees: 126`) | 5 min | Application, Onboarding, or Employee state change |
| `ats:v1:dashboard:lifecycle:{propertyId\|all}` | 8-stage lifecycle funnel counts | 5 min | JobOpening, Application, Interview, Offer, Onboarding, Employee mutations |
| `ats:v1:onboarding:kpis:{propertyId\|all}` | Active, Paperwork in Progress, Pending HR Review, Ready to Start, Completed | 5 min | OnboardingChecklistItem or OnboardingRecord update |
| `ats:v1:lookups:properties` | Active properties list for dropdown filters | 60 min | Property created/updated |
| `ats:v1:lookups:positions` | Active job titles/positions for filters | 60 min | Requisition/Position created/updated |
| `ats:v1:portal:idempotency:{portal}:{externalId}` | Ingestion deduplication lock (`SETNX`) | 24 hr | Automatic expiry |

### 4.3 Stampede Protection & Atomic Locks
Wrap expensive aggregations (KPIs, analytics, lifecycle counts) in Redis atomic locks:
- Use `Cache::flexible($key, [60, 300], fn () => ...)` (stale-while-revalidate in Laravel) for dashboard KPIs so users get sub-10ms reads while background refresh updates the cache.
- Use `Cache::lock("ats:lock:ingest:{$dedupeKey}", 15)` during portal ingestion to prevent duplicate candidate records under concurrent webhook retries.

### 4.4 Real-Time UI Updates (Laravel Reverb + Echo + Inertia v3)
1. Any state transition (new portal application ingested, candidate moved to *Interview*, document uploaded, HR marks *Approved*, offer signed) dispatches a **Domain Event** implementing `ShouldBroadcastAfterCommit`.
2. **Cache Listener** immediately invalidates/warms the affected Redis keys.
3. **Laravel Reverb** broadcasts a lightweight payload (IDs, updated stage, KPI delta — **never sensitive PII**) over authenticated private channels:
   - `private-ats.pipeline` — Recruitment dashboard & pipeline updates
   - `private-ats.property.{propertyId}` — Property-scoped updates for Property Managers
   - `private-ats.onboarding` — Onboarding dashboard & checklist progress updates
   - `private-ats.candidate.{candidateId}` — Live updates when multiple recruiters view the same candidate
   - `private-user.{userId}` — Personal notifications bell (`3` unread alerts)
4. The **React 19** frontend listens via Laravel Echo and triggers a targeted Inertia v3 partial reload (`router.reload({ only: ['pipeline', 'lifecycleCounts', 'sidebarBadges'] })`) or applies an optimistic UI update.

---

## 5. Multi-Portal API Integration Blueprint

Applications from external job boards and career portals enter **directly through the versioned API base (`/api/v1`)**, normalized into a single internal format, deduplicated, and processed asynchronously in real time.

### 5.1 API Base & Routing Structure
Enable `routes/api.php` in `bootstrap/app.php` with prefix `/api/v1`:

```text
POST   /api/v1/portals/{portal}/applications        # Receive new application webhook/push (Indeed, LinkedIn, ZipRecruiter, CareerSite)
POST   /api/v1/portals/{portal}/status-callbacks    # Receive e-signature / background check / assessment callbacks
GET    /api/v1/portals/requisitions                 # Public/authenticated job feed (JSON/XML) for portals to pull open roles
GET    /api/v1/applications/{uuid}/status           # Portal status polling endpoint (scoped token)
POST   /api/v1/internal/webhooks/test               # Sandbox test endpoint (non-production / admin only)
```

### 5.2 Portal Adapter Pattern (`App\Services\Portals`)
Each portal has its own adapter implementing a shared contract so adding a new job board requires zero changes to core ATS logic:

```text
app/Services/Portals/
├── Contracts/
│   └── PortalAdapterInterface.php        # verifySignature(), normalize(), mapStatus()
├── DTOs/
│   └── CanonicalApplicationData.php      # Standardized candidate, requisition, resume, screening answers, source metadata
├── Drivers/
│   ├── IndeedPortalAdapter.php
│   ├── LinkedInPortalAdapter.php
│   ├── ZipRecruiterPortalAdapter.php
│   ├── CareerSitePortalAdapter.php
│   └── GenericWebhookAdapter.php
└── PortalManager.php                     # Resolves adapter by {portal} slug
```

### 5.3 Real-Time Ingestion Flow (End-to-End)
1. **Receive**: Portal sends `POST /api/v1/portals/indeed/applications` with JSON payload + signature headers.
2. **Verify (Synchronous, < 30ms)**:
   - Validate Redis rate limit (`portal-webhooks`).
   - Verify HMAC-SHA256 signature & timestamp (`<= 5 min` drift) + Redis nonce replay check.
   - Persist raw payload to `portal_webhook_logs` (status: `received`) for auditability and replay.
   - Return `202 Accepted` immediately with a tracking correlation ID so portals never time out.
3. **Process (Asynchronous via Redis Queue `portal-ingest`)**:
   - `IngestPortalApplicationJob` acquires Redis idempotency lock (`portal + external_application_id`).
   - Adapter normalizes payload into `CanonicalApplicationData`.
   - Upserts `Candidate` (matched by normalized email/phone), creates `Application` linked to `JobRequisition` & `Property`, and records `source_portal` + UTM/tracking metadata.
   - Downloads resume/attachments via secure outbound HTTP client, validates MIME/size, scans, and stores on encrypted private storage.
   - Auto-scores screening questions if mapped to an Excel Screening Form.
4. **Broadcast & Cache Refresh**:
   - Invalidates `ats:v1:dashboard:lifecycle:*` and `ats:v1:sidebar:badges:*`.
   - Fires `ApplicationReceived` via Reverb → Sidebar `Applications` badge increments live and the candidate appears at the top of the Candidate Pipeline table.

### 5.4 Reliability & Failure Handling
- **Exponential Backoff**: Failed jobs retry with `[10s, 60s, 300s]` backoff.
- **Dead-Letter Replay**: Failed webhooks remain in `portal_webhook_logs` with error details and can be replayed safely via Artisan (`php artisan ats:replay-webhook {id}`) or Horizon UI.

---

## 6. Security & HR Compliance Architecture

Because this ATS stores **sensitive PII and HR compliance records** (I-9, SSN, W-4, payroll bank details, background checks, compensation offers), security is enforced at every layer.

### 6.1 Authentication & Session Security
- **Laravel Fortify** with mandatory **Two-Factor Authentication (2FA)** for HR, Admin, and Regional Manager roles.
- **Encrypted Redis Sessions**: `SESSION_DRIVER=redis`, `SESSION_ENCRYPT=true`, `SESSION_SECURE_COOKIE=true`, `SESSION_HTTP_ONLY=true`, `SESSION_SAME_SITE=lax`.
- Account lockout / brute-force throttling via Redis rate limiters.

### 6.2 API & Webhook Security
- **HMAC-SHA256 Signature Verification**: Every portal webhook must sign `"{timestamp}.{raw_body}"` using a per-portal secret stored encrypted in the database/vault, compared with `hash_equals()`.
- **Replay Attack Prevention**: Reject timestamps older than 5 minutes and store seen `X-Webhook-Id` / signature nonces in Redis (`TTL = 10 min`).
- **Sanctum Scoped Tokens**: Portal API tokens are restricted by ability (e.g., `portals:applications:write`, `portals:requisitions:read`) and support key rotation with expiry dates.
- **Strict Request Validation**: Dedicated FormRequest classes enforcing payload schemas, max sizes, and allowed file types.

### 6.3 Authorization: RBAC + Property-Scoped ABAC
| Role | Access Scope |
| :--- | :--- |
| **Super Admin** | Full system configuration, portal API keys, audit logs, all properties |
| **Corporate HR** | Full access to recruitment, onboarding, employee profiles, sensitive HR documents (I-9/SSN/payroll) |
| **Recruiter** | Requisitions, applications, screenings, assessments, interviews, offers (no post-hire payroll/SSN access) |
| **Regional Property Manager** | Assigned region's properties: interviews, scorecards, offers, employee rosters (read-only on HR-restricted docs) |
| **Property Manager** | Single assigned property: local candidates, interviews, onboarding status, property employee schedules |
| **Candidate / New Hire** | Self-service portal only: own application status, offer e-signature, own onboarding checklist & document upload |

Enforced via **Laravel Policies** and global/local **Property Scopes** so no user can access another property's records via IDOR (use UUIDs/ULIDs in public routes and APIs).

### 6.4 PII Encryption & Document Protection
- **At-Rest Field Encryption**: Use Laravel `encrypted` / `encrypted:array` Eloquent casts on `ssn`, `tax_id`, `bank_routing_number`, `bank_account_number`, and `i9_verification_data` (backed by `APP_KEY` AES-256-GCM; plan key rotation via `APP_PREVIOUS_KEYS`).
- **Private Document Storage**: Never store resumes, I-9s, W-4s, or offer letters in `public/storage`. Store in a private disk (S3 with SSE-KMS or encrypted local storage outside webroot) and serve exclusively via **short-lived signed URLs (5-minute TTL)** after policy authorization.
- **Upload Hardening**: Validate MIME type via file magic bytes (`finfo`), enforce strict allowlist (`pdf, doc, docx, png, jpg`), rename files to random UUIDs, and run async virus/malware scanning before marking documents `available`.
- **Immutable HR Audit Trail**: Log every `view`, `download`, `create`, `update`, `delete`, and `export` of candidate/employee PII and HR documents in `audit_logs` (actor, role, IP, user-agent, model, field changes, timestamp).

### 6.5 Redis & Infrastructure Hardening
- Enable Redis **TLS (`rediss://`)** in staging/production.
- Configure **Redis ACLs** (dedicated app user + strong password; disable default user).
- Bind Redis strictly to `127.0.0.1` or private VPC subnet (`protected-mode yes`).
- Disable dangerous Redis commands (`FLUSHALL`, `FLUSHDB`, `CONFIG`, `DEBUG`, `EVAL` if unused).
- Enforce HTTP security headers (`Strict-Transport-Security`, `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`).

---

## 7. Database Schema Blueprint

All externally exposed entities use **ULID/UUID** secondary identifiers (`uuid`) alongside bigint primary keys for index efficiency and IDOR protection.

| Domain | Core Tables | Key Relationships & Fields |
| :--- | :--- | :--- |
| **Organization** | `properties`, `departments`, `user_property_assignments` | `properties` (`name`, `code`, `city`, `state`, `status`), M2M mapping for Regional/Property Managers |
| **Recruitment** | `job_requisitions`, `candidates`, `applications`, `screening_forms`, `screening_submissions`, `assessments`, `assessment_results` | `applications` links `candidate_id`, `job_requisition_id`, `property_id`, `stage` (enum), `status` (enum), `source_portal`, `external_id`, `next_action`, `next_action_at` |
| **Interviews & Offers** | `interviews`, `interview_scorecards`, `interview_notes`, `offers` | `interviews` (`stage`: Recruiter Screen / Hiring Manager / Regional, `scheduled_at`, `completed_at`); `interview_scorecards` (`customer_service`, `leasing_knowledge`, `fair_housing`, `yardi_skills`, `overall_score`); `offers` (`rate_amount`, `rate_type`, `employment_type`, `start_date`, `status`, `signed_at`) |
| **Onboarding** | `onboarding_records`, `onboarding_checklist_items`, `onboarding_templates` | `onboarding_records` (`progress_percent`, `hr_review_status`, `projected_start_date`, `owner_id`); `onboarding_checklist_items` (`key`, `title`, `status`: not_started / submitted / pending_hr_review / completed, `document_id`, `reviewed_by`) |
| **Employee HRIS** | `employees`, `employee_property_assignments`, `employee_trainings`, `time_off_balances`, `time_off_requests`, `assets` | `employees` (`employee_code` e.g. `EXL-EMP-00145`, `status`, `hire_date`, `manager_id`, encrypted PII columns); `employee_trainings` (`name`, `status`, `due_date`, `completed_at`) |
| **Documents & Notes** | `documents`, `activity_logs`, `notes` | Polymorphic `documentable` & `notable`; `documents` stores `disk`, `path`, `mime_type`, `checksum_sha256`, `is_confidential`, `scan_status` |
| **Portals & Security** | `portal_integrations`, `portal_webhook_logs`, `audit_logs` | `portal_integrations` (`slug`, `name`, `webhook_secret` encrypted, `is_active`, `settings` json); `portal_webhook_logs` (`portal`, `external_id`, `payload`, `status`, `error_message`, `processed_at`) |

---

## 8. UI / Navigation & Screen Inventory

Designed to match the **Navkar | Excel Residential** dark-navy sidebar (`#0B1F33`) + crisp light content workspace + emerald/teal status accents:

1. **Global Chrome**:
   - Persistent collapsible left sidebar (*Dashboard*, *Recruitment*, *Onboarding*, *Employee Management / Talent Pool*, *Reports & Analytics*, *Settings & Permissions*) with live Redis-backed notification badges.
   - Top header bar with global search (`Search candidates, requisitions, properties, or employees...`), real-time notifications bell, calendar shortcut, help icon, and user profile menu.
   - Property-branded hero banner on module headers.
2. **Core Pages (`resources/js/pages/`)**:
   - `dashboard.tsx` — **Recruitment & HR Workflow**: 8-stage lifecycle stepper, Candidate Pipeline table, ATS KPI sidebar widget.
   - `recruitment/requisitions/index.tsx` — Job Openings & portal syndication controls.
   - `recruitment/applications/index.tsx` — Filterable applications inbox (with portal source badges: Indeed, LinkedIn, Career Site).
   - `recruitment/interviews/show.tsx` — **Interview & Offer Management**: Candidate header, 6 tabs (*Overview*, *Assessments*, *Interviews & Offer*, *Documents*, *Activity Timeline*, *Notes*), stage stepper, Interview Scorecard, Interview Notes, Employment Offer card.
   - `onboarding/index.tsx` — **Excel Onboarding Dashboard**: 5 KPI cards, *Onboarding by Position*, filterable onboarding progress table, bottom *Talent Pool* summary bar.
   - `onboarding/show.tsx` — **Candidate Onboarding Detail**: Progress bar, 8-item checklist with status badges & document preview, *Onboarding Actions*, *Candidate Snapshot*.
   - `employees/index.tsx` — **Employee Directory & Talent Pool**.
   - `employees/show.tsx` — **Employee Profile**: Active badge, `EXL-EMP-*` ID, 7 tabs, Employee Details, Quick Actions, Property Assignment card, Training & Compliance, YTD Time Off Summary, and Confidential HR Notice banner.
   - `settings/portals.tsx` — Portal API integration management, webhook logs, secret rotation, and RBAC settings.

---

## 9. Environment & Infrastructure Configuration

Target `.env` settings for real-time Redis & security (copy from `.env.example` and configure):

```dotenv
APP_NAME="Navkar | Excel Residential ATS"
APP_ENV=local
APP_URL=http://localhost:8000

# Database (PostgreSQL or MySQL recommended for production)
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=excel_ats
DB_USERNAME=ats_user
DB_PASSWORD=strong_secret

# Redis (Dedicated DBs for Cache, Sessions, Queues, Broadcasting, Locks)
REDIS_CLIENT=phpredis
REDIS_HOST=127.0.0.1
REDIS_PASSWORD=your_redis_acl_password
REDIS_PORT=6379
REDIS_DB=0
REDIS_CACHE_DB=0
REDIS_SESSION_DB=1
REDIS_QUEUE_DB=2
REDIS_BROADCAST_DB=3

CACHE_STORE=redis
CACHE_PREFIX=excel_ats_
SESSION_DRIVER=redis
SESSION_ENCRYPT=true
SESSION_SECURE_COOKIE=true
SESSION_HTTP_ONLY=true
SESSION_SAME_SITE=lax

QUEUE_CONNECTION=redis
BROADCAST_CONNECTION=reverb

# Laravel Reverb (Real-Time WebSockets)
REVERB_APP_ID=excel-ats
REVERB_APP_KEY=your_reverb_key
REVERB_APP_SECRET=your_reverb_secret
REVERB_HOST=127.0.0.1
REVERB_PORT=8080
REVERB_SCHEME=http
REVERB_SCALING_ENABLED=true

# Private Encrypted Document Storage
FILESYSTEM_DISK=s3
# For local dev, use a private local disk (never 'public')
ATS_DOCUMENTS_DISK=local

# Portal Webhook Security
PORTAL_WEBHOOK_TOLERANCE_SECONDS=300
```

---

## 10. Phased Implementation Roadmap

Build the application incrementally, verifying each phase with Pest feature tests, Larastan static analysis, and Pint formatting before moving to the next:

### Phase 1: Foundation, Redis Infrastructure & Security Core
- [ ] Configure `config/database.php` Redis connections (`default`, `cache`, `session`, `queue`, `broadcast`, `ratelimit`).
- [ ] Install and configure `laravel/sanctum`, `laravel/reverb`, and `laravel/horizon`.
- [ ] Enable `routes/api.php` (prefixed `/api/v1`) and security headers middleware in `bootstrap/app.php`.
- [ ] Implement RBAC roles (`UserRole` enum + Policies) and `properties` / `user_property_assignments` scoping.
- [ ] Create `audit_logs` model + trait (`Auditable`) for HR compliance tracking.

### Phase 2: Database Migrations, Models, Factories & Seeders
- [ ] Create migrations, Eloquent models, enums, factories, and realistic seeders (Palm Terrace, Crest & Mission, Alameda Terrace & Gateway, Jordan Martinez, Claudia Sainz, etc.) covering Recruitment, Interviews/Offers, Onboarding, and Employee Management.
- [ ] Add `encrypted` casts for all sensitive PII columns.

### Phase 3: Real-Time Redis Cache & Broadcasting Layer
- [ ] Build `AtsCacheService` with versioned keys, `Cache::flexible()`, and atomic locks.
- [ ] Attach Eloquent Observers / Domain Events (`ApplicationReceived`, `ApplicationStageChanged`, `OnboardingUpdated`, `EmployeeActivated`) to invalidate/warm Redis and broadcast over Reverb private channels.
- [ ] Configure Laravel Echo client in `resources/js/lib/echo.ts` and hook into Inertia v3 partial reloads.

### Phase 4: Multi-Portal API Ingestion Engine
- [ ] Build `PortalAdapterInterface`, `CanonicalApplicationData`, `PortalManager`, and concrete drivers (*Indeed*, *LinkedIn*, *ZipRecruiter*, *CareerSite*).
- [ ] Implement `VerifyPortalSignature` middleware (HMAC-SHA256 + timestamp + Redis nonce replay protection) and Redis rate limiters.
- [ ] Implement `IngestPortalApplicationJob` with Redis idempotency locks, attachment validation, and `portal_webhook_logs` replay command.
- [ ] Write Pest feature tests covering valid ingestion, duplicate suppression, invalid signature rejection, replay attack blocking, and rate limiting.

### Phase 5: Frontend UI Implementation (Inertia v3 + React 19 + Tailwind v4)
- [ ] Build the **Navkar | Excel Residential** dark-navy app shell, live sidebar badges, global search, and notifications dropdown.
- [ ] Build **Recruitment & HR Workflow Dashboard** (8-stage lifecycle stepper + live Candidate Pipeline table).
- [ ] Build **Interview & Offer Management** workspace (stepper, scorecard, notes, offer actions).
- [ ] Build **Excel Onboarding Dashboard** and **Candidate Onboarding Checklist** view.
- [ ] Build **Employee Profile & Talent Pool** with private signed document previews, training/compliance tracker, YTD time-off summary, and HR confidentiality controls.
- [ ] Build **Portal Integrations & Settings** admin panel.

### Phase 6: Hardening, Performance & Verification
- [ ] Run full Pest test suite (`composer test`), Larastan (`composer types:check`), Pint (`composer lint`), and TypeScript/Vite build (`npm run types:check && npm run build`).
- [ ] Load-test portal webhook ingestion + Redis cache hit ratios + Reverb WebSocket broadcasts.

---

## 11. Development & Verification Commands

```bash
# Initial project setup
composer setup

# Run local development stack (Laravel + Vite + Queue/Reverb)
composer dev

# Run Redis queue supervisor (after installing Horizon)
php artisan horizon

# Run WebSocket server (after installing Reverb)
php artisan reverb:start

# Code quality, static analysis, and tests
composer lint              # Format PHP with Laravel Pint
composer types:check       # Run Larastan (PHPStan)
npm run types:check        # TypeScript type checking
npm run build              # Production frontend build
php artisan test --compact # Run Pest test suite
```

