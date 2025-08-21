import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ArrowLeft, 
  Download, 
  Plus,
  DollarSign,
  Clock,
  FileText,
  CheckCircle,
  Building,
  Users
} from "lucide-react";
import { KanbanBoard } from "@/components/ma-template/KanbanBoard";
import { ExportDialog } from "@/components/ma-template/ExportDialog";

// Sample M&A data structure
const phases = [
  {
    id: "preparation",
    name: "Phase 1: Vorbereitung",
    assumptions: "Deal-Rolle (Buy- oder Sell-Side) & Grundstruktur (Share/Asset) stehen grob fest; Confidentiality & Vertraulichkeit geregelt.",
    in_scope: [
      "Projekt-Kickoff, Deal-Timetable, Rollen/Workstreams",
      "LOI/Term Sheet",
      "RFP/Panel-Auswahl externer Counsel",
      "Datenraum-Setup"
    ],
    out_scope: [
      "Finanzmodellierung",
      "Steuerliche Gutachten (separate Streams)",
      "Bank-Mandatierung"
    ]
  },
  {
    id: "due-diligence",
    name: "Phase 2: Due Diligence",
    assumptions: "VDR zugänglich; Zielunternehmen kooperiert; Cut-off-Dates definiert.",
    in_scope: [
      "Rechtliche DD inkl. Corporate, Commercial, IP/IT, Employment",
      "Real Estate, Litigation, Compliance, Datenschutz",
      "Red-Flag-Report",
      "Disclosure-Koordination"
    ],
    out_scope: [
      "Finanz/Tax/Commercial DD (eigene Streams)",
      "Tiefgreifende Tech-Audits"
    ]
  },
  {
    id: "negotiation",
    name: "Phase 3: Verhandlung",
    assumptions: "DD-Findings liegen vor; Buyer/Seller Teams & Berater besetzt.",
    in_scope: [
      "Entwurf/Verhandlung Hauptvertrag (SPA/APA)",
      "Ancillary Docs, Blacklining, Issues Lists"
    ],
    out_scope: [
      "Finanzierungsdokumentation (separat)",
      "Carve-out-Implementierung"
    ]
  },
  {
    id: "signing",
    name: "Phase 4: Signing",
    assumptions: "Vertragswerk final; Bedingungen zum Signing erfüllt (ggf. vorbehaltlich Conditions).",
    in_scope: [
      "Signaturorganisation",
      "Board/Shareholder Approvals",
      "Notar/Legalisation (falls anwendbar)"
    ],
    out_scope: [
      "Closing-Conditions-Erfüllung (separate Phase)"
    ]
  },
  {
    id: "closing",
    name: "Phase 5: Closing",
    assumptions: "Conditions precedent erfüllt oder Waivers vorliegend; Funds-Flow abgestimmt.",
    in_scope: [
      "Closing Checklist, Deliverables",
      "Funds-Flow, Filings"
    ],
    out_scope: [
      "Integration (Post-Closing)"
    ]
  },
  {
    id: "post-closing",
    name: "Phase 6: Post-Closing",
    assumptions: "Transaktion vollzogen; Post-Completion-Pflichten starten.",
    in_scope: [
      "Price-Adjustments, Claims/Indemnities",
      "TSA-Management",
      "Integration-nahe Rechtsthemen"
    ],
    out_scope: [
      "Operative Integration (geführt durch PMI-Team, nicht Legal-Lead)"
    ]
  }
];

