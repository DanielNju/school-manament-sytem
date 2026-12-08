# Principal Consultation Response — Proposed Baseline

**Status:** Research-backed draft for Principal review; this is not a record of an actual Principal consultation or approval.

This document turns the consultation checklist into implementation-ready defaults where public requirements are clear and leaves school-specific decisions explicitly open. The Principal should confirm the open items and supply the requested school records before production configuration or report-form sign-off.

## Proposed decisions

| Consultation area | Proposed response / engineering decision | Approval or evidence still required |
|---|---|---|
| Official school report form | Use the school's currently approved form as the source of truth. Model it as a versioned report template; do not invent fields or publish a substitute format. | Principal supplies a blank current form and one anonymized completed sample for each distinct school level/pathway. Confirm signatures, grading labels, attendance, comments, fee note, and promotion fields. |
| Grade levels offered | The system will support configurable PP1, PP2, Grades 1–12 and stage-based special-needs pathways. Only the levels actually operated by this school will be enabled. | Principal confirms the school's current and planned grades, streams, pathways, boarding/day status, and effective year. National grade availability does not establish what this school offers. |
| Assessment methods and weighting | Support marks, performance levels, rubrics, projects, practicals, observations, and evidence. Let the school configure classroom assessment composition by grade/learning area/term and freeze the applied configuration for historical reports. | Principal and CBC Coordinator provide the approved method, weights, rounding, exemptions, missing-work rules, and late-entry process for each grade band. Do not use KJSEA weightings as routine classroom weights. |
| Student ranking | Do not rank learners or calculate a single overall aggregate by default. Keep learning-area progress and support needs visible. | Principal confirms whether the school requires any internal position/aggregate for a specific report and approves its calculation and audience. KNEC states that KJSEA's nine subject results are not combined into a single aggregate. |
| CBC assessment and reporting | Record evidence and learner progress, structured feedback, competencies/values where the school tracks them, review decisions, and immutable published report versions. Parent access begins only after publication. Keep imported KNEC results distinct from school assessments. | CBC Coordinator confirms the report content and approval chain; Principal approves the final template and sign-off policy. Current curriculum designs must be selected from KICD by grade/pathway. |
| School fee structures | Support effective-dated structures by academic year, term, grade and residence; itemized charges, invoices, payments, receipts, waivers, balances, and exports. Record cash, bank, and M-Pesa references; no automated payment integration is assumed for the first release. | Bursar supplies approved fee schedules, installment/deadline rules, payment channels, receipt sample, waiver authorization limits, and treatment of arrears/refunds. Principal approves. |
| Staff and departments | Support departments, staff records, class/learning-area allocations, and scoped role assignments. A staff member may hold multiple roles; role hierarchy alone grants no access. | Principal supplies current department list, reporting lines, staff roster, acting assignments, role holders, and who may approve academic, admissions, and finance decisions. |
| Online admissions | Provide an intake-specific application, private document upload, save/resume, receipt/reference, review, interview, offer/waitlist/decline, acceptance, and controlled conversion to a learner record. Minimize collected data and restrict access to Admissions Officers. | Principal/Admissions Officer confirms eligibility, required fields/documents, application fee, intake dates and capacity, interview process, offer expiry, retention period, consent/privacy notice, and who approves exceptions. |
| Public website | Provide Home, About/History, Leadership, Academics/CBC, Admissions, News, Events/Calendar, Gallery, Contact, Policies, and portal links. Separate public content from authenticated records; gallery items require documented consent and should not expose learner names. | Principal supplies approved wording, logo/brand assets, contact details, school history, leadership biographies, policies, term dates, photos with consent, domain owner, and publication approver. Website Editor may draft/edit; publication rights are explicitly assigned. |
| Principal review and approvals | Principal reviews role scopes, final report templates, ranking policy, assessment approval chain, fee schedule and public content before go-live. Record decisions in a dated change/approval log. | Principal sign-off is a release gate for these school-specific items; the research in this draft is not a substitute for that sign-off. |

## Research basis and system implications

1. KICD publishes curriculum designs organized by Pre-Primary, Grades 1–3, Grades 4–6, Junior School Grades 7–9, and Senior School Grades 10–12; Senior School pathways are STEM, Social Sciences, and Arts & Sports Science. This supports a configurable grade model, not an assumption that this school offers every level. See [KICD Regular Curriculum Designs](https://kicd.ac.ke/cbc-materials/curriculum-designs/regular-curriculum-designs/) and the [Basic Education Curriculum Framework](https://kicd.ac.ke/curriculum-reform/basic-education-curriculum%20-framework/).
2. The published KNEC KJSEA regulations describe four performance bands split into eight codes (EE1–BE2), subject score ranges/points, and a national calculation combining KJSEA (60%), Grade 7–8 SBA (20%), and KPSEA (20%). They explicitly say KJSEA subject results are not combined into one aggregate. Treat this as a KJSEA-specific rule set and verify the current cycle's KNEC publications before use. See [KJSEA Regulations, section 13](https://www.knec.ac.ke/wp-content/uploads/2026/02/KJSEA-REGULATIONS.pdf).
3. KNEC's KPSEA/KJSEA user guide says schools maintain performance evidence and report SBA using a School Year Report at the end of each grade, and that SBA informs intervention and contributes to KPSEA/KJSEA. See [KNEC User Guide, sections 10–11](https://www.knec.ac.ke/wp-content/uploads/2026/02/KPSEA-KJSEA-USER-GUIDE-1.pdf).

## Open items that block school-specific configuration

- Approved report form(s), including anonymized completed examples.
- Actual grades, streams, pathways, enrollment capacity, and day/boarding offering.
- Approved assessment methods, weights, scales, exemptions, and ranking policy.
- Fee schedules, receipt format, payment channels, and waiver authority.
- Current staff/departments and authorized approvers.
- Admissions criteria, documents, intake calendar, retention rules, and privacy wording.
- Approved website content, domain ownership, brand assets, and photo-consent evidence.

Until these are supplied, development should use configurable structures and clearly labeled sample data only; production seed values and public copy must not be presented as school-approved facts.
