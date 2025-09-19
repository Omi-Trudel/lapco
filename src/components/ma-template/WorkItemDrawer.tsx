import { useState } from "react";
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle,
  SheetFooter 
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Circle, FileText, DollarSign, List } from "lucide-react";
import { formatGermanCurrency, parseGermanCurrency } from '@/utils/currencyUtils';
import { PRICING_TYPE_VALUES, PRICING_TYPE_LABELS } from '@/constants/pricingTypes';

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

interface Phase {
  id: string;
  name: string;
  assumptions: string;
  in_scope: string[];
  out_scope: string[];
}

interface WorkItemDrawerProps {
  item: WorkItem;
  phase: Phase;
  open: boolean;
  onClose: () => void;
  onSave: (item: WorkItem) => void;
}

const feeModelOptions = [
  { value: PRICING_TYPE_LABELS[PRICING_TYPE_VALUES.AUFWAND], label: "Aufwand (Stundenbasiert)", color: "bg-primary/10 text-primary" },
  { value: PRICING_TYPE_LABELS[PRICING_TYPE_VALUES.FESTPREIS], label: "Festpreis (Pauschale)", color: "bg-accent/10 text-accent" },
  { value: PRICING_TYPE_LABELS[PRICING_TYPE_VALUES.CAP], label: "Cap (Budgetobergrenze)", color: "bg-warning/10 text-warning" }
];

const seniorityLevels = [
  { key: "equity_partner", label: "Equity Partner", rate: 1000 },
  { key: "partner", label: "Partner", rate: 750 },
  { key: "counsel", label: "Counsel", rate: 600 },
  { key: "senior_associate", label: "Senior Associate", rate: 450 },
  { key: "associate", label: "Associate", rate: 350 },
  { key: "junior_associate", label: "Junior Associate", rate: 250 }
];

