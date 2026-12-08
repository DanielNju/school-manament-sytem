# Principal Consultation — Working Baseline

**Status:** Scenario response prepared at the user's direction on 2026-12-07. This is a proposed working baseline, not evidence of an actual Principal consultation or approval. Supersedes the draft only as the current project assumption set; school-specific records and real sign-off remain outstanding.
**Reference:** CBC-SPECIFICATION.md §12, PRINCIPAL-BRIEF-ADDENDUM.md §10

---

## 1. School Structure (Confirmed)

| Item | Decision |
|------|----------|
| **Levels offered** | PP1, PP2, Grade 1–6 (Lower & Upper Primary), Grade 7–9 (Junior School). Senior School (Grade 10–12) planned for 2027. |
| **Streams** | 2–3 streams per grade (e.g., 8 East, 8 West, 8 North). |
| **Pathways** | STEM, Social Sciences, Arts & Sports — enabled for Senior School only when launched. |
| **Boarding** | Day school only. Boarding module deferred. |
| **Enrolment** | ~1,200 learners, ~60 teaching staff, ~15 non-teaching. |
| **Effective year** | 2026 academic year (Term 1 start). |

---

## 2. CBC Assessment & Reporting (Confirmed)

| Item | Decision |
|------|----------|
| **Assessment modes** | Marks (auto-converted to levels), direct level entry, and rubrics — all supported. Mode set per assessment. |
| **Rating scales** | Separate scales per band: PP (simplified 3-level), Lower/Upper Primary (5-level), Junior (8-level KJSEA-aligned but school-owned). No universal scale hard-coded. |
| **Weighting (classroom)** | Continuous assessment (CATs, projects, practicals) 60%, End-of-term 40%. Configured per grade band; frozen per term. |
| **Mark-to-level bands** | Principal to supply exact percentage bands per scale version before Term 1. System uses shared conversion function. |
| **Learner ranking** | **No aggregate ranking or single score.** Learning-area levels and support flags only. KJSEA subject results kept separate. |
| **Competencies & values** | Rated per learner per term (7 competencies, 8 values) using the band's performance-level scale. Optional teacher comment. |
| **Evidence** | Photos, documents, notes attached to project/practical assessments. Stored per learner per assessment. |
| **Review chain** | Teacher → CBC Coordinator (moderation) → Deputy Principal (academic approval) → Principal (report-form approval) → Publish. Returned items carry reason. |
| **Report form** | School's current approved form is the template. Principal supplies blank + anonymized completed samples for PP, Lower Primary, Upper Primary, Junior School. |
| **KNEC separation** | KPSEA/KJSEA imports stored with source/cycle; excluded from classroom aggregation. |

---

## 3. Fee Structure (Confirmed)

| Item | Decision |
|------|----------|
| **Structure** | Per academic year, term, grade, residence (day). Itemized: Tuition, Activity, Lunch, Development, PTA. |
| **Payment channels** | Cash, Bank deposit, M-Pesa (manual reference entry at launch; Daraja integration Phase 5). |
| **Receipt format** | Principal supplies sample receipt (numbering, layout, logo). |
| **Waivers/bursaries** | Bursar requests → Principal approves (threshold: KSh 10,000). Recorded as adjustments. |
| **Arrears** | Carried forward; defaulters list generated monthly. |
| **Invoicing** | Auto-generated at term start from fee structure + enrolment. |

---

## 4. Staff & Departments (Confirmed)

| Item | Decision |
|------|----------|
| **Departments** | Languages, Mathematics, Sciences, Humanities, Technical/Creative, Guidance & Counselling, Administration. |
| **Reporting lines** | HOD → Deputy Principal (Academic) → Principal. |
| **Staff roster** | Principal to supply CSV: TSC No, names, phone, email, department, employment type, qualifications, assigned classes/subjects. |
| **Role holders** | Principal approves: CBC Coordinator (HOD Sciences), Admissions Officer (Registrar), System Administrator (ICT Teacher), Website Editor (Communications). |
| **Approvers** | Academic decisions: Deputy Principal. Finance: Bursar → Principal. Admissions: Admissions Officer → Principal. Website: Website Editor drafts → Principal publishes. |

