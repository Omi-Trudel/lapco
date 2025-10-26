import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FileText, Upload, Plus, Search, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useOrganizationContext } from '@/providers/OrganizationProvider';
import { KYCPortalService } from '@/services/kycPortalService';
import { DocumentUploadDialog } from '@/components/kyc/DocumentUploadDialog';
import { DocumentCard } from '@/components/kyc/DocumentCard';
import { CategorySidebar } from '@/components/kyc/CategorySidebar';
import { SearchFilterBar } from '@/components/kyc/SearchFilterBar';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { OrganizationGuard } from '@/components/shared/OrganizationGuard';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import type { KYCDocumentCategory, KYCDocumentFilters } from '@/types/kyc';

export default function KYCPortal() {
  const { activeOrg } = useOrganizationContext();
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<KYCDocumentCategory | null>(null);
  const [filters, setFilters] = useState<KYCDocumentFilters>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Fetch documents
  const { data: documents, isLoading, refetch } = useQuery({
    queryKey: ['kyc-documents', activeOrg?.org_id, selectedCategory, filters],
    queryFn: async () => {
      if (!activeOrg?.org_id) return [];
      const combinedFilters = {
        ...filters,
        category: selectedCategory ? [selectedCategory] : undefined,
        search_query: searchQuery || undefined
      };
      const { data } = await KYCPortalService.getDocuments(activeOrg.org_id, combinedFilters);
      return data || [];
    },
    enabled: !!activeOrg?.org_id
  });

  // Fetch stats
  const { data: stats } = useQuery({
    queryKey: ['kyc-stats', activeOrg?.org_id],
    queryFn: async () => {
      if (!activeOrg?.org_id) return null;
      const { data } = await KYCPortalService.getDocumentStats(activeOrg.org_id);
      return data;
    },
    enabled: !!activeOrg?.org_id
  });

  const handleUploadSuccess = () => {
    refetch();
    setUploadDialogOpen(false);
  };

  return (
    <OrganizationGuard>
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 flex">
            {/* Category Sidebar */}
            <div className="w-64 border-r bg-card">
              <CategorySidebar
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                stats={stats}
              />
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col">
          {/* Header */}
          <div className="border-b bg-card">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-foreground">KYC Portal</h1>
                  <p className="text-muted-foreground mt-1">
                    Zentrale Dokumentenbibliothek für externe Rechtsberater
                  </p>
                </div>
                <Button onClick={() => setUploadDialogOpen(true)} size="lg">
                  <Upload className="w-4 h-4 mr-2" />
                  Dokument hochladen
                </Button>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-4 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Gesamt</CardDescription>
                    <CardTitle className="text-2xl">{stats?.total_documents || 0}</CardTitle>
                  </CardHeader>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Kategorien</CardDescription>
                    <CardTitle className="text-2xl">
                      {Object.values(stats?.by_category || {}).filter(v => v > 0).length}
                    </CardTitle>
                  </CardHeader>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Pflichtdokumente</CardDescription>
                    <CardTitle className="text-2xl">{stats?.mandatory_count || 0}</CardTitle>
                  </CardHeader>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Läuft bald ab</CardDescription>
                    <CardTitle className="text-2xl text-amber-600">
                      {stats?.expiring_soon_count || 0}
                    </CardTitle>
                  </CardHeader>
                </Card>
              </div>
            </div>

            {/* Search and Filters */}
            <SearchFilterBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              filters={filters}
              onFiltersChange={setFilters}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
            />
          </div>

          {/* Documents Grid/List */}
          <div className="flex-1 overflow-y-auto p-6">
            {isLoading ? (
              <LoadingSpinner />
            ) : documents && documents.length > 0 ? (
              <div className={viewMode === 'grid' 
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" 
                : "space-y-2"
              }>
                {documents.map(doc => (
                  <DocumentCard
                    key={doc.id}
                    document={doc}
                    viewMode={viewMode}
                    onUpdate={refetch}
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-center">
                <FileText className="w-16 h-16 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">
                  Keine Dokumente gefunden
                </h3>
                <p className="text-muted-foreground mb-4">
                  {selectedCategory || searchQuery
                    ? 'Versuchen Sie, Ihre Filter anzupassen'
                    : 'Laden Sie Ihr erstes Dokument hoch, um zu beginnen'}
                </p>
                <Button onClick={() => setUploadDialogOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Dokument hinzufügen
                </Button>
              </div>
            )}
          </div>
            </div>
          </main>
        </div>

        {/* Upload Dialog */}
        <DocumentUploadDialog
          open={uploadDialogOpen}
          onOpenChange={setUploadDialogOpen}
          onSuccess={handleUploadSuccess}
          organizationId={activeOrg?.org_id || ''}
        />
      </div>
    </OrganizationGuard>
  );
}
