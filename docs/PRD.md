# PRD: Saint Lucia Tourism Data Platform

December 11, 2026 · Jason Hamm · School project (Computer Systems Engineering)

## Problem Statement

Saint Lucia's Ministry of Tourism makes policy from tourism data that is inconsistent, out of date and incomplete. Accommodation businesses report their figures manually and in different ways, so the Ministry cannot tell how many guests stayed, how much they spent, how many people the sector employs or how individual properties are performing. Ministry staff spend time chasing missing figures, and they still cannot trust the totals. Hotels and guesthouses, for their part, report data and get nothing back: they have no view of how they compare with similar properties.

## Solution

A central web platform where every accommodation Establishment files one Return per month through a simple form. The form checks the numbers before they are sent. Ministry Analysts review each Return, accept it or send it back for correction, and see island-wide statistics built only from accepted data. They can also see at a glance which Establishments are overdue. Business Users get something back for reporting: their own trends shown next to an anonymised Benchmark of comparable Establishments.

## User Stories

### Logging in

1. As a Business User, I want to log in with a username and password, so that only I can file Returns for my Establishment.
2. As a Ministry Analyst, I want to log in with my own account, so that I can see data from every Establishment.
3. As a Business User, I want to see only my own Establishment's Returns, so that competitors' figures stay private.
4. As any user, I want to log out, so that nobody else can use my session on a shared computer.
5. As any user, I want a clear message when my username or password is wrong, so that I know to try again.

### Filing a Return (Business User)

6. As a Business User, I want a list of the last 12 Reporting Periods with each Return's status and Due Date, so that I can see what I still need to file.
7. As a Business User, I want months I have not started and Overdue Returns to stand out in that list, so that I file them first.
8. As a Business User, I want rooms available to be pre-filled from my Establishment's room count, so that I type less.
9. As a Business User, I want to save a Return as a Draft and come back later, so that I can collect figures from different departments.
10. As a Business User, I want to enter room nights sold, Guest Arrivals, Guest Nights, arrivals by Source Market, room revenue, total revenue and staff numbers, so that the Ministry has a complete picture of my month.
11. As a Business User, I want to see a running total of my Source Market split next to the Guest Arrivals total, so that I can make them match before submitting.
12. As a Business User, I want the form to stop me submitting impossible figures, with a message next to the field at fault, so that I can fix mistakes before the Ministry sees them.
13. As a Business User, I want to be told that I cannot sell more room nights than rooms × days in the month, so that typing errors are caught.
14. As a Business User, I want to submit the Return when it is complete, so that the Ministry can review it.
15. As a Business User, I want to be unable to file a Return for a month that has not ended yet, so that I do not report partial figures.
16. As a Business User, I want a Submitted or Accepted Return to be read-only for me, so that what the Ministry reviewed does not change under them.
17. As a Business User, I want to see the Analyst's reason when a Return is sent back to me, so that I know what to correct.
18. As a Business User, I want to correct a Returned Return and submit it again, so that it can be accepted.
19. As a Business User, I want to see each Return's history (who changed its status, when and why), so that I can follow what happened to it.

### Performance and Benchmarks (Business User)

20. As a Business User, I want charts of my occupancy rate, Average Daily Rate and revenue per available room over the past 12 months, so that I can see my trends.
21. As a Business User, I want my figures shown next to the average for Establishments of the same Category in the same District, so that I know how I compare.
22. As a Business User, I want the Benchmark to fall back to the island-wide average when fewer than 3 comparable Establishments have data, so that no single competitor's figures can be worked out.
23. As a Business User, I want to be told which group my Benchmark is based on and how many Establishments it includes, so that I know how far to trust it.
24. As a Business User, I want the Benchmark to use only Accepted Returns, so that I am not compared with unchecked data.

### Reviewing Returns (Ministry Analyst)

