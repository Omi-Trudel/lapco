import React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';

interface BoardLoadingSkeletonProps {
  stage: 'verifying' | 'loading_data' | 'processing' | 'preparing_submissions' | 'complete';
  progress: number;
  message: string;
}

export function BoardLoadingSkeleton({ stage, progress, message }: BoardLoadingSkeletonProps) {
  const getStageIcon = (currentStage: string) => {
    const stages = ['verifying', 'loading_data', 'processing', 'preparing_submissions', 'complete'];
    const currentIndex = stages.indexOf(currentStage);
    
    return stages.map((stageName, index) => (
      <div
        key={stageName}
        className={`w-3 h-3 rounded-full ${
          index <= currentIndex ? 'bg-primary' : 'bg-muted'
        } transition-colors duration-300`}
      />
    ));
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header Skeleton */}
      <div className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Skeleton className="h-8 w-24" />
              <div className="border-l h-6 border-border" />
              <div className="space-y-2">
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-4 w-32" />
              </div>
            </div>
            <Skeleton className="h-4 w-40" />
          </div>
        </div>
      </div>

      {/* Loading Progress */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="text-center space-y-4">
              <h2 className="text-lg font-medium">Board wird geladen...</h2>
              
              {/* Stage indicators */}
              <div className="flex justify-center items-center gap-2 mb-4">
                {getStageIcon(stage)}
              </div>
              
              {/* Progress bar */}
              <div className="space-y-2">
                <Progress value={progress} className="h-2" />
                <p className="text-sm text-muted-foreground">{message}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Board Structure Skeleton */}
        <div className="space-y-6">
          {/* Phase columns skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((phase) => (
              <Card key={phase} className="min-h-[400px]">
                <CardHeader>
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-4 w-48" />
                </CardHeader>
                <CardContent className="space-y-3">
                  {[1, 2, 3, 4].map((wp) => (
                    <div key={wp} className="p-3 border rounded-lg space-y-2">
                      <Skeleton className="h-5 w-full" />
                      <Skeleton className="h-4 w-3/4" />
                      <div className="flex gap-2">
                        <Skeleton className="h-6 w-16" />
                        <Skeleton className="h-6 w-20" />
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Optimistic loading hints */}
      {progress > 60 && (
        <div className="fixed bottom-4 right-4 bg-card border rounded-lg p-3 shadow-lg">
          <div className="flex items-center gap-2 text-sm">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
            <span>Preparing workspace...</span>
          </div>
        </div>
      )}
    </div>
  );
}