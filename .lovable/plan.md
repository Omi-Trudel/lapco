

## Hardcoded German Strings Audit — Full Inventory

After scanning the entire `src/` directory, I found hardcoded German strings in **~40 files** across the application. Below is the complete table of every file, the German string(s), and the required English translation.

---

### Category 1: Status Labels & Badges

| File | German String | English Translation |
|------|--------------|---------------------|
| `src/pages/RFPs.tsx` | `"Offen"` | `"Open"` |
| `src/pages/RFPs.tsx` | `"Versendet"` | `"Sent"` |
| `src/pages/RFPs.tsx` | `"Ausstehend"` | `"Pending"` |
| `src/pages/RFPs.tsx` | `"Geschlossen"` | `"Closed"` |
| `src/pages/RFPs.tsx` | `"Auktionsbereit"` | `"Ready for Auction"` |
| `src/components/shared/BidsSubmittedCards.tsx` | `"Offen"`, `"Versendet"`, `"Ausstehend"`, `"Geschlossen"`, `"Auktionsbereit"` | Same as above |
| `src/components/shared/EnhancedWorkPackageDrawer.tsx` | `statusOptions: "Offen"`, `"In Bearbeitung"`, `"Abgeschlossen"` | `"Open"`, `"In Progress"`, `"Completed"` |
| `src/components/shared/EnhancedWorkPackageDrawer.tsx` | `feeModelOptions: "Aufwand (Stundenbasiert)"`, `"Festpreis (Pauschale)"`, `"Cap (Budgetobergrenze)"` | `"Hourly (Time-based)"`, `"Fixed Fee (Lump Sum)"`, `"Cap (Budget Ceiling)"` |
| `src/components/ma-template/WorkItemDrawer.tsx` | `"Aufwand (Stundenbasiert)"`, `"Festpreis (Pauschale)"`, `"Cap (Budgetobergrenze)"` | Same as above |
| `src/components/proposals/ComparisonStyleTable.tsx` | `"Entwurf"`, `"Nicht bereitgestellt"`, `"Anbieter ausgewählt"`, `"In Bearbeitung"` | `"Draft"`, `"Not Provided"`, `"Providers Selected"`, `"In Progress"` |

### Category 2: Invitation / Provider Stats

| File | German String | English Translation |
|------|--------------|---------------------|
| `src/pages/RFPs.tsx` | `"{n} eingeladen"` | `"{n} invited"` |
| `src/components/shared/BidsSubmittedCards.tsx` | `"{n} eingeladen"`, `"{n} eingereicht"`, `"Konflikt/e"`, `"Bereit für Reverse Auction"`, `"Fortschritt"` | `"{n} invited"`, `"{n} submitted"`, `"Conflict(s)"`, `"Ready for Reverse Auction"`, `"Progress"` |
| `src/components/shared/BidsSubmittedCards.tsx` | `"Unbenannter RFP"`, `"Unbekannt"` | `"Untitled RFP"`, `"Unknown"` |
| `src/components/providers/ProviderCard.tsx` | `"Eingeladen"` | `"Invited"` |
| `src/pages/ProposalComparison.tsx` | `"Eingeladen"` | `"Invited"` |
| `src/components/matter-dashboard/AnalyticsCharts.tsx` | `"Eingeladen"`, `"Eingereicht"`, `"Ausgewählt"` | `"Invited"`, `"Submitted"`, `"Selected"` |
| `src/components/matter-dashboard/SummaryKPIs.tsx` | `"Eingereicht / Eingeladen"` | `"Submitted / Invited"` |
| `src/pages/AuctionAuth.tsx` | `"Eingeladen als:"` | `"Invited as:"` |

### Category 3: Page Titles & Headers

| File | German String | English Translation |
|------|--------------|---------------------|
| `src/pages/LawFirmProfiles.tsx` | `"Empfohlene Kanzleien"` | `"Recommended Law Firms"` |
| `src/pages/LawFirmSearch.tsx` | `"Keine Kanzleien gefunden"` | `"No law firms found"` |
| `src/components/rfp/RFPStartpoint.tsx` | `"Mandat auswählen"`, `"Template auswählen"`, `"Vorlage auswählen"`, `"Erstellt am"`, `"Zuletzt aktualisiert"`, `"Wählen Sie eine Vorlage"` | `"Select Matter"`, `"Select Template"`, `"Select Template"`, `"Created at"`, `"Last updated"`, `"Choose a template"` |
| `src/components/proposals/WhatIfPanel.tsx` | `"Zurücksetzen"`, `"Einzelne Arbeitspakete anpassen"` | `"Reset"`, `"Adjust Individual Work Packages"` |
| `src/components/proposals/MarketIntelligencePanel.tsx` | `"Verhandlung empfohlen"`, `"Wichtige Erkenntnisse"` | `"Negotiation recommended"`, `"Key Insights"` |

### Category 4: Template Management

