import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLPMChecklist } from '@/hooks/useLPMChecklist';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Plus, Trash2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface LPMChecklistProps {
  taskId: string;
  readOnly?: boolean;
}

export function LPMChecklist({ taskId, readOnly = false }: LPMChecklistProps) {
  const { t } = useTranslation('lpm');
  const { user } = useAuth();
  const { items, addItem, updateItem, deleteItem } = useLPMChecklist(taskId);
  const [newItemTitle, setNewItemTitle] = useState('');

  const handleAdd = async () => {
    if (!newItemTitle.trim()) return;
    await addItem.mutateAsync({
      task_id: taskId,
      title: newItemTitle.trim(),
      sort_order: items.length,
    } as any);
    setNewItemTitle('');
  };

  const handleToggle = async (itemId: string, checked: boolean) => {
    await updateItem.mutateAsync({
      id: itemId,
      is_completed: checked,
      completed_at: checked ? new Date().toISOString() : null,
      completed_by: checked ? user?.id || null : null,
    } as any);
  };

  const completedCount = items.filter(i => i.is_completed).length;
  const progress = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium">{t('checklist.title')}</h4>
        {items.length > 0 && (
          <span className="text-xs text-muted-foreground">
            {completedCount}/{items.length} ({progress}%)
          </span>
        )}
      </div>

      {items.length > 0 && (
        <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      <div className="space-y-1">
        {items.map(item => (
          <div key={item.id} className="flex items-center gap-2 group py-1">
            <Checkbox
              checked={item.is_completed}
              onCheckedChange={(checked) => handleToggle(item.id, !!checked)}
              disabled={readOnly}
            />
            <span className={`text-sm flex-1 ${item.is_completed ? 'line-through text-muted-foreground' : ''}`}>
              {item.title}
            </span>
            {!readOnly && (
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => deleteItem.mutate(item.id)}
              >
                <Trash2 className="h-3 w-3 text-muted-foreground" />
              </Button>
            )}
          </div>
        ))}
      </div>

      {!readOnly && (
        <div className="flex gap-2">
          <Input
            placeholder={t('checklist.placeholder')}
            value={newItemTitle}
            onChange={e => setNewItemTitle(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAdd()}
            className="h-8 text-sm"
          />
          <Button size="sm" variant="outline" onClick={handleAdd} disabled={!newItemTitle.trim()}>
            <Plus className="h-3 w-3" />
          </Button>
        </div>
      )}
    </div>
  );
}
