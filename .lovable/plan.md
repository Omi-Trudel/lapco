

## Replace "Mandate" with "Matter" in English Locale Files

All English translation files still contain ~50 instances of "Mandate/mandate" that should read "Matter/matter". The German files stay unchanged.

### Files and Changes

**1. `src/i18n/locales/en/dashboard.json`**
- `"activeMandates"` value: "Active Mandates" → "Active Matters"
- `"viewAllMandates"` value: "View All Mandates" → "View All Matters"
- `"noActiveMandates"` value: "No active mandates" → "No active matters"
- `"quickStartActions.mandates"` value: "Mandates" → "Matters"
- `"quickStartActions.mandatesDesc"` value: keep as-is (already says "legal matters")
- `"quickStartActions.templatesDesc"` value: "Manage mandate templates" → "Manage matter templates"

**2. `src/i18n/locales/en/rfp.json`**
- `startpoint.selectMandate`: "Select Mandate" → "Select Matter"
- `startpoint.mandateDetails`: "Mandate Details" → "Matter Details"
- `startpoint.createRfpForMandate`: "Create RFP for this Mandate" → "Create RFP for this Matter"
- `startpoint.selectOrCreate`: "Select an active mandate or create a new one." → "Select an active matter or create a new one."
- `startpoint.createNewMandate`: "Create New Mandate" → "Create New Matter"
- `startpoint.newMandateTitle`: "Create New Mandate" → "Create New Matter"
- `startpoint.mandateTitle`: keep key name, value stays "Title"
- `startpoint.mandateType`: "Mandate Type" → "Matter Type"
- `startpoint.selectMandateType`: "Select mandate type" → "Select matter type"
- `startpoint.newMandate`: "New Mandate" → "New Matter"
- `startpoint.mustBeLoggedIn`: "...to create a mandate" → "...to create a matter"
- `startpoint.mandateUpdated`: "Mandate successfully updated!..." → "Matter successfully updated!..."
- `startpoint.mandateCreated`: "Mandate successfully created!..." → "Matter successfully created!..."
- `startpoint.errorSavingMandate`: "Error saving mandate" → "Error saving matter"
- `startpoint.selectMandateBefore`: "Please select a mandate before proceeding." → "Please select a matter before proceeding."
- `startpoint.errorCreatingTemplate`: "Error creating mandate template" → "Error creating matter template"
- `startpoint.noActiveMandates`: "No active mandates found" → "No active matters found"
- `startpoint.errorLoadingMandates`: "Error loading mandates" → "Error loading matters"
- `structure.mandateSummary`: "Mandate Summary" → "Matter Summary"
- `structure.mandateTitle`: "Mandate Title" → "Matter Title"
- `structure.editableOnlyInMandate`: "Only editable in mandate" → "Only editable in matter"
- `structure.titleEditNote`: "...on the mandate page." → "...on the matter page."
- `structure.objectivesPlaceholder`: "...mandate objectives..." → "...matter objectives..."
- `structure.enterGoal`: "Enter mandate goal..." → "Enter matter goal..."
- `structure.totalPrice`: "Total Price (Fixed price for entire mandate)" → "Total Price (Fixed price for entire matter)"
- `reviewSend.mandateSummary`: "Mandate Summary" → "Matter Summary"
- `aiScoping.mandateDescription`: "Mandate Description" → "Matter Description"
- `aiScoping.mandateDescPlaceholder`: "Describe the legal issue..." (keep as-is, no "mandate" word)
- `aiScoping.mandateSummary`: "Mandate Summary" → "Matter Summary"
- `deiQuestions.q4`: "...in your mandate handling?" → "...in your matter handling?"

**3. `src/i18n/locales/en/invoices.json`**
- `filters.searchPlaceholder`: "...mandate, or provider..." → "...matter, or provider..."
- `filters.allMandates`: "All Mandates" → "All Matters"
- `table.mandate`: "Mandate" → "Matter"

**4. `src/i18n/locales/en/providers.json`**
- `mandateCount`: "Mandates" → "Matters"
- `crud.mandateCount`: "Mandate Count" → "Matter Count"

**5. `src/i18n/locales/en/auctions.json`**
- `subtitle`: "...for legal mandates" → "...for legal matters"

**6. `src/i18n/locales/en/budget.json`**
- `exportDialog.includeCommitments`: "Include mandate commitments" → "Include matter commitments"

No code logic changes needed — only English translation value strings are updated. JSON keys remain unchanged for backward compatibility.

