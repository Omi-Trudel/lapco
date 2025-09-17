import React, { useState } from 'react';
import { UnifiedWorkPackageCard } from './UnifiedWorkPackageCard';
import { UniversalWorkPackageDrawer } from './UniversalWorkPackageDrawer';
import { UnifiedDroppableContainer } from './UnifiedDroppableContainer';
import { UnifiedBoardLayout } from './UnifiedBoardLayout';
import { StandardWorkPackage, StandardBucket } from '@/types/workpackage';

// Demo data
const sampleWorkPackage: StandardWorkPackage = {
  id: 'wp-1',
  title: 'Due Diligence Review',
  description: 'Complete legal and financial due diligence analysis',
  phase_id: 'phase-1',
  position: 1,
  status: 'open',
  activities: [], // Added activities field
  in_scope: ['Legal document review', 'Financial analysis', 'Risk assessment'],
  out_of_scope: ['Tax advisory', 'IT security audit'],
  questions: [
    { id: "q1", text: "What is the expected timeline?", type: "text" as const, required: false },
    { id: "q2", text: "Are there any regulatory concerns?", type: "text" as const, required: false }
  ],
  assumptions: 'Standard M&A transaction structure',
  pricing_type: 'aufwand',
  currency: 'EUR',
  pricing_details: {
    currency: 'EUR',
    hourly_rates: {
      partner: 750,
      senior_associate: 450,
      associate: 350
    },
    total_amount: null,
    cap_amount: null
  }
};

const sampleBoardData = {
  containers: [
    { id: 'bucket-1', title: 'Preparation', color: 'bg-blue-50 border-blue-200' },
    { id: 'bucket-2', title: 'Execution', color: 'bg-yellow-50 border-yellow-200' },
    { id: 'bucket-3', title: 'Review', color: 'bg-green-50 border-green-200' },
    { id: 'bucket-4', title: 'Completed', color: 'bg-gray-50 border-gray-200' }
  ],
  items: [sampleWorkPackage]
};

/**
 * Demo component showcasing Phase 2: Streamlined Component Architecture
 * 
 * This demonstrates how the new unified components replace multiple 
 * scattered implementations with consistent, reusable variants.
 */
