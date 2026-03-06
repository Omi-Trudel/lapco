

## Amended Document Upload Feature — Question-Level File Upload

### My Understanding of the Amended Requirement

The previous plan had a **separate document upload section** below the Questions block. You are now changing this fundamentally:

**Problem you identified:** If document upload is a standalone, generic feature per work package, bidders will upload irrelevant marketing materials. There is no way for the buyer to control *what* gets uploaded or to associate a specific uploaded file with a specific question.

**New approach:** Document upload is **question-driven and opt-in**. Here is the exact flow:

1. **Buyer (template/RFP editing mode):** When creating or editing a question (any type: Freitext, Checkbox, Multiple Choice), there is a new checkbox on each question: **"Dokument-Upload erforderlich"** (or similar label).
2. **When buyer activates the checkbox on a question**, it signals that the bidder must (or may) upload a document as part of answering *that specific question*.
3. **Bidder (external/answer mode):** When answering that question, the bidder sees the question answer field (text area, checkbox, or radio group) **plus** a file upload zone directly below it. The upload is clearly tied to that question.
4. **Buyer reviewing submissions:** When the buyer opens a work package to review a bidder's response, each question that had "Dokument-Upload erforderlich" shows the uploaded file(s) inline, directly associated with the question. No hunting through a pile of unstructured files.

### What Changes

**1. Data Model — `Question` interface in `src/types/workpackage.ts`**

Add a single boolean field to the existing `Question` interface:

```typescript
export interface Question {
  id: string;
  text: string;
  type: "text" | "checkbox" | "multiple_choice";
  options?: string[];
  required?: boolean;
  document_upload_enabled?: boolean; // NEW — buyer opts in per question
}
```

No separate `RequiredDocument` type. No separate `required_documents` array on `StandardWorkPackage`. The upload capability lives on the question itself.

**2. UI — Buyer side (`EnhancedQuestionEditor.tsx`, edit mode)**

In `renderEditMode`, add a checkbox next to the existing "Pflichtfeld" switch for each question:

```
[x] Dokument-Upload aktivieren
```

When checked, sets `question.document_upload_enabled = true`. This is stored in the JSONB alongside all other question data — no new DB columns needed.

**3. UI — Bidder side (`EnhancedQuestionEditor.tsx`, answer mode)**

In `renderAnswerMode`, after the answer input (textarea/checkbox/radio), if `question.document_upload_enabled === true`, render a file upload zone:

- Shows a drop zone or file picker (max 10MB per file)
- Files are uploaded to Supabase Storage bucket `question-documents`
- File metadata is tracked in a new `question_document_uploads` table, keyed by `question_id` + `rfp_invitation_id`
- Already-uploaded files are shown with filename and delete button

**4. UI — Buyer review (view mode)**

In `renderAnswerMode` with `mode === 'view'`, if `question.document_upload_enabled`, show read-only list of uploaded files with download links (signed URLs from Supabase Storage).

**5. Database & Storage**

| Resource | Details |
|----------|---------|
| Storage bucket | `question-documents` (10MB file size limit) |
| New table | `question_document_uploads` — `id`, `rfp_invitation_id`, `work_package_id`, `question_id`, `file_name`, `file_path`, `file_size`, `mime_type`, `uploaded_by`, `created_at` |
| RLS | Bidders: CRUD own uploads (matched by `uploaded_by`). Buyers: read all uploads for their RFPs (joined through `rfp_invitations → rfps → user_id`). |

**6. Template data files**

No changes needed to `src/data/*.ts` files. The `document_upload_enabled` field is optional and defaults to `false`/`undefined`. Existing questions without it simply don't show the upload option.

**7. Files to modify**

| File | Change |
|------|--------|
| `src/types/workpackage.ts` | Add `document_upload_enabled?: boolean` to `Question` |
| `src/components/shared/EnhancedQuestionEditor.tsx` | Add checkbox in edit mode; add upload zone in answer mode; show files in view mode |
| New: `src/components/shared/QuestionDocumentUpload.tsx` | Upload/download component used per question |
| Migration SQL | Create storage bucket + `question_document_uploads` table + RLS policies |

**8. What does NOT change**

- No changes to Kanban boards, proposal comparison, or auction logic
- No separate "Document Requirements Editor" component (previous plan scrapped)
- No `required_documents` array on `StandardWorkPackage` (previous plan scrapped)
- No changes to template data files
- Template inheritance works automatically (the boolean is part of JSONB question data)

