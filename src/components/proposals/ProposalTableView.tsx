import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { 
  TrendingDown, 
  TrendingUp, 
  Minus, 
  Eye, 
  MessageSquare, 
  CheckCircle,
  AlertCircle,
  Clock,
  DollarSign
} from 'lucide-react';
import type { ProposalData } from '@/services/proposalService';

interface ProposalTableViewProps {
  proposals: ProposalData[];
  onViewProposal: (proposal: ProposalData) => void;
  onNegotiate: (proposal: ProposalData) => void;
}

export const ProposalTableView: React.FC<ProposalTableViewProps> = ({
  proposals,
  onViewProposal,
  onNegotiate
}) => {
  const [sortBy, setSortBy] = useState<'price' | 'completion' | 'rating'>('price');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Calculate market stats
  const prices = proposals
    .map(p => p.pricing_data?.total_fixed_price)
    .filter(price => price != null)
    .sort((a, b) => a - b);
  
  const minPrice = prices[0] || 0;
  const maxPrice = prices[prices.length - 1] || 0;
  const medianPrice = prices.length > 0 ? prices[Math.floor(prices.length / 2)] : 0;

  const getVarianceIndicator = (price: number) => {
    if (!medianPrice) return <Minus className="h-4 w-4 text-muted-foreground" />;
    const variance = ((price - medianPrice) / medianPrice) * 100;
    
    if (Math.abs(variance) < 5) {
      return <Minus className="h-4 w-4 text-muted-foreground" />;
    } else if (variance > 0) {
      return <TrendingUp className="h-4 w-4 text-destructive" />;
    } else {
      return <TrendingDown className="h-4 w-4 text-success" />;
    }
  };

  const getStatusBadge = (proposal: ProposalData) => {
    switch (proposal.status) {
      case 'submitted':
        return <Badge variant="default" className="bg-success text-success-foreground">Eingereicht</Badge>;
      case 'draft':
        return <Badge variant="secondary">Entwurf</Badge>;
      case 'accessed':
        return <Badge variant="outline">Angesehen</Badge>;
      default:
        return <Badge variant="outline">Ausstehend</Badge>;
    }
  };

  const getCompletionIcon = (percentage: number) => {
    if (percentage >= 100) {
      return <CheckCircle className="h-4 w-4 text-success" />;
    } else if (percentage >= 50) {
      return <Clock className="h-4 w-4 text-warning" />;
    } else {
      return <AlertCircle className="h-4 w-4 text-destructive" />;
    }
  };

  const formatCurrency = (amount: number | null | undefined) => {
    if (amount == null) return 'N/A';
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('de-DE');
  };

  const sortedProposals = [...proposals].sort((a, b) => {
    let aValue, bValue;
    
    switch (sortBy) {
      case 'price':
        aValue = a.pricing_data?.total_fixed_price || 0;
        bValue = b.pricing_data?.total_fixed_price || 0;
        break;
      case 'completion':
        aValue = a.progress_percentage;
        bValue = b.progress_percentage;
        break;
      case 'rating':
        // TODO: Implement rating based on historical performance
        aValue = 0;
        bValue = 0;
        break;
      default:
        return 0;
    }
    
    return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
  });

  return (
    <div className="space-y-6">
      {/* Market Intelligence Summary */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Marktübersicht
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-sm text-muted-foreground">Niedrigstes Angebot</div>
              <div className="text-xl font-semibold text-success">{formatCurrency(minPrice)}</div>
            </div>
            <div className="text-center">
              <div className="text-sm text-muted-foreground">Median</div>
              <div className="text-xl font-semibold">{formatCurrency(medianPrice)}</div>
            </div>
            <div className="text-center">
              <div className="text-sm text-muted-foreground">Höchstes Angebot</div>
              <div className="text-xl font-semibold text-destructive">{formatCurrency(maxPrice)}</div>
            </div>
            <div className="text-center">
              <div className="text-sm text-muted-foreground">Einsparpotenzial</div>
              <div className="text-xl font-semibold text-success">
                {maxPrice && minPrice ? formatCurrency(maxPrice - minPrice) : 'N/A'}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Proposals Table */}
      <Card className="shadow-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Angebotsvergleich</CardTitle>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Sortieren nach:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="border rounded px-2 py-1 text-sm bg-background"
              >
                <option value="price">Preis</option>
                <option value="completion">Vollständigkeit</option>
                <option value="rating">Bewertung</option>
              </select>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')}
              >
                {sortDirection === 'asc' ? '↑' : '↓'}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Anbieter</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Vollständigkeit</TableHead>
                  <TableHead>Gesamtpreis</TableHead>
                  <TableHead>Trend</TableHead>
                  <TableHead>Eingereicht am</TableHead>
                  <TableHead>Aktionen</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedProposals.map((proposal, index) => (
                  <TableRow key={proposal.id} className="hover:bg-muted/50">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage 
                            src={proposal.anbieter.logo_url} 
                            alt={proposal.anbieter.name} 
                          />
                          <AvatarFallback>
                            {proposal.anbieter.name.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">{proposal.anbieter.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {proposal.anbieter.size_desc}
                          </div>
                        </div>
                        {index < 3 && (
                          <Badge variant="outline" className="ml-2">
                            #{index + 1}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(proposal)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getCompletionIcon(proposal.progress_percentage)}
                        <Progress 
                          value={proposal.progress_percentage} 
                          className="w-16 h-2" 
                        />
                        <span className="text-sm font-medium">
                          {proposal.progress_percentage}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">
                        {formatCurrency(proposal.pricing_data?.total_fixed_price)}
                      </div>
                      {proposal.pricing_data?.blended_rate && (
                        <div className="text-sm text-muted-foreground">
                          Ø {formatCurrency(proposal.pricing_data.blended_rate)}/h
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      {getVarianceIndicator(proposal.pricing_data?.total_fixed_price || 0)}
                    </TableCell>
                    <TableCell>
                      {formatDate(proposal.submitted_at)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onViewProposal(proposal)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onNegotiate(proposal)}
                          disabled={proposal.status !== 'submitted'}
                        >
                          <MessageSquare className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};