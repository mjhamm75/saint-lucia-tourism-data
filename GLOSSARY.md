# Saint Lucia Tourism Data Platform

A central platform where accommodation establishments in Saint Lucia submit monthly operating and financial data to the Ministry of Tourism, which reviews it and turns it into industry statistics and benchmarks.

## Language

### Parties

**Ministry**:
The Saint Lucia Ministry of Tourism, which collects and analyses Returns.
_Avoid_: Government, admin, regulator

**Ministry Analyst**:
A Ministry staff member who reviews Returns and views island-wide statistics.
_Avoid_: Admin, reviewer, government user

**Establishment**:
One physical accommodation property (hotel, resort, guesthouse, villa) that reports data. The unit of reporting.
_Avoid_: Business, hotel (as a generic term), property, company

**Category**:
The kind of Establishment: Hotel, Resort, Guesthouse or Villa/Apartment.
_Avoid_: Type, class

**District**:
One of Saint Lucia's 10 quarters where an Establishment is located (e.g. Gros Islet, Soufrière).
_Avoid_: Region, parish, area

**Business User**:
A person who files Returns on behalf of exactly one Establishment.
_Avoid_: Hotel user, owner, client

### Reporting

**Return**:
One Establishment's data for one Reporting Period.
_Avoid_: Report, submission, form, filing

**Reporting Period**:
A calendar month that a Return covers.
_Avoid_: Period, cycle

**Due Date**:
The 15th day of the month after the Reporting Period, by which the Return must be submitted.
_Avoid_: Deadline

**Overdue Return**:
A Return that has not been submitted by its Due Date, including one that was never started.
_Avoid_: Late return, missing return

### Return status

**Draft**:
A Return the Business User is still filling in. Only the Business User can see it.

**Submitted**:
A Return the Business User has sent to the Ministry for review.

**Accepted**:
A Return the Ministry Analyst has confirmed. Only Accepted Returns count in statistics and Benchmarks.
_Avoid_: Approved, final

**Returned**:
A Return the Ministry Analyst has sent back to the Business User for correction, with a reason.
_Avoid_: Rejected, declined

**Reopen**:
When a Ministry Analyst moves an Accepted Return back to Returned so the Business User can correct it.
_Avoid_: Amend, unlock

**Flag**:
A warning attached to a Submitted Return when a figure looks unusual but is not invalid. Flagged Returns can still be Accepted.
_Avoid_: Error, alert

### Measures

**Guest Arrival**:
One guest checking in at an Establishment. A tourist who stays at two Establishments counts as two Guest Arrivals.
_Avoid_: Visitor arrival, tourist arrival

**Guest Night**:
One guest staying one night at an Establishment.
_Avoid_: Bed night, visitor night

**Source Market**:
The place a guest comes from: USA, UK, Canada, Caribbean, Other Europe or Rest of World.
_Avoid_: Origin, country, nationality

**Room Night Sold**:
One room occupied by paying guests for one night.
_Avoid_: Occupied room, booking

**Benchmark**:
The average of Accepted Returns from comparable Establishments (same category and district), shown to a Business User beside their own figures. It is only shown when at least 3 Establishments contribute, and otherwise falls back to the island-wide average.
_Avoid_: Comparison, industry average
