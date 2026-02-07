import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Users, ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";
import { SENIORITY_LEVELS } from "@/constants/seniorityLevels";
import { SUPPORTED_CURRENCIES } from "@/constants/currencies";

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

interface RFPTeamStaffingProps {
  members: TeamStaffingMember[];
  onChange: (members: TeamStaffingMember[]) => void;
  workPackages: WorkPackageOption[];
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

export function RFPTeamStaffing({ members, onChange, workPackages }: RFPTeamStaffingProps) {
  const { t } = useTranslation("rfp");

  const addMember = () => {
    onChange([...members, createEmptyMember()]);
  };

  const removeMember = (id: string) => {
    onChange(members.filter((m) => m.id !== id));
  };

  const updateMember = (id: string, field: keyof TeamStaffingMember, value: any) => {
    onChange(
      members.map((m) => (m.id === id ? { ...m, [field]: value } : m))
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

  return (
    <Card className="shadow-card">
      <CardHeader>
        <CardTitle className="text-legal-gray flex items-center gap-2">
          <Users className="h-5 w-5" />
          {t("teamStaffing.title")}
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          {t("teamStaffing.description")}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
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
                    placeholder={t("teamStaffing.placeholder")}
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
                    placeholder="z.B. M&A, IP, Employment"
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
                  <WorkPackageMultiSelect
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

        <Button variant="outline" onClick={addMember} className="w-full">
          <Plus className="h-4 w-4 mr-2" />
          {t("teamStaffing.addMember")}
        </Button>
      </CardContent>
    </Card>
  );
}

/* ─── Work Package Multi-Select Popover ─── */

interface WorkPackageMultiSelectProps {
  workPackages: WorkPackageOption[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  label: string;
  selectedLabel: string;
}

function WorkPackageMultiSelect({
  workPackages,
  selectedIds,
  onToggle,
  label,
  selectedLabel,
}: WorkPackageMultiSelectProps) {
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