export function UnifiedComponentsDemo() {
  const [selectedWorkPackage, setSelectedWorkPackage] = useState<StandardWorkPackage | null>(null);
  const [drawerMode, setDrawerMode] = useState<'template' | 'external' | 'mandate'>('template');

  const handleCardClick = (workPackage: StandardWorkPackage) => {
    setSelectedWorkPackage(workPackage);
  };

  const handleDrawerSave = (workPackage: StandardWorkPackage) => {
    console.log('Saving work package:', workPackage);
    setSelectedWorkPackage(null);
  };

  return (
    <div className="p-6 space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-legal-gray mb-4">
          Phase 2: Unified Component Architecture Demo
        </h2>
        <p className="text-muted-foreground mb-6">
          These unified components replace multiple scattered implementations with consistent, 
          reusable variants that work across all contexts.
        </p>
      </div>

      {/* Card Variants Demo */}
      <section className="space-y-4">
        <h3 className="text-lg font-semibold text-legal-gray">
          UnifiedWorkPackageCard Variants
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Template Mode */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground">Template Mode</h4>
            <UnifiedWorkPackageCard
              workPackage={sampleWorkPackage}
              variant="template"
              showDragHandle={true}
              showDeleteButton={true}
              showPricingBadge={true}
              onClick={() => handleCardClick(sampleWorkPackage)}
            />
          </div>

          {/* External/Bidder Mode */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground">External Mode</h4>
            <UnifiedWorkPackageCard
              workPackage={sampleWorkPackage}
              variant="external"
              showStatusBadge={true}
              showPricingBadge={true}
              submission={{ id: 'sub-1', status: 'draft', submitted_at: '2024-01-15' }}
              onClick={() => {
                setDrawerMode('external');
                handleCardClick(sampleWorkPackage);
              }}
            />
          </div>

          {/* Mandate Mode */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground">Mandate Mode</h4>
            <UnifiedWorkPackageCard
              workPackage={sampleWorkPackage}
              variant="mandate"
              showActivityCount={true}
              activities={[
                { status: 'done' },
                { status: 'done' },
                { status: 'open' }
              ]}
              onClick={() => {
                setDrawerMode('mandate');
                handleCardClick(sampleWorkPackage);
              }}
            />
          </div>

          {/* Compact Size */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground">Compact Size</h4>
            <UnifiedWorkPackageCard
              workPackage={sampleWorkPackage}
              variant="template"
              size="compact"
              onClick={() => handleCardClick(sampleWorkPackage)}
            />
          </div>
        </div>
      </section>

      {/* Container Demo */}
      <section className="space-y-4">
        <h3 className="text-lg font-semibold text-legal-gray">
          UnifiedDroppableContainer
        </h3>
        <div className="flex gap-4 overflow-x-auto">
          <UnifiedDroppableContainer
            container={{ id: 'demo-bucket', title: 'Demo Bucket' }}
            items={[sampleWorkPackage]}
            variant="bucket"
            showAddButton={true}
            showItemCount={true}
            renderItem={(item) => (
              <UnifiedWorkPackageCard
                key={item.id}
                workPackage={item}
                variant="template"
                size="compact"
                onClick={() => handleCardClick(item)}
              />
            )}
          />
        </div>
      </section>

      {/* Board Layout Demo */}
      <section className="space-y-4">
        <h3 className="text-lg font-semibold text-legal-gray">
          UnifiedBoardLayout
        </h3>
        <UnifiedBoardLayout
          data={sampleBoardData}
          title="Template Workflow Board"
          subtitle="Consolidated board component for all contexts"
          variant="template"
          showSaveButton={true}
          hasChanges={false}
          renderContainer={(container, items) => (
            <UnifiedDroppableContainer
              key={container.id}
              container={container}
              items={items}
              variant="bucket"
              renderItem={(item) => (
                <UnifiedWorkPackageCard
                  key={item.id}
                  workPackage={item}
                  variant="template"
                  onClick={() => handleCardClick(item)}
                />
              )}
            />
          )}
        />
      </section>

      {/* Mode Switcher */}
      <section className="space-y-4">
        <h3 className="text-lg font-semibold text-legal-gray">Drawer Mode Switcher</h3>
        <div className="flex gap-2">
          <button
            className={`px-3 py-1 rounded text-sm ${
              drawerMode === 'template' 
                ? 'bg-primary text-primary-foreground' 
                : 'bg-muted text-muted-foreground'
            }`}
            onClick={() => setDrawerMode('template')}
          >
            Template Mode
          </button>
          <button
            className={`px-3 py-1 rounded text-sm ${
              drawerMode === 'external' 
                ? 'bg-primary text-primary-foreground' 
                : 'bg-muted text-muted-foreground'
            }`}
            onClick={() => setDrawerMode('external')}
          >
            External Mode
          </button>
          <button
            className={`px-3 py-1 rounded text-sm ${
              drawerMode === 'mandate' 
                ? 'bg-primary text-primary-foreground' 
                : 'bg-muted text-muted-foreground'
            }`}
            onClick={() => setDrawerMode('mandate')}
          >
            Mandate Mode
          </button>
        </div>
      </section>

      {/* Unified Drawer */}
      <UniversalWorkPackageDrawer
        workPackage={selectedWorkPackage}
        mode={drawerMode}
        open={!!selectedWorkPackage}
        onClose={() => setSelectedWorkPackage(null)}
        onSave={handleDrawerSave}
        isExternal={drawerMode === 'external'}
        showOwnerField={drawerMode === 'mandate'}
        showDeadlineField={drawerMode === 'mandate'}
        showStatusField={drawerMode === 'mandate'}
      />
    </div>
  );
}