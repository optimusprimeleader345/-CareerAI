# CareerAI Feature Details 🔍

This document breaks down the underlying logic for the core features of the CareerAI platform.

## 1. ATS Scoring Engine Mechanics

The ATS engine (located in `src/App.jsx` `computeMatch` and `src/analyzer/resumeAnalyzerService.js`) calculates a score out of 100 based on four main criteria:

### A. Keyword Density (40% Weight)
- **Extraction**: The text is converted to lowercase, stripped of punctuation, and split into tokens. Stop words (e.g., 'and', 'the', 'with') are removed.
- **Matching**: The engine maintains a dictionary of required skills per role (e.g., `Frontend Developer`: `['react', 'javascript', 'css', ...]`).
- **Dynamic JD**: If a custom Job Description is pasted, its top 80 keywords are merged with the role-specific dictionary.
- **Score**: `(Matched Keywords / Total Required Keywords) * 100`.

### B. Section Structure (20% Weight)
Using strict RegEx matching, the engine searches for standard section headers:
- `summary|objective|profile`
- `skills|technologies|stack`
- `projects|hackathon|built`
- `experience|internship|work`
- `education|university|college|degree`
If custom headers like "My Journey" are used, the engine fails the section (simulating legacy ATS parsers).

### C. Formatting Safety (20% Weight)
The text parser looks for markers of complex layouts that break ATS systems:
- Multi-column flags (`column`, `left`, `right`)
- Tables (`table`, `row`, `cell`)
- Heavy iconography (`icon`, `image`, `logo`)
Deductions are applied for each flag detected.

### D. Content Quality (20% Weight)
Measures the actual impact written in the resume:
- **Bullet Count**: Expects roughly 15 bullet points total.
- **Quantification**: Uses RegEx `/\d+%|\d+x/` to check if metrics are included (e.g., "Increased sales by 20%").
- **Density**: Warns if the total character count is under 500.

## 2. Cover Letter Generator

The Cover Letter Generator (`src/pages/coverLetterEngine.js`) uses a smart templating system that takes in:
- User's name, role, and target company.
- Key skills (comma separated).
- Tone selection (Professional, Enthusiastic, Confident).

The engine dynamically replaces template variables `{{Company}}`, `{{Role}}`, etc., while adapting the opening and closing paragraphs based on the selected tone.

## 3. Mock APIs vs. Supabase

- **Mock API (`src/services/mockApi.js`)**: Initially used for offline development. It simulates network latency and returns static, randomized data for testing the UI.
- **Supabase Service (`src/services/supabaseService.js`)**: The production service for handling true user authentication, session persistence, and interacting with the Postgres database to verify `isPro` subscription statuses.
