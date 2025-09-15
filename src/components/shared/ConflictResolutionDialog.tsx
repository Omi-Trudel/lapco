/**
 * Conflict Resolution Dialog for Work Package Conflicts
 * Phase 2: Provides UI for handling optimistic locking conflicts
 */

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle, Clock, User } from "lucide-react";
import { StandardWorkPackage } from "@/types/workpackage";

interface ConflictResolutionDialogProps {
  open: boolean;
  onClose: () => void;
  localWorkPackage?: StandardWorkPackage;
  remoteWorkPackage?: StandardWorkPackage;
  conflictInfo?: {
    lastModifiedBy?: string;
    conflictingVersion?: number;
    message?: string;
  };
  onResolve: (resolution: 'keep_local' | 'accept_remote') => void;
}

export function ConflictResolutionDialog({
  open,
  onClose,
  localWorkPackage,
  remoteWorkPackage,
  conflictInfo,
  onResolve
}: ConflictResolutionDialogProps) {
  
  const handleResolve = (resolution: 'keep_local' | 'accept_remote') => {
    onResolve(resolution);
    onClose();
  };

  // Early return if no local work package data
  if (!localWorkPackage) {
    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Fehler</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm">Arbeitspaket-Daten sind nicht verfügbar.</p>
          </div>
          <DialogFooter>
            <Button onClick={onClose}>Schließen</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-yellow-500" />
            Konflikt erkannt
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Conflict Information */}
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              {conflictInfo?.message || "Das Arbeitspaket wurde von einem anderen Benutzer geändert, während Sie daran gearbeitet haben."}
              {conflictInfo?.lastModifiedBy && (
                <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                  <User className="h-3 w-3" />
                  Zuletzt geändert von: {conflictInfo.lastModifiedBy}
                </div>
              )}
              {conflictInfo?.conflictingVersion && (
                <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  Version: {new Date(conflictInfo.conflictingVersion).toLocaleString()}
                </div>
              )}
            </AlertDescription>
          </Alert>

          {/* Side-by-side comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Local Version */}
            <div className="space-y-4">
              <h3 className="font-semibold text-green-600">Ihre Version (lokal)</h3>
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium">Titel:</label>
                    <p className="text-sm">{localWorkPackage.title}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Beschreibung:</label>
                    <p className="text-sm">{localWorkPackage.description || "Keine Beschreibung"}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Im Scope ({localWorkPackage.in_scope?.length || 0}):</label>
                    <ul className="text-sm list-disc list-inside">
                      {localWorkPackage.in_scope?.slice(0, 3).map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                      {(localWorkPackage.in_scope?.length || 0) > 3 && (
                        <li className="text-muted-foreground">... und {(localWorkPackage.in_scope?.length || 0) - 3} weitere</li>
                      )}
                    </ul>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Außerhalb Scope ({localWorkPackage.out_of_scope?.length || 0}):</label>
                    <ul className="text-sm list-disc list-inside">
                      {localWorkPackage.out_of_scope?.slice(0, 3).map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                      {(localWorkPackage.out_of_scope?.length || 0) > 3 && (
                        <li className="text-muted-foreground">... und {(localWorkPackage.out_of_scope?.length || 0) - 3} weitere</li>
                      )}
                    </ul>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Annahmen:</label>
                    <p className="text-sm">{localWorkPackage.assumptions || "Keine Annahmen"}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Remote Version */}
            <div className="space-y-4">
              <h3 className="font-semibold text-blue-600">Server Version (remote)</h3>
              {remoteWorkPackage ? (
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm font-medium">Titel:</label>
                      <p className="text-sm">{remoteWorkPackage.title}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Beschreibung:</label>
                      <p className="text-sm">{remoteWorkPackage.description || "Keine Beschreibung"}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Im Scope ({remoteWorkPackage.in_scope?.length || 0}):</label>
                      <ul className="text-sm list-disc list-inside">
                        {remoteWorkPackage.in_scope?.slice(0, 3).map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                        {(remoteWorkPackage.in_scope?.length || 0) > 3 && (
                          <li className="text-muted-foreground">... und {(remoteWorkPackage.in_scope?.length || 0) - 3} weitere</li>
                        )}
                      </ul>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Außerhalb Scope ({remoteWorkPackage.out_of_scope?.length || 0}):</label>
                      <ul className="text-sm list-disc list-inside">
                        {remoteWorkPackage.out_of_scope?.slice(0, 3).map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                        {(remoteWorkPackage.out_of_scope?.length || 0) > 3 && (
                          <li className="text-muted-foreground">... und {(remoteWorkPackage.out_of_scope?.length || 0) - 3} weitere</li>
                        )}
                      </ul>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Annahmen:</label>
                      <p className="text-sm">{remoteWorkPackage.assumptions || "Keine Annahmen"}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <p className="text-sm text-muted-foreground">
                    Server-Version nicht verfügbar. Die neueste Version wird beim nächsten Laden angezeigt.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Resolution Options */}
          <div className="space-y-4">
            <h3 className="font-semibold">Wie möchten Sie fortfahren?</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 border border-green-200 rounded-lg bg-green-50">
                <h4 className="font-medium text-green-800">Meine Änderungen behalten</h4>
                <p className="text-sm text-green-600 mt-2">
                  Ihre lokalen Änderungen werden übernommen und die Server-Version überschrieben.
                </p>
                <Button
                  onClick={() => handleResolve('keep_local')}
                  className="mt-3 w-full"
                  variant="default"
                >
                  Meine Version verwenden
                </Button>
              </div>
              
              <div className="p-4 border border-blue-200 rounded-lg bg-blue-50">
                <h4 className="font-medium text-blue-800">Server-Version übernehmen</h4>
                <p className="text-sm text-blue-600 mt-2">
                  Die Server-Version wird übernommen und Ihre lokalen Änderungen verworfen.
                </p>
                <Button
                  onClick={() => handleResolve('accept_remote')}
                  className="mt-3 w-full"
                  variant="outline"
                >
                  Server-Version verwenden
                </Button>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Abbrechen
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}