const workItems = [
  // Preparation phase
  {
    id: "prep-1",
    phase_id: "preparation",
    title: "Mandats-Kickoff & Governance",
    desc: "Projektplan, Kommunikationsregeln, Risiko-Register",
    fee_model: "Aufwand",
    status: "backlog",
    owner: "Partner A",
    due_date: "2024-02-15"
  },
  {
    id: "prep-2",
    phase_id: "preparation",
    title: "Mandats-Scoping & Budget/AFA-Rahmen",
    desc: "Leistungsrahmen, Phasen-Budget, AFA-Design",
    fee_model: "Festpreis",
    status: "backlog",
    owner: "Partner A",
    due_date: "2024-02-20"
  },
  {
    id: "prep-3",
    phase_id: "preparation",
    title: "LOI / Term Sheet",
    desc: "Entwurf/Verhandlung LOI (Exklusivität, No-Shop, Vertraulichkeit)",
    fee_model: "Aufwand",
    status: "in_progress",
    owner: "Senior Associate",
    due_date: "2024-03-01"
  },
  {
    id: "prep-4",
    phase_id: "preparation",
    title: "Berater-Onboarding & NDA",
    desc: "Onboarding externer Kanzleien, NDAs",
    fee_model: "Festpreis",
    status: "backlog",
    owner: "Associate",
    due_date: "2024-02-25"
  },
  {
    id: "prep-5",
    phase_id: "preparation",
    title: "VDR-Initialisierung",
    desc: "Struktur, Index, Rechte, Q&A-Mechanik",
    fee_model: "Cap",
    status: "review",
    owner: "Associate",
    due_date: "2024-02-28"
  },
  // Due Diligence phase
  {
    id: "dd-1",
    phase_id: "due-diligence",
    title: "DD-Planung & Checklisten",
    desc: "Scopes pro Werkstrom, Materialitäts-Schwellen",
    fee_model: "Festpreis",
    status: "backlog",
    owner: "Partner B",
    due_date: "2024-03-10"
  },
  {
    id: "dd-2",
    phase_id: "due-diligence",
    title: "Corporate & Cap Table Review",
    desc: "Satzung, Beteiligungen, Optionen",
    fee_model: "Aufwand",
    status: "backlog",
    owner: "Senior Associate",
    due_date: "2024-03-25"
  },
  {
    id: "dd-3",
    phase_id: "due-diligence",
    title: "Commercial Contracts",
    desc: "Key-Klauseln (Change-of-Control, Assignments, Termination)",
    fee_model: "Aufwand",
    status: "backlog",
    owner: "Associate",
    due_date: "2024-03-30"
  },
  {
    id: "dd-4",
    phase_id: "due-diligence",
    title: "Employment & Benefits",
    desc: "Arbeitsverträge, Betriebsräte, Pensions",
    fee_model: "Cap",
    status: "backlog",
    owner: "Senior Associate",
    due_date: "2024-04-05"
  },
  // Add more work items for other phases...
];

