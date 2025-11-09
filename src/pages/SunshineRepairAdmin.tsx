import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { 
  runCompleteRepair, 
  repairSunshineAnbieterBoards, 
  verifySunshineRepair 
} from '@/utils/repairSunshineAnbieterBoards';
import { AlertCircle, CheckCircle, Wrench, Search, Play } from 'lucide-react';

export default function SunshineRepairAdmin() {
  const [isRepairing, setIsRepairing] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [repairResult, setRepairResult] = useState<any>(null);
  const [verificationResult, setVerificationResult] = useState<any>(null);

  const handleRepair = async () => {
    try {
      setIsRepairing(true);
      setRepairResult(null);
      setVerificationResult(null);

      console.log('🚀 Starting Sunshine board repair...');
      const result = await repairSunshineAnbieterBoards();
      setRepairResult(result);

      console.log('✅ Repair completed:', result);
    } catch (error: any) {
      console.error('❌ Repair failed:', error);
      setRepairResult({
        success: false,
        boardsRepaired: 0,
        errors: [error.message],
        details: []
      });
    } finally {
      setIsRepairing(false);
    }
  };

  const handleVerify = async () => {
    try {
      setIsVerifying(true);
      setVerificationResult(null);

      console.log('🔍 Starting verification...');
      const result = await verifySunshineRepair();
      setVerificationResult(result);

      console.log('✅ Verification completed:', result);
    } catch (error: any) {
      console.error('❌ Verification failed:', error);
      setVerificationResult({
        isValid: false,
        issues: [error.message],
        samples: []
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleCompleteRepair = async () => {
    try {
      setIsRepairing(true);
      setRepairResult(null);
      setVerificationResult(null);

      console.log('🚀 Running complete repair and verification...');
      const result = await runCompleteRepair();
      
      setRepairResult(result.repair);
      setVerificationResult(result.verification);

      console.log('✅ Complete repair finished:', result);
    } catch (error: any) {
      console.error('❌ Complete repair failed:', error);
      setRepairResult({
        success: false,
        boardsRepaired: 0,
        errors: [error.message],
        details: []
      });
    } finally {
      setIsRepairing(false);
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-5xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Project Sunshine - Board Repair Admin</h1>
        <p className="text-muted-foreground">
          Emergency repair utility for anbieter boards with incorrect data
        </p>
      </div>

      <Alert className="mb-6 border-destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Critical Data Integrity Issue</AlertTitle>
        <AlertDescription>
          Anbieter boards for Project Sunshine were generated from old template data instead of 
          customized mandate work packages. This caused critical mismatches in questions, scope, 
          and pricing data. Use this utility to repair the boards.
        </AlertDescription>
      </Alert>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Project Details</CardTitle>
          <CardDescription>RFP and Mandate Information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex justify-between py-2">
            <span className="font-medium">Project Name:</span>
            <span>Project Sunshine</span>
          </div>
          <Separator />
          <div className="flex justify-between py-2">
            <span className="font-medium">RFP ID:</span>
            <span className="font-mono text-sm">8a737f9a-c350-49d0-933e-cbcc6c523b72</span>
          </div>
          <Separator />
          <div className="flex justify-between py-2">
            <span className="font-medium">Mandate ID:</span>
            <span className="font-mono text-sm">3172cf69-acb3-4a37-abb7-0ec2cc990060</span>
          </div>
          <Separator />
          <div className="flex justify-between py-2">
            <span className="font-medium">Affected Bidders:</span>
            <span>Big Law, Fixed Fee Fans</span>
          </div>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Repair Actions</CardTitle>
          <CardDescription>Run repair and verification utilities</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-3">
            <Button 
              onClick={handleCompleteRepair} 
              disabled={isRepairing || isVerifying}
              size="lg"
              className="flex-1"
            >
              <Play className="mr-2 h-4 w-4" />
              {isRepairing ? 'Running...' : 'Run Complete Repair + Verification'}
            </Button>
          </div>

          <Separator />

          <div className="flex gap-3">
            <Button 
              onClick={handleRepair} 
              disabled={isRepairing || isVerifying}
              variant="outline"
              className="flex-1"
            >
              <Wrench className="mr-2 h-4 w-4" />
              {isRepairing ? 'Repairing...' : 'Repair Boards Only'}
            </Button>

            <Button 
              onClick={handleVerify} 
              disabled={isRepairing || isVerifying}
              variant="outline"
              className="flex-1"
            >
              <Search className="mr-2 h-4 w-4" />
              {isVerifying ? 'Verifying...' : 'Verify Only'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {repairResult && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {repairResult.success ? (
                <CheckCircle className="h-5 w-5 text-green-600" />
              ) : (
                <AlertCircle className="h-5 w-5 text-destructive" />
              )}
              Repair Results
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-muted rounded-lg">
                <div className="text-sm text-muted-foreground mb-1">Status</div>
                <div className="text-2xl font-bold">
                  {repairResult.success ? (
                    <Badge variant="default" className="text-base">Success</Badge>
                  ) : (
                    <Badge variant="destructive" className="text-base">Failed</Badge>
                  )}
                </div>
              </div>
              <div className="p-4 bg-muted rounded-lg">
                <div className="text-sm text-muted-foreground mb-1">Boards Repaired</div>
                <div className="text-2xl font-bold">{repairResult.boardsRepaired}</div>
              </div>
            </div>

            {repairResult.errors && repairResult.errors.length > 0 && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Errors ({repairResult.errors.length})</AlertTitle>
                <AlertDescription>
                  <ul className="list-disc list-inside mt-2">
                    {repairResult.errors.map((error: string, i: number) => (
                      <li key={i} className="text-sm">{error}</li>
                    ))}
                  </ul>
                </AlertDescription>
              </Alert>
            )}

            {repairResult.details && repairResult.details.length > 0 && (
              <div>
                <h4 className="font-semibold mb-3">Board Details</h4>
                <div className="space-y-2">
                  {repairResult.details.map((detail: any, i: number) => (
                    <div key={i} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <div className="font-medium">{detail.anbieterName}</div>
                        <div className="text-sm text-muted-foreground">
                          Board ID: {detail.boardId.substring(0, 8)}...
                        </div>
                      </div>
                      <div>
                        {detail.status === 'repaired' ? (
                          <Badge variant="default">Repaired</Badge>
                        ) : (
                          <Badge variant="destructive">Failed</Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {verificationResult && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {verificationResult.isValid ? (
                <CheckCircle className="h-5 w-5 text-green-600" />
              ) : (
                <AlertCircle className="h-5 w-5 text-yellow-600" />
              )}
              Verification Results
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-muted rounded-lg">
              <div className="text-sm text-muted-foreground mb-1">Validation Status</div>
              <div className="text-2xl font-bold">
                {verificationResult.isValid ? (
                  <Badge variant="default" className="text-base">Valid</Badge>
                ) : (
                  <Badge variant="outline" className="text-base">Issues Found</Badge>
                )}
              </div>
            </div>

            {verificationResult.issues && verificationResult.issues.length > 0 && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Issues Found ({verificationResult.issues.length})</AlertTitle>
                <AlertDescription>
                  <ul className="list-disc list-inside mt-2">
                    {verificationResult.issues.map((issue: string, i: number) => (
                      <li key={i} className="text-sm">{issue}</li>
                    ))}
                  </ul>
                </AlertDescription>
              </Alert>
            )}

            {verificationResult.samples && verificationResult.samples.length > 0 && (
              <div>
                <h4 className="font-semibold mb-3">Sample Work Packages</h4>
                <div className="space-y-2">
                  {verificationResult.samples.map((sample: any, i: number) => (
                    <div key={i} className="p-3 border rounded-lg">
                      <div className="font-medium mb-2">{sample.title}</div>
                      <div className="grid grid-cols-3 gap-2 text-sm">
                        <div>
                          <span className="text-muted-foreground">Questions:</span>{' '}
                          <span className="font-medium">{sample.questionsCount}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Scope Items:</span>{' '}
                          <span className="font-medium">{sample.scopeItemsCount}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Pricing:</span>{' '}
                          <span className="font-medium">{sample.pricing_type}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