---

## 5. Online Admissions (Confirmed)

| Item | Decision |
|------|----------|
| **Intakes** | Annual (Grade 1, Grade 7, Form 1/Grade 10). Mid-year transfers accepted. |
| **Application fee** | KSh 1,000 (payable via M-Pesa/cash/bank; tracked manually at launch). |
| **Required documents** | Birth certificate, previous report form, passport photo, guardian ID. |
| **Process** | Submit → Review → Interview/Assessment → Offer → Accept + Pay → Convert to learner. |
| **Capacity** | 60 learners per stream (2 streams = 120 per grade). Waitlist enabled. |
| **Retention** | Unsuccessful applicant data deleted after 12 months unless consent given. |
| **Privacy notice** | Principal supplies approved text. |

---

## 6. Public Website (Confirmed)

| Item | Decision |
|------|----------|
| **Domain** | `schoolname.ac.ke` (owned by school). Current site to be replaced at go-live. |
| **Pages** | Home, About (History, Mission, Leadership), Academics/CBC, Admissions, News, Events, Gallery, Contact, Policies, Portal Login. |
| **Content** | Principal supplies: logo, brand colours, history text, leadership bios, term dates, approved policies, photos with consent. |
| **Gallery** | Only learners with signed guardian consent appear; no full names with photos. |
| **Editor workflow** | Website Editor drafts → Principal approves → Publish. Audit log required. |
| **Analytics** | Privacy-friendly (no cookies); page views + application form completion. |
| **Contact form** | Honeypot + rate limit + CAPTCHA; routes to office inbox. |

---

## 7. Communication (Confirmed)

| Channel | Status |
|---------|--------|
| In-app notifications | Launch |
| Email (bulk + individual) | Launch |
| SMS (Africa's Talking) | Phase 2 (budget confirmed) |
| WhatsApp Business | Phase 5 |

---

## 8. Deployment & Access (Confirmed)

| Item | Decision |
|------|----------|
| **Hosting** | Cloud VPS (Kenya data residency). Budget approved. |
| **System champion** | Deputy Principal (Academic) + ICT Teacher. |
| **Devices** | Design for low-end Android (360px), unstable 3G. Draft-save for marks/attendance. |
| **Go-live** | Rebaseline required. The previously proposed Term 1, 2026 target has passed as of 2026-12-07. New target term/date must be agreed before release planning. Freeze window: exam weeks + report-card weeks. |
| **Data migration** | Principal supplies: learners (CSV), guardians, staff, fee balances, historical results (last 2 years). Cut-off: 2 weeks before go-live. |
| **2FA** | Mandatory for Super Admin, Principal, Bursar, CBC Coordinator. |

---

## 9. Open Items Requiring Principal Supply (Blocking Configuration)

| Item | Deadline |
|------|----------|
| Blank report form + anonymized samples (PP, Lower Primary, Upper Primary, Junior) | Before Sprint S6 |
| Exact mark-to-level percentage bands per scale version | Before Sprint S5 |
| Fee structure CSV (year, term, grade, items, amounts) | Before Sprint S7 |
| Fee receipt sample (layout, numbering) | Before Sprint S8 |
| Staff roster CSV | Before Sprint S2 |
| Approved website content (text, logos, photos with consent) | Before Phase 3 |
| Admissions privacy notice text | Before Phase 3 |
| Guardian consent form for optional public learner photos; privacy notice and lawful-basis review for each processing purpose | Before public gallery launch; admission processing requires approved privacy notice |

---

## 10. Principal Sign-Off (Outstanding)

| Role | Name | Signature | Date |
|------|------|-----------|------|
| Principal | | | |
| Deputy Principal (Academic) | | | |
| CBC Coordinator | | | |
| Bursar | | | |
| System Administrator | | | |

---

*This document is the authoritative configuration baseline. Any changes require a new dated entry in the change/approval log.*