| File | German String | English Translation |
|------|--------------|---------------------|
| `src/components/admin/TemplateManager.tsx` | `"Fehler beim Erstellen der Vorlage"`, `"Fehler beim Speichern der Reihenfolge"`, `"Vorlage löschen"`, `"Abbrechen"`, `"Löschen"`, `"Neue Vorlage erstellen"`, `"Erstellen"`, `"Vorlage bearbeiten"`, `"Keine Berechtigung…"`, `"Beispiel Arbeitspaket"`, etc. (~15 strings) | `"Error creating template"`, `"Error saving sort order"`, `"Delete Template"`, `"Cancel"`, `"Delete"`, `"Create New Template"`, `"Create"`, `"Edit Template"`, `"No permission…"`, `"Example Work Package"`, etc. |
| `src/components/templates/EnhancedTemplateKanbanBoard.tsx` | `"Neue Vorlage"`, `"Keine Vorlagen vorhanden"`, `"Fehler beim Laden der Vorlagen"`, `"Geschlossene Vorlagen können nicht bewegt werden"`, `"Systemvorlage erfolgreich als Unternehmensvorlage kopiert"`, `"Unternehmensvorlage erfolgreich als persönliche Vorlage kopiert"`, `"Vorlage erfolgreich gelöscht"`, `"Vorlage löschen"`, `"Systemvorlagen"`, `"Unternehmensvorlagen"`, `"Meine Vorlagen"`, `"Enhanced Vorlagen-Verwaltung"` | `"New Template"`, `"No templates available"`, `"Error loading templates"`, `"Closed templates cannot be moved"`, `"System template successfully copied as company template"`, `"Company template successfully copied as personal template"`, `"Template successfully deleted"`, `"Delete Template"`, `"System Templates"`, `"Company Templates"`, `"My Templates"`, `"Enhanced Template Management"` |
| `src/components/templates/MigratedTemplateWorkflowBoard.tsx` | `"Arbeitspaket erfolgreich gespeichert"`, `"Arbeitspaket gelöscht"`, `"Mindestens eine Phase muss vorhanden bleiben"`, `"Phase gelöscht und Arbeitspakete verschoben"`, `"Template gespeichert"` | `"Work package saved successfully"`, `"Work package deleted"`, `"At least one phase must remain"`, `"Phase deleted and work packages moved"`, `"Template saved"` |

### Category 5: SRM (Supplier Relationship Management)

| File | German String | English Translation |
|------|--------------|---------------------|
| `src/components/srm/AnnualReviewDetailDialog.tsx` | `"Jahresgespräch bearbeiten"`, `"Nächstes Gespräch"`, `"Wichtige Erfolge"`, `"Zukünftige Zusammenarbeit"`, `"Das Jahresgespräch wurde erfolgreich aktualisiert"`, `"Das Jahresgespräch konnte nicht gespeichert werden"` | `"Edit Annual Review"`, `"Next Review"`, `"Key Achievements"`, `"Future Collaboration"`, `"Annual review updated successfully"`, `"Could not save annual review"` |
| `src/components/srm/AssessmentDetailDialog.tsx` | `"Bewertung bearbeiten"`, `"Gesamtbewertung"`, `"Abbrechen"`, `"Speichern"` | `"Edit Assessment"`, `"Overall Assessment"`, `"Cancel"`, `"Save"` |
| `src/components/srm/SRMReportingPanel.tsx` | Full German report text (Wiederbeauftragungsrate, Anzahl Bewertungen, etc.) | Translate entire report template |

### Category 6: KYC Portal

| File | German String | English Translation |
|------|--------------|---------------------|
| `src/pages/KYCPortal.tsx` | `"Keine Dokumente gefunden"`, `"Pflichtdokumente"`, `"Dokument hochladen"`, `"Laden Sie Ihr erstes Dokument hoch…"` | `"No documents found"`, `"Mandatory Documents"`, `"Upload Document"`, `"Upload your first document…"` |
| `src/components/kyc/DocumentCard.tsx` | `"Dokument ist nun ein Pflichtdokument"`, `"Pflichtdokument-Status entfernt"`, `"Gültig bis {date}"`, `"Ablaufdatum entfernt"`, `"Dokument gelöscht"` | `"Document is now mandatory"`, `"Mandatory status removed"`, `"Valid until {date}"`, `"Expiry date removed"`, `"Document deleted"` |

### Category 7: RFP Creation (RFPStartpoint)

| File | German String | English Translation |
|------|--------------|---------------------|
| `src/components/rfp/RFPStartpoint.tsx` | `"Fehler beim Laden der Mandate"`, `"Bitte füllen Sie alle Felder aus"`, `"Sie müssen angemeldet sein…"`, `"Fehler beim Speichern des Mandats"`, `"Bitte wählen Sie ein Mandat aus…"`, `"Fehler beim Starten des RFP-Prozesses"`, `"Fehler beim Erstellen der Mandatsvorlage"`, `"Persönliche Vorlagen"`, `"Vorlage auswählen"` | `"Error loading matters"`, `"Please fill all fields"`, `"You must be logged in…"`, `"Error saving matter"`, `"Please select a matter…"`, `"Error starting RFP process"`, `"Error creating matter template"`, `"Personal Templates"`, `"Select Template"` |