export function WorkItemDrawer({ item, phase, open, onClose, onSave }: WorkItemDrawerProps) {
  const [editedItem, setEditedItem] = useState<WorkItem>(item);
  const [rates, setRates] = useState(() => {
    const initialRates: { [key: string]: number } = {};
    seniorityLevels.forEach(level => {
      initialRates[level.key] = level.rate;
    });
    return initialRates;
  });
  const [fixedFee, setFixedFee] = useState(50000);
  const [capAmount, setCapAmount] = useState(100000);
  
  // Display states for currency formatting
  const [ratesDisplay, setRatesDisplay] = useState<{ [key: string]: string }>(() => {
    const initialDisplay: { [key: string]: string } = {};
    seniorityLevels.forEach(level => {
      initialDisplay[level.key] = formatGermanCurrency(level.rate);
    });
    return initialDisplay;
  });
  const [fixedFeeDisplay, setFixedFeeDisplay] = useState(formatGermanCurrency(50000));
  const [capAmountDisplay, setCapAmountDisplay] = useState(formatGermanCurrency(100000));

  const handleSave = () => {
    onSave(editedItem);
  };

  const handleFeeModelChange = (value: string) => {
    setEditedItem(prev => ({ ...prev, fee_model: value }));
  };

  const updateRate = (level: string, value: string) => {
    setRatesDisplay(prev => ({ ...prev, [level]: value }));
    const numValue = parseGermanCurrency(value);
    if (numValue !== null) {
      setRates(prev => ({ ...prev, [level]: numValue }));
    }
  };

  const handleRateBlur = (level: string) => {
    const numValue = parseGermanCurrency(ratesDisplay[level]);
    if (numValue !== null) {
      const formatted = formatGermanCurrency(numValue);
      setRatesDisplay(prev => ({ ...prev, [level]: formatted }));
    }
  };

  const handleFixedFeeChange = (value: string) => {
    setFixedFeeDisplay(value);
    const numValue = parseGermanCurrency(value);
    if (numValue !== null) {
      setFixedFee(numValue);
    }
  };

  const handleFixedFeeBlur = () => {
    const numValue = parseGermanCurrency(fixedFeeDisplay);
    if (numValue !== null) {
      const formatted = formatGermanCurrency(numValue);
      setFixedFeeDisplay(formatted);
    }
  };

  const handleCapAmountChange = (value: string) => {
    setCapAmountDisplay(value);
    const numValue = parseGermanCurrency(value);
    if (numValue !== null) {
      setCapAmount(numValue);
    }
  };

  const handleCapAmountBlur = () => {
    const numValue = parseGermanCurrency(capAmountDisplay);
    if (numValue !== null) {
      const formatted = formatGermanCurrency(numValue);
      setCapAmountDisplay(formatted);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-[600px] sm:max-w-[600px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="text-legal-gray">{editedItem.title}</SheetTitle>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              {phase.name}
            </Badge>
            <Badge 
              variant="outline" 
              className={`text-xs ${
                editedItem.fee_model === 'Aufwand' ? 'bg-primary/10 text-primary' :
                editedItem.fee_model === 'Festpreis' ? 'bg-accent/10 text-accent' :
                'bg-warning/10 text-warning'
              }`}
            >
              {editedItem.fee_model}
            </Badge>
          </div>
        </SheetHeader>

        <div className="py-6">
          <Tabs defaultValue="description" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="description" className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Beschreibung
              </TabsTrigger>
              <TabsTrigger value="scope" className="flex items-center gap-2">
                <List className="h-4 w-4" />
                Scope
              </TabsTrigger>
              <TabsTrigger value="pricing" className="flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Vergütung
              </TabsTrigger>
            </TabsList>

            <TabsContent value="description" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Titel</Label>
                <Input
                  id="title"
                  value={editedItem.title}
                  onChange={(e) => setEditedItem(prev => ({ ...prev, title: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Beschreibung</Label>
                <Textarea
                  id="description"
                  value={(editedItem.desc || '').replace('Zeitplan und Meilensteine definieren', '').trim()}
                  onChange={(e) => setEditedItem(prev => ({ ...prev, desc: e.target.value }))}
                  rows={4}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="owner">Verantwortlicher</Label>
                  <Input
                    id="owner"
                    value={editedItem.owner}
                    onChange={(e) => setEditedItem(prev => ({ ...prev, owner: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="due_date">Fälligkeitsdatum</Label>
                  <Input
                    id="due_date"
                    type="date"
                    value={editedItem.due_date}
                    onChange={(e) => setEditedItem(prev => ({ ...prev, due_date: e.target.value }))}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="scope" className="space-y-4">
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle className="text-base text-legal-gray">Phasen-Annahmen</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{phase.assumptions}</p>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="shadow-card border-success/20">
                  <CardHeader>
                    <CardTitle className="text-base text-legal-gray flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-success" />
                      In Scope
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {phase.in_scope.map((item, index) => (
                        <li key={index} className="flex items-start gap-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                          <span className="text-muted-foreground">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>

                <Card className="shadow-card border-muted/20">
                  <CardHeader>
                    <CardTitle className="text-base text-legal-gray flex items-center gap-2">
                      <Circle className="h-4 w-4 text-muted-foreground" />
                      Out of Scope
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {phase.out_scope.map((item, index) => (
                        <li key={index} className="flex items-start gap-2 text-sm">
                          <Circle className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                          <span className="text-muted-foreground">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="pricing" className="space-y-4">
              <div className="space-y-2">
                <Label>Vergütungsmodell</Label>
                <Select value={editedItem.fee_model} onValueChange={handleFeeModelChange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {feeModelOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className={`text-xs ${option.color}`}>
                            {option.value}
                          </Badge>
                          <span>{option.label}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {editedItem.fee_model === "Aufwand" && (
                <Card className="shadow-card">
                  <CardHeader>
                    <CardTitle className="text-base text-legal-gray">Stundensätze (EUR/h)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 gap-4">
                      {seniorityLevels.map((level) => (
                        <div key={level.key} className="flex items-center justify-between">
                          <Label className="text-sm font-medium">{level.label}:</Label>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">€</span>
                            <Input
                              type="text"
                              value={ratesDisplay[level.key]}
                              onChange={(e) => updateRate(level.key, e.target.value)}
                              onBlur={() => handleRateBlur(level.key)}
                              className="w-24 text-right"
                              placeholder="0,00"
                            />
                            <span className="text-sm text-muted-foreground">/h</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {editedItem.fee_model === "Festpreis" && (
                <Card className="shadow-card">
                  <CardHeader>
                    <CardTitle className="text-base text-legal-gray">Pauschalbetrag</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">€</span>
                      <Input
                        type="text"
                        value={fixedFeeDisplay}
                        onChange={(e) => handleFixedFeeChange(e.target.value)}
                        onBlur={handleFixedFeeBlur}
                        className="text-right"
                        placeholder="0,00"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      Fester Betrag für das gesamte Arbeitspaket, unabhängig vom tatsächlichen Zeitaufwand.
                    </p>
                  </CardContent>
                </Card>
              )}

              {editedItem.fee_model === "Cap" && (
                <Card className="shadow-card">
                  <CardHeader>
                    <CardTitle className="text-base text-legal-gray">Cap-Budget mit Stundensätzen</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Hours and rates breakdown by seniority */}
                    <div className="space-y-3">
                      {seniorityLevels.map((level) => (
                        <div key={level.key} className="flex items-center gap-2 text-sm">
                          <span className="w-32 text-left font-medium">{level.label}:</span>
                          <Input
                            type="number"
                            placeholder="Hours"
                            className="w-20"
                            min="0"
                          />
                          <span className="text-sm text-muted-foreground whitespace-nowrap">hrs @</span>
                          <Input
                            type="text"
                            placeholder="0,00"
                            className="w-28"
                            value={ratesDisplay[level.key]}
                            onChange={(e) => updateRate(level.key, e.target.value)}
                            onBlur={() => handleRateBlur(level.key)}
                          />
                          <span className="text-sm text-muted-foreground">/h</span>
                        </div>
                      ))}
                    </div>
                    
                    {/* Total cap amount */}
                    <div className="border-t pt-4">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-legal-gray">Gesamt Cap-Betrag:</span>
                        <span className="text-sm text-muted-foreground">€</span>
                        <Input
                          type="text"
                          value={capAmountDisplay}
                          onChange={(e) => handleCapAmountChange(e.target.value)}
                          onBlur={handleCapAmountBlur}
                          className="w-32 text-right font-medium"
                          placeholder="0,00"
                        />
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">
                        Maximale Kostenbegrenzung bei stundenbasierter Abrechnung. Über diese Grenze hinaus fallen keine weiteren Kosten an.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>

        <SheetFooter>
          <Button variant="outline" onClick={onClose}>
            Abbrechen
          </Button>
          <Button variant="professional" onClick={handleSave}>
            Speichern
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}