Use case card and reflection

Use case card
Who is the patient who would use this app?
An older adult with several prescriptions who has trouble remembering all of them at doctor visits.

What is the one task they are trying to do?
Review their medication list before an appointment.

What data from the FHIR server would the app need?
Patient (name, gender, birth date) and MedicationRequest (medication name, status, authoredOn date, dosageInstruction).

What is one way the app could mislead or harm that person?
The list could be incomplete or out of date, so the patient or doctor might believe it shows everything the patient takes when it does not. A blank medication section could also be read as “no medications” when the record simply has no data.

Reflection

Write about one paragraph for each prompt. Prompts 2 and 3 need specific examples, so keep your Copilot chat history or take screenshots as you work.

Who is the patient in your use case card, and why would this app be a good idea for them? Name one kind of patient it would not help or might frustrate, and say why.
My patient is an older adult with several prescriptions who struggles to recall them at appointments. A short, plain-language list could help them prepare and notice anything to ask about. It would not help, and might frustrate, a patient who mostly takes over-the-counter medicines or gets prescriptions from providers whose records are not on this server, because their list would look incomplete. To choose the idea, I asked a chat AI (Copilot Chat) for 20 app ideas, asked how someone newly diagnosed with diabetes would use them, and asked it to imagine being a 70-year-old with five medications. It said that person would use the medication list and detail view but would be confused by a blank medication section, which could mean no medications or just no data, and by unclear current versus discontinued status. That shaped my app: it shows “not listed” for missing values instead of leaving them blank.

Describe one prompt where Copilot gave you what you wanted and one where it did not. For each, say what you asked, what happened, and what you did next. If your app did not work, explain where it broke and what you think went wrong.
One prompt that worked asked Copilot to add a “Load a test patient” button, fetch one patient from the public FHIR server, and show the HTTP status and raw response. The app returned HTTP 200 and the JSON, so I moved on to checking the patient details. One that only partly worked asked for a “My medications” section and to keep the raw response visible below. The medication card appeared, but the raw response was still hidden behind a toggle. I opened the toggle by hand to check the data. I think Copilot kept the existing collapsed design instead of changing it.

Pick one thing the app or the AI claimed, such as what the data contains, what the code does, or what a field means. Explain how you checked it against the real data or the code, and what you found.
The app claimed the patient had an active prescription for Acetaminophen 325 MG Oral Tablet with no date listed. I compared the card with the raw MedicationRequest JSON. The name and status (“active”) matched, and there was no authoredOn field. There was a lastUpdated value (2026-12-07), but that is when the server record changed, not when the medicine was prescribed, so “not listed” was correct.

What would have to be true before you would let a real patient use this app? Cover at least one safety or accuracy risk from your use case card, and who besides you should review the app. Then say what you would do differently the next time you build something with AI.
Before a real patient used this, it would need secure login so people see only their own record, testing with records that have missing, stopped, or multiple medications, and a clear warning that the list may be incomplete and should be confirmed with a pharmacist or doctor. A pharmacist or clinician, a privacy officer, and patients like the one on my card should review it. Next time I would check each requirement in my prompt separately, since a change can look successful while one part was skipped.

Clearly describes how AI was used in writing the reflection (which tools, for what, and what the student changed or checked), or clearly states that AI was not used for the reflection
I used Copilot Chat to brainstorm 20 app ideas and answer follow-up questions about them; I read the answers and kept the medication list idea. I used Claude to guide the setup. I used GitHub Copilot to build the app. I compared the app with the raw data using screenshots, with Claude’s help.
What I checked myself: I ran the app, opened the raw server response, and confirmed that the medication record had no authoredOn field.