25. As a Ministry Analyst, I want a review queue of Submitted Returns with Flagged ones first and the rest oldest first, so that I deal with the riskiest data quickly.
26. As a Ministry Analyst, I want each Return to show its Flags in plain sentences (for example, "Occupancy moved from 45% to 82% since the last accepted return"), so that I know what to check.
27. As a Ministry Analyst, I want to see a Return's figures next to the Establishment's previous Accepted Return, so that I can judge whether a change is believable.
28. As a Ministry Analyst, I want to accept a Return, so that it counts in statistics and Benchmarks.
29. As a Ministry Analyst, I want to send a Return back with a required reason, so that the business knows what to fix.
30. As a Ministry Analyst, I want to Reopen an Accepted Return with a required reason when a business reports an error later, so that wrong figures can be corrected without a direct edit.
31. As a Ministry Analyst, I want Reopened Returns to drop out of statistics until they are Accepted again, so that the totals only ever use confirmed data.
32. As a Ministry Analyst, I want every status change recorded with who made it, when and why, so that the review process is transparent.
33. As a Ministry Analyst, I want a clear error if I try an action the Return's status does not allow (for example, accepting a Draft), so that the lifecycle cannot be broken.

### Compliance (Ministry Analyst)

34. As a Ministry Analyst, I want to pick a Reporting Period and see every Establishment with its Return status, so that I know who has reported.
35. As a Ministry Analyst, I want Overdue Returns (not submitted by the 15th of the following month) highlighted, so that I can follow up with those businesses.
36. As a Ministry Analyst, I want summary counts for the period (accepted, submitted, returned, draft, not started, overdue), so that I can report compliance quickly.

### Statistics (Ministry Analyst)

37. As a Ministry Analyst, I want headline figures for the latest month (occupancy rate, Average Daily Rate, revenue per available room, Guest Arrivals, Guest Nights, room revenue, total staff), so that I can brief the Minister.
38. As a Ministry Analyst, I want monthly trend charts for those figures, so that I can see seasonality and growth.
39. As a Ministry Analyst, I want to filter the statistics by District and Category, so that I can compare parts of the industry.
40. As a Ministry Analyst, I want Guest Arrivals broken down by Source Market, so that marketing spend can follow the markets that are growing.
41. As a Ministry Analyst, I want employment split into Saint Lucian nationals and non-nationals, so that I can track local employment.
42. As a Ministry Analyst, I want each figure labelled with how many Establishments contributed, so that I know how complete it is.
43. As a Ministry Analyst, I want to download Accepted Return data as CSV, so that I can analyse it in a spreadsheet.

## Implementation Decisions

### Architecture

- One git repository with two applications: a Java backend and a Next.js frontend. A root README explains how to run both.
- Backend: Java 21, Spring Boot 4, Maven (with the Maven wrapper), Spring Data JPA and an H2 file database. All business rules live in the backend; the frontend only displays data and collects input.
- Frontend: Next.js with the App Router and TypeScript, styled with shadcn/ui and Tailwind, following v0's legacy design system approach. It starts from a plain Next.js and shadcn setup with the design tokens copied in, not from Vercel's registry starter. Charts use shadcn's chart components (Recharts).
- Theme: shadcn's standard CSS variable names, filled with a Saint Lucia palette (cerulean blue primary, gold accent, neutral greys) and an accessible chart palette.
- Authentication: Spring Security form login with a server session cookie and CSRF protection. The Next.js app proxies all API calls to Spring Boot, so the browser sees a single origin and no JWT is needed ([ADR 0002](adr/0002-session-cookie-through-proxy.md)).
- Choosing a React frontend over server-rendered Java pages is recorded in [ADR 0001](adr/0001-separate-react-frontend.md); reporting Guest Arrivals instead of national visitor arrivals is recorded in [ADR 0003](adr/0003-guest-arrivals-not-visitor-arrivals.md).

### Domain model