export default function MATemplate() {
  const [showExportDialog, setShowExportDialog] = useState(false);

  const handleExport = () => {
    setShowExportDialog(true);
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <Button
                  variant="ghost"
                  onClick={() => window.history.back()}
                  className="flex items-center gap-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Zurück
                </Button>
                <div>
                  <h1 className="text-3xl font-bold text-legal-gray">M&A-Vorlage</h1>
                  <p className="text-muted-foreground">Kanban-Vorlage zur strukturierten M&A-Mandatsvergabe</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  onClick={handleExport}
                  className="flex items-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  Als RFP exportieren
                </Button>
                <Button variant="professional">
                  Template speichern
                </Button>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <Card className="shadow-card">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary-soft">
                      <Building className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Phasen</p>
                      <p className="text-xl font-semibold text-legal-gray">{phases.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-card">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-accent-soft">
                      <FileText className="h-5 w-5 text-accent" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Arbeitspakete</p>
                      <p className="text-xl font-semibold text-legal-gray">{workItems.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-card">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-warning-soft">
                      <DollarSign className="h-5 w-5 text-warning" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Preismodelle</p>
                      <p className="text-xl font-semibold text-legal-gray">3</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-card">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-success-soft">
                      <CheckCircle className="h-5 w-5 text-success" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Abgeschlossen</p>
                      <p className="text-xl font-semibold text-legal-gray">
                        {workItems.filter(item => item.status === "done").length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Main Content */}
            <Tabs defaultValue="kanban" className="space-y-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="kanban">Kanban Board</TabsTrigger>
                <TabsTrigger value="phases">Phasen-Übersicht</TabsTrigger>
                <TabsTrigger value="pricing">Preisstruktur</TabsTrigger>
              </TabsList>

              <TabsContent value="kanban">
                <KanbanBoard phases={phases} workItems={workItems} />
              </TabsContent>

              <TabsContent value="phases">
                <div className="grid gap-6">
                  {phases.map((phase) => (
                    <Card key={phase.id} className="shadow-card">
                      <CardHeader>
                        <CardTitle className="text-legal-gray">{phase.name}</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <h4 className="font-semibold text-legal-gray mb-2">Annahmen:</h4>
                          <p className="text-sm text-muted-foreground">{phase.assumptions}</p>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <h4 className="font-semibold text-legal-gray mb-2">In Scope:</h4>
                            <ul className="space-y-1">
                              {phase.in_scope.map((item, index) => (
                                <li key={index} className="flex items-start gap-2 text-sm">
                                  <CheckCircle className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                                  <span className="text-muted-foreground">{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          
                          <div>
                            <h4 className="font-semibold text-legal-gray mb-2">Out of Scope:</h4>
                            <ul className="space-y-1">
                              {phase.out_scope.map((item, index) => (
                                <li key={index} className="flex items-start gap-2 text-sm">
                                  <div className="h-4 w-4 mt-0.5 flex-shrink-0 rounded-full border-2 border-muted" />
                                  <span className="text-muted-foreground">{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="pricing">
                <Card className="shadow-card">
                  <CardHeader>
                    <CardTitle className="text-legal-gray">Preismodell-Übersicht</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-6">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Card className="border border-primary/20">
                          <CardContent className="p-4">
                            <div className="flex items-center gap-2 mb-3">
                              <Badge variant="outline" className="border-primary text-primary">
                                Aufwand
                              </Badge>
                            </div>
                            <h4 className="font-semibold text-legal-gray mb-2">Stundenbasiert</h4>
                            <p className="text-sm text-muted-foreground mb-3">
                              Abrechnung nach tatsächlichem Zeitaufwand mit Stundensätzen je Senioritätslevel
                            </p>
                            <div className="text-xs space-y-1">
                              <div className="flex justify-between">
                                <span>Equity Partner:</span>
                                <span className="font-medium">€850-1.200/h</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Partner:</span>
                                <span className="font-medium">€650-900/h</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Senior Associate:</span>
                                <span className="font-medium">€450-650/h</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Associate:</span>
                                <span className="font-medium">€300-450/h</span>
                              </div>
                            </div>
                          </CardContent>
                        </Card>

                        <Card className="border border-accent/20">
                          <CardContent className="p-4">
                            <div className="flex items-center gap-2 mb-3">
                              <Badge variant="outline" className="border-accent text-accent">
                                Festpreis
                              </Badge>
                            </div>
                            <h4 className="font-semibold text-legal-gray mb-2">Fixed Fee</h4>
                            <p className="text-sm text-muted-foreground mb-3">
                              Pauschalbetrag für definierte Leistungspakete
                            </p>
                            <div className="text-xs space-y-1">
                              <div className="flex justify-between">
                                <span>Vorbereitung:</span>
                                <span className="font-medium">€15.000-25.000</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Due Diligence:</span>
                                <span className="font-medium">€75.000-150.000</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Verhandlung:</span>
                                <span className="font-medium">€50.000-100.000</span>
                              </div>
                            </div>
                          </CardContent>
                        </Card>

                        <Card className="border border-warning/20">
                          <CardContent className="p-4">
                            <div className="flex items-center gap-2 mb-3">
                              <Badge variant="outline" className="border-warning text-warning">
                                Cap
                              </Badge>
                            </div>
                            <h4 className="font-semibold text-legal-gray mb-2">Budgetobergrenze</h4>
                            <p className="text-sm text-muted-foreground mb-3">
                              Stundenabrechnung mit maximaler Kostengrenze
                            </p>
                            <div className="text-xs space-y-1">
                              <div className="flex justify-between">
                                <span>Standard Cap:</span>
                                <span className="font-medium">€200.000</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Complex Deal:</span>
                                <span className="font-medium">€500.000</span>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>

      <ExportDialog 
        open={showExportDialog} 
        onClose={() => setShowExportDialog(false)}
        phases={phases}
        workItems={workItems}
      />
    </div>
  );
}