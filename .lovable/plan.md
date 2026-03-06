

## Bug: `document_upload_enabled` is stripped by `QuestionTypeValidator.fixQuestion()`

### Root Cause

In `src/utils/questionTypeValidator.ts`, lines 99-104, the `fixQuestion` method constructs a new `Question` object with only four fields:

```typescript
const fixed: Question = {
  id: question.id || ...,
  text: question.text || '',
  type: preservedType,
  required: question.required || false
};
```

The `document_upload_enabled` field from the input is never copied to `fixed`. Every time questions pass through validation (which happens on render, on update, on save), this field is silently dropped.

### Fix

In `src/utils/questionTypeValidator.ts`, add `document_upload_enabled` to the constructed object at line 99-104:

```typescript
const fixed: Question = {
  id: question.id || ...,
  text: question.text || '',
  type: preservedType,
  required: question.required || false,
  document_upload_enabled: question.document_upload_enabled || false
};
```

Single file, single line change. No other files need modification.

