import { forwardRef, useEffect, useRef, useMemo } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { cn } from "@/lib/utils";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  rows?: number;
  "data-testid"?: string;
}

const RichTextEditor = forwardRef<ReactQuill, RichTextEditorProps>(
  ({ value, onChange, placeholder, disabled = false, className, rows = 4, "data-testid": dataTestId }, ref) => {
    const quillRef = useRef<ReactQuill>(null);

    const modules = useMemo(() => ({
      toolbar: [
        ['bold', 'italic', 'underline'],
        [{ 'list': 'ordered'}, { 'list': 'bullet' }],
        ['link'],
        ['clean']
      ],
    }), []);

    const formats = [
      'bold', 'italic', 'underline',
      'list', 'bullet',
      'link'
    ];

    // Calculate height based on rows prop
    const editorHeight = rows * 24; // Approximate line height

    useEffect(() => {
      // Inject global styles for Quill editor
      const styleId = 'quill-theme-styles';
      if (!document.getElementById(styleId)) {
        const style = document.createElement('style');
        style.id = styleId;
        style.textContent = `
          .ql-editor {
            min-height: ${editorHeight}px;
            font-family: inherit;
            font-size: 0.875rem;
            line-height: 1.25rem;
          }
          .ql-toolbar {
            border-top: 1px solid hsl(var(--border));
            border-left: 1px solid hsl(var(--border));
            border-right: 1px solid hsl(var(--border));
            border-bottom: none;
            border-top-left-radius: calc(var(--radius) - 2px);
            border-top-right-radius: calc(var(--radius) - 2px);
            background: hsl(var(--background));
          }
          .ql-container {
            border-bottom: 1px solid hsl(var(--border));
            border-left: 1px solid hsl(var(--border));
            border-right: 1px solid hsl(var(--border));
            border-top: none;
            border-bottom-left-radius: calc(var(--radius) - 2px);
            border-bottom-right-radius: calc(var(--radius) - 2px);
            background: hsl(var(--background));
          }
          .ql-editor::before {
            color: hsl(var(--muted-foreground));
            font-style: normal;
          }
          .ql-snow .ql-stroke {
            stroke: hsl(var(--foreground));
          }
          .ql-snow .ql-fill {
            fill: hsl(var(--foreground));
          }
          .ql-disabled .ql-toolbar {
            opacity: 0.6;
            pointer-events: none;
          }
          .ql-disabled .ql-editor {
            opacity: 0.6;
          }
        `;
        document.head.appendChild(style);
      }
    }, [editorHeight]);

    return (
      <div className={cn("rich-text-editor", className)} data-testid={dataTestId}>
        <ReactQuill
          ref={ref || quillRef}
          theme="snow"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          readOnly={disabled}
          modules={modules}
          formats={formats}
        />
      </div>
    );
  }
);

RichTextEditor.displayName = "RichTextEditor";

export { RichTextEditor };