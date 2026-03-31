import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { AutoExpandingTextarea } from '@/components/ui/auto-expanding-textarea';
import { LPMTask, LPMTaskStatus, LPMTaskPriority, LPMVisibility } from '@/types/lpm';
import { LPMChecklist } from './LPMChecklist';
import { LPMSubTasks } from './LPMSubTasks';
import { LPMComments } from './LPMComments';
import { LPMAttachments } from './LPMAttachments';
import { LPMActivityLog } from './LPMActivityLog';
import { LPMProgressBar } from './LPMProgressBar';
import { format } from 'date-fns';
import { de, enUS } from 'date-fns/locale';
import { Calendar as CalendarIcon, X, Plus, Lock, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LPMTaskDrawerProps {
  task: LPMTask | null;
  allTasks: LPMTask[];
  mandateId: string;
  orgId: string;
  userId: string;
  open: boolean;
  onClose: () => void;
  onUpdate: (updates: Partial<LPMTask> & { id: string }) => void;
  readOnly?: boolean;
}

const statuses: LPMTaskStatus[] = ['not_started', 'in_progress', 'in_review', 'completed', 'on_hold'];
const priorities: LPMTaskPriority[] = ['critical', 'high', 'medium', 'low'];

const statusColors: Record<string, string> = {
  not_started: 'bg-muted text-muted-foreground',
  in_progress: 'bg-blue-500/10 text-blue-700 border-blue-500/30',
  in_review: 'bg-purple-500/10 text-purple-700 border-purple-500/30',
  completed: 'bg-green-500/10 text-green-700 border-green-500/30',
  on_hold: 'bg-yellow-500/10 text-yellow-700 border-yellow-500/30',
};

const priorityColors: Record<string, string> = {
  critical: 'bg-destructive text-destructive-foreground',
  high: 'bg-orange-500/10 text-orange-700 border-orange-500/30',
  medium: 'bg-yellow-500/10 text-yellow-700 border-yellow-500/30',
  low: 'bg-muted text-muted-foreground',
};

export function LPMTaskDrawer({
  task,
  allTasks,
  mandateId,
  orgId,
  userId,
  open,
  onClose,
  onUpdate,
  readOnly = false,
}: LPMTaskDrawerProps) {
  const { t, i18n } = useTranslation('lpm');
  const locale = i18n.language === 'de' ? de : enUS;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [newTag, setNewTag] = useState('');

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description || '');
    }
  }, [task?.id]);

  if (!task) return null;

  const handleFieldUpdate = (field: string, value: any) => {
    const updates: any = { id: task.id, [field]: value };
    
    // Auto-set progress to 100 when completing
    if (field === 'status' && value === 'completed') {
      updates.progress_percentage = 100;
      updates.completed_at = new Date().toISOString();
    }
    if (field === 'status' && value !== 'completed' && task.status === 'completed') {
      updates.completed_at = null;
    }
    
    onUpdate(updates);
  };

  const handleTitleBlur = () => {
    if (title.trim() && title !== task.title) {
      handleFieldUpdate('title', title.trim());
    }
  };

  const handleDescBlur = () => {
    if (description !== (task.description || '')) {
      handleFieldUpdate('description', description || null);
    }
  };

  const handleAddTag = () => {
    if (!newTag.trim()) return;
    const tags = [...(task.tags || []), newTag.trim()];
    handleFieldUpdate('tags', tags);
    setNewTag('');
  };

  const handleRemoveTag = (tag: string) => {
    const tags = (task.tags || []).filter(t => t !== tag);
    handleFieldUpdate('tags', tags);
  };

  return (
    <Sheet open={open} onOpenChange={(v) => { if (!v) onClose(); }}>
      <SheetContent className="w-full sm:max-w-[560px] overflow-y-auto p-0">
        <div className="p-6 space-y-5">
          {/* Status selector */}
          <div className="flex flex-wrap gap-1.5">
            {statuses.map(s => (
              <Badge
                key={s}
                variant="outline"
                className={cn(
                  'cursor-pointer text-xs px-2 py-0.5 transition-all',
                  task.status === s ? statusColors[s] + ' border' : 'opacity-50 hover:opacity-80'
                )}
                onClick={() => !readOnly && handleFieldUpdate('status', s)}
              >
                {t(`status.${s}`)}
              </Badge>
            ))}
          </div>

          {/* Title */}
          <SheetHeader className="p-0">
            <SheetTitle className="sr-only">{task.title}</SheetTitle>
            <Input
              value={title}
              onChange={e => setTitle(e.target.value)}
              onBlur={handleTitleBlur}
              className="text-lg font-semibold border-none shadow-none px-0 h-auto focus-visible:ring-0"
              readOnly={readOnly}
            />
          </SheetHeader>

          {/* Meta grid */}
          <div className="grid grid-cols-2 gap-3">
            {/* Priority */}
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">{t('task.priority')}</Label>
              <Select
                value={task.priority}
                onValueChange={(v) => handleFieldUpdate('priority', v)}
                disabled={readOnly}
              >
                <SelectTrigger className="h-8 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {priorities.map(p => (
                    <SelectItem key={p} value={p}>
                      <Badge variant="outline" className={cn('text-[10px]', priorityColors[p])}>
                        {t(`priority.${p}`)}
                      </Badge>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Due date */}
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">{t('task.dueDate')}</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="h-8 w-full justify-start text-sm font-normal" disabled={readOnly}>
                    <CalendarIcon className="h-3 w-3 mr-2" />
                    {task.due_date ? format(new Date(task.due_date), 'dd.MM.yyyy') : '—'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={task.due_date ? new Date(task.due_date) : undefined}
                    onSelect={(date) => handleFieldUpdate('due_date', date ? format(date, 'yyyy-MM-dd') : null)}
                    locale={locale}
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Start date */}
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">{t('task.startDate')}</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="h-8 w-full justify-start text-sm font-normal" disabled={readOnly}>
                    <CalendarIcon className="h-3 w-3 mr-2" />
                    {task.start_date ? format(new Date(task.start_date), 'dd.MM.yyyy') : '—'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={task.start_date ? new Date(task.start_date) : undefined}
                    onSelect={(date) => handleFieldUpdate('start_date', date ? format(date, 'yyyy-MM-dd') : null)}
                    locale={locale}
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Estimated hours */}
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">{t('task.estimatedHours')}</Label>
              <Input
                type="number"
                min={0}
                step={0.5}
                value={task.estimated_hours ?? ''}
                onChange={e => handleFieldUpdate('estimated_hours', e.target.value ? parseFloat(e.target.value) : null)}
                className="h-8 text-sm"
                readOnly={readOnly}
              />
            </div>

            {/* Visibility */}
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">{t('task.visibility')}</Label>
              <Select
                value={task.visibility}
                onValueChange={(v) => handleFieldUpdate('visibility', v as LPMVisibility)}
                disabled={readOnly}
              >
                <SelectTrigger className="h-8 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="shared">
                    <span className="flex items-center gap-1">
                      <Globe className="h-3 w-3" /> {t('task.shared')}
                    </span>
                  </SelectItem>
                  <SelectItem value="internal_only">
                    <span className="flex items-center gap-1">
                      <Lock className="h-3 w-3" /> {t('task.internalOnly')}
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Progress mode */}
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">{t('task.progressMode')}</Label>
              <Select
                value={task.progress_calculation_mode}
                onValueChange={(v) => handleFieldUpdate('progress_calculation_mode', v)}
                disabled={readOnly}
              >
                <SelectTrigger className="h-8 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="manual">{t('task.manual')}</SelectItem>
                  <SelectItem value="subtask_based">{t('task.subtaskBased')}</SelectItem>
                  <SelectItem value="checklist_based">{t('task.checklistBased')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Progress */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-muted-foreground">{t('task.progress')}</Label>
              <span className="text-xs font-medium">{task.progress_percentage}%</span>
            </div>
            <LPMProgressBar value={task.progress_percentage} size="md" />
            {task.progress_calculation_mode === 'manual' && !readOnly && (
              <Slider
                value={[task.progress_percentage]}
                onValueChange={([v]) => handleFieldUpdate('progress_percentage', v)}
                max={100}
                step={5}
                className="mt-1"
              />
            )}
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">{t('task.tags')}</Label>
            <div className="flex flex-wrap gap-1">
              {(task.tags || []).map(tag => (
                <Badge key={tag} variant="secondary" className="text-xs">
                  {tag}
                  {!readOnly && (
                    <button onClick={() => handleRemoveTag(tag)} className="ml-1">
                      <X className="h-2.5 w-2.5" />
                    </button>
                  )}
                </Badge>
              ))}
              {!readOnly && (
                <div className="flex gap-1">
                  <Input
                    placeholder={t('task.addTag')}
                    value={newTag}
                    onChange={e => setNewTag(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleAddTag()}
                    className="h-6 w-24 text-xs"
                  />
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Description */}
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">{t('task.description')}</Label>
            <AutoExpandingTextarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              onBlur={handleDescBlur}
              placeholder={t('task.description')}
              minRows={3}
              maxRows={8}
              className="text-sm"
              readOnly={readOnly}
            />
          </div>

          <Separator />

          {/* Checklist */}
          <LPMChecklist taskId={task.id} readOnly={readOnly} />

          <Separator />

          {/* Sub-tasks */}
          <LPMSubTasks
            parentTask={task}
            allTasks={allTasks}
            mandateId={mandateId}
            orgId={orgId}
            userId={userId}
            readOnly={readOnly}
          />

          <Separator />

          {/* Attachments */}
          <LPMAttachments taskId={task.id} orgId={orgId} readOnly={readOnly} />

          <Separator />

          {/* Comments */}
          <LPMComments taskId={task.id} orgId={orgId} readOnly={readOnly} />

          <Separator />

          {/* Activity Log */}
          <LPMActivityLog taskId={task.id} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
