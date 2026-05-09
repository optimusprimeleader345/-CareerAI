# CareerAI Architecture 🏛️

This document outlines the high-level architecture, component hierarchy, and core logic flows of the CareerAI platform. It is designed to provide developers and stakeholders with a deep understanding of how the system processes data and manages state.

## 1. High-Level System Architecture

CareerAI operates on a client-heavy architecture. Heavy processing (like PDF parsing and regex analysis) is offloaded to Web Workers on the client-side to ensure the UI remains responsive. The backend primarily serves for authentication and user session management.

```mermaid
graph TD
    %% Define Node Colors
    classDef frontend fill:#080C24,stroke:#2563EB,stroke-width:2px,color:#fff;
    classDef browser fill:#0F1432,stroke:#06B6D4,stroke-width:2px,color:#fff;
    classDef backend fill:#1A202C,stroke:#4ADE80,stroke-width:2px,color:#fff;

    subgraph Client [Client-Side (React / Vite)]
        UI[User Interface & Routing]:::frontend
        AuthContext[Auth Context / State]:::frontend
        
        subgraph Engines [Processing Engines]
            ATS[ATS Analyzer Engine]:::browser
            CoverLetter[Cover Letter Engine]:::browser
        end
        
        subgraph Workers [Web Workers]
            PDFWorker[PDF.js Parsing Worker]:::browser
        end
    end

    subgraph Backend [Supabase Backend]
        AuthAPI[Supabase Auth API]:::backend
        DB[(PostgreSQL DB)]:::backend
    end

    %% Interactions
    UI -->|Triggers upload| PDFWorker
    PDFWorker -->|Returns extracted text| ATS
    UI -->|Submits job details| CoverLetter
    UI <-->|Login/Signup/Session| AuthContext
    AuthContext <-->|JWT/OAuth| AuthAPI
    AuthAPI <--> DB
```

## 2. ATS Analyzer Flow

The ATS (Applicant Tracking System) simulator is the core analytical engine. It mimics the behavior of legacy systems (like Taleo) by breaking down the document, searching for formatting risks, and scoring keyword density.

```mermaid
sequenceDiagram
    participant User
    participant UI as React UI
    participant Worker as PDF.js Worker
    participant Engine as ATS Scoring Engine
    
    User->>UI: Uploads Resume (PDF/Docx)
    UI->>UI: Show Parsing Loading State
    UI->>Worker: Send file ArrayBuffer
    Worker-->>UI: Return Extracted Raw Text
    
    User->>UI: Select Target Role / Paste JD
    User->>UI: Click "Analyze Benchmark"
    
    UI->>Engine: Send (Raw Text, Role, JD Text)
    
    note over Engine: 1. Keyword Extraction & Match<br/>2. Structure Detection (Regex)<br/>3. Formatting Risk Scan<br/>4. Content Quality Calc
    
    Engine-->>UI: Return JSON Audit Report (Score, Verdict, Missing KWs)
    UI-->>User: Render Score Rings & Feedback Dashboards
```

## 3. Component Hierarchy & Routing

The application uses standard conditional rendering and React state to manage navigation between the dashboard pages.

```mermaid
graph TD
    App[App.jsx (Main Container)]
    
    App --> Auth[AuthModal.jsx]
    App --> Checkout[CheckoutModal.jsx]
    App --> Sidebar[Sidebar.jsx]
    
    App --> Router{Active Page State}
    
    Router -->|home| HomePage[HomePage.jsx]
    Router -->|ats| ATSView[ProtectedView]
    Router -->|checker| CheckerView[ProtectedView]
    Router -->|resume| Builder[ProtectedView / ResumeBuilder.jsx]
    Router -->|cover| Cover[ProtectedView / CoverLetterPage.jsx]
    Router -->|interview| Prep[ProtectedView / InterviewPrepPage.jsx]
    Router -->|resources| Res[ResourcesPage.jsx]
    Router -->|blog| Blog[BlogPage.jsx]
    
    ATSView --> ATSComponent[ATS Dashboard UI]
    CheckerView --> Analyzer[ResumeAnalyzer.jsx]
```

## 4. Protected Routes & Authentication

Access to core tools is restricted using a `ProtectedView` wrapper component. 

1. **Initialization**: On mount, `App.jsx` queries `supabaseService.getUser()`.
2. **Subscription**: `supabase.auth.onAuthStateChange` listens for login/logout events.
3. **Protection**: If `user` is `null`, `ProtectedView` renders an "Access Restricted" lock screen prompting the user to open the `AuthModal`.
4. **Pro Tier**: The `user` object contains an `isPro` boolean, which is derived from the Supabase database. Certain UI elements (like advanced download options) are conditionally locked behind `isPro === false`.

## 5. Security & Parsing Safety

- **No Server-side Storage**: Resume PDFs are processed entirely in the browser using Web Workers. Raw text is never sent to the backend unless explicitly saved by the user (not currently implemented for privacy reasons).
- **Environment Safety**: Supabase Anon Keys are safe to expose to the client, but Row Level Security (RLS) must be strictly enforced on the Supabase dashboard to prevent unauthorized data mutation.
