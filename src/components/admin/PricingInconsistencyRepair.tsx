import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { Loader2, AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface Inconsistency {
  board_id: string;
  rfp_id: string;
  anbieter_id: string;
  anbieter_name: string;
  mandate_title: string;
  work_package_id: string;
  work_package_title: string;
  pricing_type: string;
  pricing: string;
  fee_model: string;
  issue: string;
}

export function PricingInconsistencyRepair() {
  const [scanning, setScanning] = useState(false);
  const [repairing, setRepairing] = useState(false);
  const [inconsistencies, setInconsistencies] = useState<Inconsistency[]>([]);
  const [repairResults, setRepairResults] = useState<{ success: number; failed: number } | null>(null);
  const { toast } = useToast();

  const scanForInconsistencies = async () => {
    setScanning(true);
    setInconsistencies([]);
    setRepairResults(null);

    try {
      // Fetch all anbieter_rfp_boards with board_data
      const { data: boards, error: boardsError } = await supabase
        .from('anbieter_rfp_boards')
        .select('id, rfp_id, anbieter_id, board_data');

      if (boardsError) throw boardsError;

      // Fetch anbieter names separately
      const anbieterIds = [...new Set(boards?.map(b => b.anbieter_id).filter(Boolean))];
      const { data: anbieterData } = await supabase
        .from('anbieter')
        .select('id, name')
        .in('id', anbieterIds);

      // Create anbieter lookup map
      const anbieterMap = new Map(
        anbieterData?.map(a => [a.id, a.name]) || []
      );

      // Fetch RFPs to get mandate_ids
      const rfpIds = [...new Set(boards?.map(b => b.rfp_id).filter(Boolean))];
      const { data: rfpsData } = await supabase
        .from('rfps')
        .select('id, mandate_id')
        .in('id', rfpIds);

      // Fetch mandates to get titles
      const mandateIds = [...new Set(rfpsData?.map(r => r.mandate_id).filter(Boolean))];
      const { data: mandatesData } = await supabase
        .from('mandates')
        .select('id, title')
        .in('id', mandateIds);

      // Create lookup maps
      const rfpToMandateMap = new Map(
        rfpsData?.map(r => [r.id, r.mandate_id]) || []
      );
      const mandateMap = new Map(
        mandatesData?.map(m => [m.id, m.title]) || []
      );

      const foundInconsistencies: Inconsistency[] = [];

      boards?.forEach((board: any) => {
        const workPackages = board.board_data?.work_packages || [];
        const anbieterName = anbieterMap.get(board.anbieter_id) || 'Unknown';

        workPackages.forEach((wp: any) => {
          const pricingType = wp.pricing_type?.toLowerCase();
          const pricing = wp.pricing?.toLowerCase();
          const feeModel = wp.fee_model?.toLowerCase();

          // Detect inconsistencies
          let issue = '';

          // Case 1: pricing_type is 'cap' but pricing or fee_model is 'aufwand'
          if (pricingType === 'cap' && (pricing === 'aufwand' || feeModel === 'aufwand')) {
            issue = `pricing_type='${pricingType}' but pricing='${pricing}' or fee_model='${feeModel}'`;
          }
          // Case 2: pricing_type is 'festpreis' but pricing or fee_model differs
          else if (pricingType === 'festpreis' && (
            (pricing && pricing !== 'festpreis') || 
            (feeModel && feeModel !== 'festpreis' && feeModel !== 'fixed_fee')
          )) {
            issue = `pricing_type='${pricingType}' but pricing='${pricing}' or fee_model='${feeModel}'`;
          }
          // Case 3: pricing_type is 'aufwand' but pricing or fee_model differs
          else if (pricingType === 'aufwand' && (
            (pricing && pricing !== 'aufwand') || 
            (feeModel && feeModel !== 'aufwand' && feeModel !== 'hourly')
          )) {
            issue = `pricing_type='${pricingType}' but pricing='${pricing}' or fee_model='${feeModel}'`;
          }

          if (issue) {
            const mandateId = rfpToMandateMap.get(board.rfp_id);
            const mandateTitle = mandateId ? mandateMap.get(mandateId) : undefined;

            foundInconsistencies.push({
              board_id: board.id,
              rfp_id: board.rfp_id,
              anbieter_id: board.anbieter_id,
              anbieter_name: anbieterName,
              mandate_title: mandateTitle || 'Unbekannt',
              work_package_id: wp.id,
              work_package_title: wp.title || 'Untitled',
              pricing_type: wp.pricing_type || 'N/A',
              pricing: wp.pricing || 'N/A',
              fee_model: wp.fee_model || 'N/A',
              issue
            });
          }
        });
      });

      setInconsistencies(foundInconsistencies);

      toast({
        title: 'Scan abgeschlossen',
        description: `${foundInconsistencies.length} Inkonsistenzen gefunden`,
        variant: foundInconsistencies.length > 0 ? 'default' : 'default'
      });

    } catch (error: any) {
      console.error('[PricingInconsistencyRepair] scan error', error);
      toast({
        title: 'Scan fehlgeschlagen',
        description: error.message,
        variant: 'destructive'
      });
    } finally {
      setScanning(false);
    }
  };

  const repairAllInconsistencies = async () => {
    setRepairing(true);
    let successCount = 0;
    let failedCount = 0;

    try {
      // Group inconsistencies by board_id
      const boardGroups = inconsistencies.reduce((acc, inc) => {
        if (!acc[inc.board_id]) {
          acc[inc.board_id] = [];
        }
        acc[inc.board_id].push(inc);
        return acc;
      }, {} as Record<string, Inconsistency[]>);

      // Process each board
      for (const [boardId, boardInconsistencies] of Object.entries(boardGroups)) {
        try {
          // Fetch current board_data
          const { data: board, error: fetchError } = await supabase
            .from('anbieter_rfp_boards')
            .select('board_data')
            .eq('id', boardId)
            .single();

          if (fetchError) throw fetchError;

          const boardData = board.board_data as any;
          const workPackages = boardData?.work_packages || [];

          // Update work packages with corrections
          const updatedWorkPackages = workPackages.map((wp: any) => {
            const hasInconsistency = boardInconsistencies.some(inc => inc.work_package_id === wp.id);
            
            if (hasInconsistency) {
              const pricingType = wp.pricing_type?.toLowerCase();
              
              // Normalize pricing and fee_model to match pricing_type
              const normalizedValue = pricingType === 'festpreis' ? 'Festpreis' :
                                      pricingType === 'cap' ? 'Cap' :
                                      pricingType === 'aufwand' ? 'Aufwand' : wp.pricing_type;

              return {
                ...wp,
                pricing: normalizedValue,
                fee_model: normalizedValue
              };
            }
            
            return wp;
          });

          // Update the board
          const { error: updateError } = await supabase
            .from('anbieter_rfp_boards')
            .update({
              board_data: {
                ...boardData,
                work_packages: updatedWorkPackages
              },
              updated_at: new Date().toISOString()
            })
            .eq('id', boardId);

          if (updateError) throw updateError;

          successCount += boardInconsistencies.length;

        } catch (error: any) {
          console.error(`[PricingInconsistencyRepair] repair failed for board ${boardId}`, error);
          failedCount += boardInconsistencies.length;
        }
      }

      setRepairResults({ success: successCount, failed: failedCount });

      toast({
        title: 'Reparatur abgeschlossen',
        description: `${successCount} erfolgreich korrigiert, ${failedCount} fehlgeschlagen`,
        variant: failedCount > 0 ? 'destructive' : 'default'
      });

      // Re-scan after repair
      if (successCount > 0) {
        setTimeout(() => scanForInconsistencies(), 1000);
      }

    } catch (error: any) {
      console.error('[PricingInconsistencyRepair] repair error', error);
      toast({
        title: 'Reparatur fehlgeschlagen',
        description: error.message,
        variant: 'destructive'
      });
    } finally {
      setRepairing(false);
    }
  };

  const getPricingTypeColor = (type: string) => {
    const normalized = type?.toLowerCase();
    if (normalized === 'festpreis') return 'bg-blue-500/10 text-blue-700 border-blue-300';
    if (normalized === 'cap') return 'bg-amber-500/10 text-amber-700 border-amber-300';
    if (normalized === 'aufwand') return 'bg-purple-500/10 text-purple-700 border-purple-300';
    return 'bg-muted text-muted-foreground';
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-amber-500" />
          Pricing Type Inkonsistenz-Reparatur
        </CardTitle>
        <CardDescription>
          Identifiziere und korrigiere Inkonsistenzen zwischen pricing_type, pricing und fee_model in anbieter_rfp_boards
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button
            onClick={scanForInconsistencies}
            disabled={scanning || repairing}
            variant="outline"
          >
            {scanning ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Scanne...
              </>
            ) : (
              <>
                <RefreshCw className="mr-2 h-4 w-4" />
                Inkonsistenzen scannen
              </>
            )}
          </Button>

          {inconsistencies.length > 0 && (
            <Button
              onClick={repairAllInconsistencies}
              disabled={scanning || repairing}
              variant="default"
            >
              {repairing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Repariere...
                </>
              ) : (
                <>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Alle reparieren ({inconsistencies.length})
                </>
              )}
            </Button>
          )}
        </div>

        {/* Repair Results */}
        {repairResults && (
          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              Reparatur abgeschlossen: <strong>{repairResults.success}</strong> erfolgreich, 
              <strong className="ml-1">{repairResults.failed}</strong> fehlgeschlagen
            </AlertDescription>
          </Alert>
        )}

        {/* Inconsistencies Table */}
        {inconsistencies.length > 0 ? (
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Anbieter</TableHead>
                  <TableHead>Mandat</TableHead>
                  <TableHead>Work Package</TableHead>
                  <TableHead>pricing_type</TableHead>
                  <TableHead>pricing</TableHead>
                  <TableHead>fee_model</TableHead>
                  <TableHead>Problem</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inconsistencies.map((inc, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="font-medium">{inc.anbieter_name}</TableCell>
                    <TableCell className="text-sm">{inc.mandate_title}</TableCell>
                    <TableCell>{inc.work_package_title}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={getPricingTypeColor(inc.pricing_type)}>
                        {inc.pricing_type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={getPricingTypeColor(inc.pricing)}>
                        {inc.pricing}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={getPricingTypeColor(inc.fee_model)}>
                        {inc.fee_model}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-md">
                      {inc.issue}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : !scanning && (
          <Alert>
            <AlertDescription>
              Keine Inkonsistenzen gefunden. Klicke auf "Inkonsistenzen scannen" um zu starten.
            </AlertDescription>
          </Alert>
        )}

        {/* Info Box */}
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>Hinweis:</strong> Dieses Tool normalisiert <code>pricing</code> und <code>fee_model</code> 
            basierend auf <code>pricing_type</code>. Beispiel: Wenn <code>pricing_type='cap'</code>, 
            werden <code>pricing</code> und <code>fee_model</code> auf <code>'Cap'</code> gesetzt.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}
