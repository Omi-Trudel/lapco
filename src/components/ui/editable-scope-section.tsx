import * as React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { AutoExpandingTextarea } from "@/components/ui/auto-expanding-textarea"
import { Plus, X, ArrowRightLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import { DeleteConfirmationDialog } from "@/components/ui/delete-confirmation-dialog"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface EditableScopeSectionProps {
  title: string;
  items: string[];
  onItemsChange: (items: string[]) => void;
  onMoveItem?: (index: number) => void;
  moveTooltip?: string;
  placeholder?: string;
  readOnly?: boolean;
  icon?: React.ReactNode;
  className?: string;
}

export function EditableScopeSection({
  title,
  items,
  onItemsChange,
  onMoveItem,
  moveTooltip = "Move item",
  placeholder = "Neuen Punkt hinzufügen...",
  readOnly = false,
  icon,
  className
}: EditableScopeSectionProps) {
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);

  const handleItemChange = (index: number, value: string) => {
    const newItems = [...items];
    newItems[index] = value;
    onItemsChange(newItems);
  };

  const handleAddItem = () => {
    onItemsChange([...items, ""]);
  };

  const handleConfirmDelete = () => {
    if (deleteIndex !== null) {
      const newItems = items.filter((_, i) => i !== deleteIndex);
      onItemsChange(newItems);
      setDeleteIndex(null);
    }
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
      
      <div className="space-y-2">
        {items.map((item, index) => (
          <div key={index} className="flex gap-1 items-start">
            <AutoExpandingTextarea
              value={item}
              onChange={(e) => handleItemChange(index, e.target.value)}
              placeholder={placeholder}
              minRows={1}
              maxRows={5}
              className="flex-1"
            />
            {onMoveItem && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => onMoveItem(index)}
                    className="h-8 w-8 p-0 text-muted-foreground hover:text-primary"
                  >
                    <ArrowRightLeft className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{moveTooltip}</TooltipContent>
              </Tooltip>
            )}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setDeleteIndex(index)}
                  className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                >
                  <X className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Delete item</TooltipContent>
            </Tooltip>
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
        
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleAddItem}
          className="flex items-center gap-2 mt-2"
        >
          <Plus className="h-4 w-4" />
          <span>Hinzufügen</span>
        </Button>
      </div>

      <DeleteConfirmationDialog
        open={deleteIndex !== null}
        onOpenChange={(open) => { if (!open) setDeleteIndex(null); }}
        onConfirm={handleConfirmDelete}
        title="Delete scope item?"
        description="Are you sure you want to delete this item? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
      />
    </div>
  );
}
