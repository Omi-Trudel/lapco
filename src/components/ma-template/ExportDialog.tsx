import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Download, FileSpreadsheet, FileText, Mail } from "lucide-react";

interface Phase {
  id: string;
  name: string;
  assumptions: string;
  in_scope: string[];
  out_scope: string[];
}

interface WorkItem {
  id: string;
  phase_id: string;
  title: string;
  desc: string;
  fee_model: string;
  status: string;
  owner: string;
  due_date: string;
}

interface ExportDialogProps {
  open: boolean;
  onClose: () => void;
  phases: Phase[];
  workItems: WorkItem[];
}

export function ExportDialog({ open, onClose, phases, workItems }: ExportDialogProps) {
  const [selectedPhases, setSelectedPhases] = useState<string[]>(phases.map(p => p.id));
  const [exportFormat, setExportFormat] = useState<"csv" | "pdf" | "email">("csv");

  const handlePhaseToggle = (phaseId: string) => {
    setSelectedPhases(prev =>
      prev.includes(phaseId)
        ? prev.filter(id => id !== phaseId)
        : [...prev, phaseId]
    );
  };

  const handleExport = () => {
    const selectedPhasesData = phases.filter(p => selectedPhases.includes(p.id));
    const selectedWorkItems = workItems.filter(item => selectedPhases.includes(item.phase_id));

    if (exportFormat === "csv") {
      generateCSV(selectedPhasesData, selectedWorkItems);
    } else if (exportFormat === "pdf") {
      generatePDF(selectedPhasesData, selectedWorkItems);
    } else if (exportFormat === "email") {
      generateEmailTemplate(selectedPhasesData, selectedWorkItems);
    }

    onClose();
  };

  const generateCSV = (phases: Phase[], workItems: WorkItem[]) => {
    let csvContent = "Phase,Arbeitspaket,Beschreibung,Vergütungsmodell,Verantwortlicher,Fälligkeitsdatum\n";
    
    phases.forEach(phase => {
      const phaseItems = workItems.filter(item => item.phase_id === phase.id);
      phaseItems.forEach(item => {
        csvContent += `"${phase.name}","${item.title}","${item.desc}","${item.fee_model}","${item.owner}","${item.due_date}"\n`;
      });
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "ma-template-export.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const generatePDF = (phases: Phase[], workItems: WorkItem[]) => {
    // Simplified PDF generation - in a real app, you'd use a library like jsPDF
    let pdfContent = "M&A Template Export\n\n";
    
    phases.forEach(phase => {
      pdfContent += `Phase: ${phase.name}\n`;
      pdfContent += `Annahmen: ${phase.assumptions}\n\n`;
      
      const phaseItems = workItems.filter(item => item.phase_id === phase.id);
      phaseItems.forEach(item => {
        pdfContent += `- ${item.title}\n`;
        pdfContent += `  Beschreibung: ${item.desc}\n`;
        pdfContent += `  Vergütung: ${item.fee_model}\n`;
        pdfContent += `  Verantwortlich: ${item.owner}\n\n`;
      });
      
      pdfContent += "\n";
    });

    const blob = new Blob([pdfContent], { type: 'text/plain' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "ma-template-export.txt");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const generateEmailTemplate = (phases: Phase[], workItems: WorkItem[]) => {
    let emailBody = "Sehr geehrte Damen und Herren,\n\n";
    emailBody += "anbei erhalten Sie die RFP-Strukturierung für unser M&A-Mandat:\n\n";
    
    phases.forEach(phase => {
      emailBody += `${phase.name}:\n`;
      const phaseItems = workItems.filter(item => item.phase_id === phase.id);
      phaseItems.forEach(item => {
        emailBody += `- ${item.title} (${item.fee_model})\n`;
      });
      emailBody += "\n";
    });

    emailBody += "Mit freundlichen Grüßen\nIhr Legal Team";

    const mailtoLink = `mailto:?subject=M&A RFP Template&body=${encodeURIComponent(emailBody)}`;
    window.open(mailtoLink);
  };

  const getWorkItemCount = (phaseId: string) => {
    return workItems.filter(item => item.phase_id === phaseId).length;
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-legal-gray">RFP Export</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Export Format Selection */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="text-base text-legal-gray">Export-Format</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-3">
                <Button
                  variant={exportFormat === "csv" ? "professional" : "outline"}
                  onClick={() => setExportFormat("csv")}
                  className="flex flex-col items-center gap-2 h-auto py-4"
                >
                  <FileSpreadsheet className="h-5 w-5" />
                  <span className="text-xs">CSV</span>
                </Button>
                <Button
                  variant={exportFormat === "pdf" ? "professional" : "outline"}
                  onClick={() => setExportFormat("pdf")}
                  className="flex flex-col items-center gap-2 h-auto py-4"
                >
                  <FileText className="h-5 w-5" />
                  <span className="text-xs">PDF</span>
                </Button>
                <Button
                  variant={exportFormat === "email" ? "professional" : "outline"}
                  onClick={() => setExportFormat("email")}
                  className="flex flex-col items-center gap-2 h-auto py-4"
                >
                  <Mail className="h-5 w-5" />
                  <span className="text-xs">E-Mail</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Phase Selection */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="text-base text-legal-gray">Phasen auswählen</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {phases.map((phase) => (
                  <div key={phase.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Checkbox
                        id={phase.id}
                        checked={selectedPhases.includes(phase.id)}
                        onCheckedChange={() => handlePhaseToggle(phase.id)}
                      />
                      <div>
                        <label
                          htmlFor={phase.id}
                          className="text-sm font-medium text-legal-gray cursor-pointer"
                        >
                          {phase.name}
                        </label>
                        <p className="text-xs text-muted-foreground">
                          {getWorkItemCount(phase.id)} Arbeitspakete
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline">
                      {getWorkItemCount(phase.id)}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Export Summary */}
          <Card className="shadow-card bg-primary-soft/30">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-legal-gray">Export-Zusammenfassung</p>
                  <p className="text-xs text-muted-foreground">
                    {selectedPhases.length} Phasen, {workItems.filter(item => selectedPhases.includes(item.phase_id)).length} Arbeitspakete
                  </p>
                </div>
                <Badge variant="outline" className="bg-primary/10 text-primary">
                  {exportFormat.toUpperCase()}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Abbrechen
          </Button>
          <Button
            variant="professional"
            onClick={handleExport}
            disabled={selectedPhases.length === 0}
            className="flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            Exportieren
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}