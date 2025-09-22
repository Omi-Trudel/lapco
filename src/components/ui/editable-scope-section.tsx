import * as React from "react"
import { Button } from "@/components/ui/button"
import { AutoExpandingTextarea } from "@/components/ui/auto-expanding-textarea"
import { Plus, X, CheckCircle } from "lucide-react"
import { cn } from "@/lib/utils"

interface EditableScopeSectionProps {
  title: string;
  items: string[];
  onItemsChange: (items: string[]) => void;
  placeholder?: string;
  readOnly?: boolean;
  icon?: React.ReactNode;
  className?: string;
}

export function EditableScopeSection({
  title,
  items,
  onItemsChange,
  placeholder = "Neuen Punkt hinzufügen...",
  readOnly = false,
  icon,
  className
}: EditableScopeSectionProps) {
  const handleItemChange = (index: number, value: string) => {
    const newItems = [...items];
    newItems[index] = value;
    onItemsChange(newItems);
  };

  const handleAddItem = () => {
    onItemsChange([...items, ""]);
  };

  const handleRemoveItem = (index: number) => {
    const newItems = items.filter((_, i) => i !== index);
    onItemsChange(newItems);
  };

  if (readOnly) {
    return (
      <div className={cn("space-y-2", className)}>
        <h4 className="font-semibold text-legal-gray flex items-center gap-2">
          {icon}
          {title}
        </h4>
        {items.length > 0 ? (
          <ul className="space-y-1">
            {items.filter(item => item?.trim()).map((item, index) => (
              <li key={index} className="flex items-start gap-2 text-sm">
                <CheckCircle className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                <span className="text-muted-foreground">{item}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground italic">Keine Einträge</p>
        )}
      </div>
    );
  }

  return (
    <div className={cn("space-y-3", className)}>
      <h4 className="font-semibold text-legal-gray flex items-center gap-2">
        {icon}
        {title}
      </h4>
      
      <div className="flex gap-2">
        <div className="flex-1 space-y-2">
        {items.map((item, index) => (
          <div key={index} className="flex gap-2">
            <AutoExpandingTextarea
              value={item}
              onChange={(e) => handleItemChange(index, e.target.value)}
              placeholder={placeholder}
              minRows={1}
              maxRows={5}
              className="flex-1"
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => handleRemoveItem(index)}
              className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ))}
        
          {items.length === 0 && (
            <AutoExpandingTextarea
              value=""
              onChange={(e) => onItemsChange([e.target.value])}
              placeholder={placeholder}
              minRows={1}
              maxRows={5}
            />
          )}
        </div>
        
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleAddItem}
          className="h-8 w-8 p-0 mt-0"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}