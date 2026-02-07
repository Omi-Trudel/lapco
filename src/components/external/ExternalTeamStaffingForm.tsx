import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Plus, Trash2, Users, ChevronDown, ChevronRight, Save } from "lucide-react";
import { useTranslation } from "react-i18next";
import { SENIORITY_LEVELS } from "@/constants/seniorityLevels";
import { SUPPORTED_CURRENCIES } from "@/constants/currencies";
import { useToast } from "@/hooks/use-toast";

export interface TeamStaffingMember {
  id: string;
  name: string;
  seniorityLevel: string;
  legalArea: string;
  currency: string;
  hourlyRate: number | null;
  workPackageIds: string[];
}

interface WorkPackageOption {
  id: string;
  title: string;
  bucket_id?: string;
}

interface ExternalTeamStaffingFormProps {
  initialMembers: TeamStaffingMember[];
  workPackages: WorkPackageOption[];
  onSave: (members: TeamStaffingMember[]) => Promise<{ success: boolean }>;
}

const createEmptyMember = (): TeamStaffingMember => ({
  id: `ts-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
  name: "",
  seniorityLevel: "associate_4",
  legalArea: "",
  currency: "EUR",
  hourlyRate: null,
  workPackageIds: [],
});

export function ExternalTeamStaffingForm({
  initialMembers,
  workPackages,
  onSave,
}: ExternalTeamStaffingFormProps) {
  const { t } = useTranslation("rfp");
  const { toast } = useToast();
  const [members, setMembers] = useState<TeamStaffingMember[]>(initialMembers);
  const [isOpen, setIsOpen] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setMembers(initialMembers);
  }, [initialMembers]);

  const addMember = () => {
    setMembers((prev) => [...prev, createEmptyMember()]);
  };

  const removeMember = (id: string) => {
    setMembers((prev) => prev.filter((m) => m.id !== id));
  };

  const updateMember = (id: string, field: keyof TeamStaffingMember, value: any) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, [field]: value } : m))
    );
  };

  const toggleWorkPackage = (memberId: string, wpId: string) => {
    const member = members.find((m) => m.id === memberId);
    if (!member) return;
    const current = member.workPackageIds;
    const updated = current.includes(wpId)
      ? current.filter((id) => id !== wpId)
      : [...current, wpId];
    updateMember(memberId, "workPackageIds", updated);
  };

  const handleSave = useCallback(async () => {
    setIsSaving(true);
    try {
      const result = await onSave(members);
      if (result.success) {
        toast({
          title: t("teamStaffing.teamSaved"),
          description: `${members.length} ${t("teamStaffing.title")}`,
        });
      }
    } catch (error) {
      console.error("Error saving team staffing:", error);
      toast({
        title: "Error",
        description: "Could not save team staffing data",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  }, [members, onSave, t, toast]);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card>
        <CardHeader className="pb-3">
          <CollapsibleTrigger asChild>
            <button className="flex items-center justify-between w-full text-left">
              <CardTitle className="text-lg flex items-center gap-2">
                <Users className="h-5 w-5" />
                {t("teamStaffing.title")}
              </CardTitle>
              {isOpen ? (
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              ) : (
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              )}
            </button>
          </CollapsibleTrigger>
          <p className="text-sm text-muted-foreground">
            {t("teamStaffing.description")}
          </p>
        </CardHeader>
        <CollapsibleContent>
          <CardContent className="space-y-4 pt-0">
            {members.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">
                {t("teamStaffing.noMembers")}
              </p>
            ) : (
              <div className="space-y-3">
                {/* Header row */}
                <div className="hidden md:grid md:grid-cols-[1fr_1fr_1fr_100px_100px_140px_40px] gap-2 text-xs font-medium text-muted-foreground px-1">
                  <span>{t("teamStaffing.lawyerName")}</span>
                  <span>{t("teamStaffing.seniorityLevel")}</span>
                  <span>{t("teamStaffing.legalArea")}</span>
                  <span>{t("teamStaffing.currency")}</span>
                  <span>{t("teamStaffing.hourlyRate")}</span>
                  <span>{t("teamStaffing.workPackages")}</span>
                  <span />
                </div>

                {members.map((member) => (
                  <div
                    key={member.id}
                    className="grid grid-cols-1 md:grid-cols-[1fr_1fr_1fr_100px_100px_140px_40px] gap-2 items-start p-3 border rounded-lg bg-secondary/30"
                  >
                    {/* Lawyer Name */}
                    <div>
                      <Label className="md:hidden text-xs mb-1">{t("teamStaffing.lawyerName")}</Label>
                      <Input
                        value={member.name}
                        onChange={(e) => updateMember(member.id, "name", e.target.value)}
                        placeholder={t("teamStaffing.lawyerName")}
                        className="h-9"
                      />
                    </div>

                    {/* Seniority Level */}
                    <div>
                      <Label className="md:hidden text-xs mb-1">{t("teamStaffing.seniorityLevel")}</Label>
                      <Select
                        value={member.seniorityLevel}
                        onValueChange={(v) => updateMember(member.id, "seniorityLevel", v)}
                      >
                        <SelectTrigger className="h-9">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {SENIORITY_LEVELS.map((level) => (
                            <SelectItem key={level.key} value={level.key}>
                              {level.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Legal Area */}
                    <div>
                      <Label className="md:hidden text-xs mb-1">{t("teamStaffing.legalArea")}</Label>
                      <Input
                        value={member.legalArea}
                        onChange={(e) => updateMember(member.id, "legalArea", e.target.value)}
                        placeholder="z.B. M&A, IP"
                        className="h-9"
                      />
                    </div>

                    {/* Currency */}
                    <div>
                      <Label className="md:hidden text-xs mb-1">{t("teamStaffing.currency")}</Label>
                      <Select
                        value={member.currency}
                        onValueChange={(v) => updateMember(member.id, "currency", v)}
                      >
                        <SelectTrigger className="h-9">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {SUPPORTED_CURRENCIES.map((cur) => (
                            <SelectItem key={cur.code} value={cur.code}>
                              {cur.symbol} {cur.code}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Hourly Rate */}
                    <div>
                      <Label className="md:hidden text-xs mb-1">{t("teamStaffing.hourlyRate")}</Label>
                      <Input
                        type="number"
                        min={0}
                        value={member.hourlyRate ?? ""}
                        onChange={(e) =>
                          updateMember(
                            member.id,
                            "hourlyRate",
                            e.target.value ? Number(e.target.value) : null
                          )
                        }
                        placeholder="—"
                        className="h-9"
                      />
                    </div>

                    {/* Work Packages multi-select */}
                    <div>
                      <Label className="md:hidden text-xs mb-1">{t("teamStaffing.workPackages")}</Label>
                      <ExternalWorkPackageMultiSelect
                        workPackages={workPackages}
                        selectedIds={member.workPackageIds}
                        onToggle={(wpId) => toggleWorkPackage(member.id, wpId)}
                        label={t("teamStaffing.selectWorkPackages")}
                        selectedLabel={t("teamStaffing.wpSelected", { count: member.workPackageIds.length })}
                      />
                    </div>

                    {/* Remove button */}
                    <div className="flex items-center justify-center">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 text-destructive hover:text-destructive"
                        onClick={() => removeMember(member.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <Button variant="outline" onClick={addMember} className="flex-1">
                <Plus className="h-4 w-4 mr-2" />
                {t("teamStaffing.addMember")}
              </Button>
              <Button onClick={handleSave} disabled={isSaving}>
                <Save className="h-4 w-4 mr-2" />
                {t("teamStaffing.saveTeam")}
              </Button>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}

/* ─── Work Package Multi-Select Popover ─── */

interface ExternalWorkPackageMultiSelectProps {
  workPackages: WorkPackageOption[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  label: string;
  selectedLabel: string;
}

function ExternalWorkPackageMultiSelect({
  workPackages,
  selectedIds,
  onToggle,
  label,
  selectedLabel,
}: ExternalWorkPackageMultiSelectProps) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="h-9 w-full justify-between text-xs font-normal">
          {selectedIds.length > 0 ? (
            <span className="truncate">{selectedLabel}</span>
          ) : (
            <span className="text-muted-foreground truncate">{label}</span>
          )}
          <ChevronDown className="h-3 w-3 ml-1 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-2 max-h-60 overflow-y-auto" align="start">
        {workPackages.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-2">
            Keine Arbeitspakete verfügbar
          </p>
        ) : (
          <div className="space-y-1">
            {workPackages.map((wp) => (
              <label
                key={wp.id}
                className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-muted cursor-pointer"
              >
                <Checkbox
                  checked={selectedIds.includes(wp.id)}
                  onCheckedChange={() => onToggle(wp.id)}
                />
                <span className="text-sm truncate">{wp.title}</span>
              </label>
            ))}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