- **Establishment**: name, Category (Hotel, Resort, Guesthouse, Villa/Apartment), District (one of Saint Lucia's 10 quarters) and number of rooms. Accommodation only in this version.
- **User**: username, password hash, display name and role. A Business User belongs to exactly one Establishment; a Ministry Analyst belongs to none.
- **Return**: one per Establishment per Reporting Period (calendar month), unique on that pair. It holds rooms available, room nights sold, Guest Arrivals, Guest Nights, Guest Arrivals per Source Market (USA, UK, Canada, Caribbean, Other Europe, Rest of World), room revenue and total revenue in XCD, and staff counts for nationals and non-nationals.
- **Status history**: every status change of a Return, with previous status, new status, user, time and reason.
- The Return entity owns its lifecycle: Draft to Submitted, then Accepted or Returned; Returned to Submitted again; Accepted to Returned through Reopen. Sending back and Reopening require a reason. A Business User can edit figures only in Draft or Returned.

### Rules

- Due Date: the 15th of the month after the Reporting Period. A Return is Overdue when the Due Date has passed and it has not been submitted (never started, or still a Draft). Dates use Saint Lucia's time zone.
- A Return can be filed only once its month has ended.
- Hard rules, checked on submit: every figure present and non-negative; at least one room available; room nights sold no more than rooms available × days in the month; Source Market arrivals add up to Guest Arrivals; room revenue no more than total revenue.
- Flags, worked out on submit and stored on the Return: Guest Nights fewer than Guest Arrivals; occupancy moving more than 30 percentage points from the previous Accepted Return; Average Daily Rate moving more than 50% from the previous Accepted Return. A Flagged Return can still be accepted.
- Statistics and Benchmarks use only Accepted Returns. Occupancy rate is total room nights sold divided by total room nights available; Average Daily Rate is room revenue divided by room nights sold; revenue per available room is room revenue divided by room nights available.
- Benchmark: the average over other Establishments with the same Category and District. With fewer than 3 such Establishments it falls back to the island-wide average, and with fewer than 3 island-wide it is not shown.

### API

- Authentication: log in, log out, fetch a CSRF token, and "who am I".
- Business User endpoints work only on the logged-in user's Establishment, so no Establishment ID is ever sent from the browser: list my Returns, read a Return by period, save a Draft, submit, and my performance with Benchmarks.
- Ministry Analyst endpoints: review queue, read a Return by ID, accept, send back, reopen, compliance for a period, statistics with District and Category filters, list Establishments and CSV export.
- Errors: 401 when not logged in, 403 for the wrong role, 404 when not found, 409 when the status does not allow the action, and 422 with a list of field-level rule violations when a Return fails the hard rules.

### Accounts and seed data

- No self-registration and no screens for managing accounts in this version. Establishments and users are seeded.
- Seed data: about 15 fictional Establishments across most Districts and every Category, one demo Analyst, one Business User per Establishment, and 18 months of Returns. The data includes Overdue, Returned, Flagged and Submitted examples so every screen has something to show. Figures are generated within realistic ranges, with a peak season from December to April. No real hotels, people or figures are used.

## Testing Decisions

- Tests check behaviour from the outside (what goes in, what comes out, what status results), not internal details, so the code can be refactored without rewriting tests.
- Seam 1, the domain: plain JUnit 5 tests with no database for the Return lifecycle (allowed and forbidden transitions, required reasons, history, flags replaced on resubmit), the hard rules and Flags, and Due Date and Overdue calculation. These are written and passing (26 tests).
- Seam 2, the HTTP API: Spring MockMvc tests against an in-memory database for role permissions (a Business User cannot reach Analyst endpoints or another Establishment's data), the full file, submit, accept, send back and reopen flow, 422 responses with field-level violations, Benchmark minimum of 3 and fallback, and Overdue in the compliance view.
- Frontend: lint and TypeScript type check only.

## Out of Scope

- Businesses other than accommodation (tour operators, restaurants, car rentals, attractions).
- National visitor arrivals and total visitor spending, which come from immigration and survey data, not from Establishments.
- Self-registration, password reset, and screens for adding Establishments or users.
- Several Establishments per Business User (company groups).
- Email or SMS reminders for Overdue Returns.
- Bulk upload of Returns from spreadsheets or property-management systems.
- Deployment to a server, Docker and production hardening (the H2 console is enabled for local development).
- Public statistics for people who are not logged in.

## Open Questions

- Does the course expect particular deliverables beyond the code, such as a written report, UML diagrams or a presentation? (Owner: Jason, from the assignment brief.)
- Is there a submission deadline that should limit scope, for example dropping CSV export or the Benchmark fallback? (Owner: Jason.)
- Should seeded demo passwords be shown on the login page for graders, or only in the README? (Owner: Jason.)

## Further Notes

- The project lives in a local folder named saint-lucia-tourism-data, with a [GLOSSARY.md](../GLOSSARY.md) that defines the domain terms used here (Establishment, Return, Reporting Period, Due Date, Overdue Return, Reopen, Flag, Guest Arrival, Guest Night, Source Market, Benchmark) and three ADRs in [docs/adr](adr/).
- Design system reference: v0's legacy design systems documentation (v0.app/docs/design-systems-legacy), which describes shadcn/ui, Tailwind and CSS variable tokens.
- Suggested future work for the report: more business types, Analyst screens for managing accounts, linking Returns with immigration arrival data, and automatic reminders before the Due Date.