### Category 8: Law Firm CRUD

| File | German String | English Translation |
|------|--------------|---------------------|
| `src/components/lawfirms/LawFirmCrudDialog.tsx` | `"Fehler beim Laden der Daten"`, `"Bitte Name eingeben"`, `"Bitte alle Felder ausfüllen"`, `"Bitte Name und Titel eingeben"`, `"Bitte Titel und Branche eingeben"`, `"Bitte alle Pflichtfelder ausfüllen"`, `"Bitte Titel eingeben"`, `"Bitte speichern Sie zuerst die Grunddaten, bevor Sie {X} hinzufügen"` (×5 variants) | `"Error loading data"`, `"Please enter a name"`, `"Please fill all fields"`, `"Please enter name and title"`, `"Please enter title and industry"`, `"Please fill all required fields"`, `"Please enter a title"`, `"Please save the basic data first before adding {X}"` |

### Category 9: Exports & Dialogs

| File | German String | English Translation |
|------|--------------|---------------------|
| `src/components/proposals/ExportDialog.tsx` | `"Keine Auswahl"`, `"Bitte wählen Sie mindestens eine Export-Option aus"`, `"Abbrechen"` | `"No selection"`, `"Please select at least one export option"`, `"Cancel"` |
| `src/components/auctions/live/ExportDialog.tsx` | `"Export erfolgreich"`, `"JSON Export erfolgreich"`, `"Auktionsdaten wurden als JSON heruntergeladen"` | `"Export successful"`, `"JSON export successful"`, `"Auction data downloaded as JSON"` |
| `src/components/rate-cards/RateCardsOverview.tsx` | `"Keine Daten zum Exportieren verfügbar"`, `"Fehler beim Laden der Rate Cards"`, `"Rate Cards erfolgreich exportiert"` | `"No data available for export"`, `"Error loading rate cards"`, `"Rate cards exported successfully"` |

### Category 10: Guards & Misc

| File | German String | English Translation |
|------|--------------|---------------------|
| `src/components/shared/OrganizationGuard.tsx` | `"Keine aktive Organisation gefunden…"` | `"No active organization found…"` |
| `src/components/shared/ProviderOrganizationGuard.tsx` | `"Keine aktive Anbieter-Organisation gefunden…"` | `"No active provider organization found…"` |
| `src/components/shared/ConflictResolutionDialog.tsx` | `"Fehler"`, `"Server-Version nicht verfügbar…"` | `"Error"`, `"Server version not available…"` |
| `src/components/shared/EnhancedWorkPackageDrawer.tsx` | `"Als Entwurf gespeichert"`, `"Als Final markiert"`, `"Gespeichert: {X}"`, `"Keine Daten"`, `"Speichern fehlgeschlagen"`, `"Unbekannter Fehler"`, `"Keine Annahmen definiert"`, `"Maximale Kostenbegrenzung…"` | `"Saved as draft"`, `"Marked as final"`, `"Saved: {X}"`, `"No data"`, `"Save failed"`, `"Unknown error"`, `"No assumptions defined"`, `"Maximum cost limit…"` |
| `src/components/dashboard/RecentActivity.tsx` | `"Angebot ausstehend"`, `"Abgeschlossen"`, `"vor 2 Stunden"`, `"vor 1 Tag"` | `"Proposal pending"`, `"Completed"`, `"2 hours ago"`, `"1 day ago"` |
| `src/components/dashboard/ActiveMandates.tsx` | `"Noch keine aktiven Mandate."`, `"Alle Mandate anzeigen"` | `"No active matters yet."`, `"View all matters"` |
| `src/pages/ExternalAuth.tsx` | `"Sie sind eingeladen teilzunehmen an: {X}"`, `"Zugang zu RFP Ausschreibung"` | `"You are invited to participate in: {X}"`, `"Access to RFP"` |
| `src/components/admin/PricingInconsistencyRepair.tsx` | `"Identifiziere und korrigiere Inkonsistenzen…"`, `"Anbieter"`, `"Mandat"`, `"Unbekannt"` | `"Identify and fix inconsistencies…"`, `"Provider"`, `"Matter"`, `"Unknown"` |

---

### Implementation Approach

For each file listed above, the fix will follow the existing i18n pattern:
1. Add the English translation key to the appropriate namespace JSON file (e.g., `rfp.json`, `templates.json`, `providers.json`, `common.json`)
2. Add the German translation to the corresponding `de/` JSON file (preserving current German text)
3. Replace the hardcoded string with `t('namespace:key')` using the `useTranslation` hook

**Estimated scope:** ~40 files modified, ~200 hardcoded German strings replaced, ~6 namespace JSON files updated.

No structural or behavioral changes — purely string replacement with i18n keys.

