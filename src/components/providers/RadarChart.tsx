import { useMemo } from "react";
import { ResponsiveRadar } from "@nivo/radar";

interface Rating {
  id: string;
  anbieter_id: string;
  category: string;
  stars: number;
  comment?: string;
}

interface Benchmark {
  category: string;
  average_stars: number;
  peer_group_avg?: number;
}

interface RadarChartProps {
  ratings: Rating[];
  benchmarks: Benchmark[];
}

const CATEGORY_MAPPINGS = {
  'Operative Effizienz': 'Effizienz',
  'Erreichbarkeit': 'Erreichbarkeit', 
  'Reaktionsgeschwindigkeit': 'Reaktion',
  'Problemlösungskompetenz': 'Problemlösung',
  'Rechtliche Kompetenz': 'Rechtskompetenz',
  'Nutzung von Technologie': 'Technologie',
  'Projektmanagementkompetenz': 'Projektmgmt',
  'Value for Money': 'Value'
};

export const RadarChart = ({ ratings, benchmarks }: RadarChartProps) => {
  const data = useMemo(() => {
    const categories = Object.keys(CATEGORY_MAPPINGS);
    
    return categories.map(category => {
      const rating = ratings.find(r => r.category === category);
      const benchmark = benchmarks.find(b => b.category === category);
      const shortName = CATEGORY_MAPPINGS[category as keyof typeof CATEGORY_MAPPINGS];
      
      return {
        category: shortName,
        value: rating ? rating.stars : 0,
        benchmark: benchmark ? benchmark.average_stars : 0
      };
    });
  }, [ratings, benchmarks]);

  if (typeof window === 'undefined') {
    return (
      <div className="flex items-center justify-center h-48 text-sm text-muted-foreground">
        Radar Chart wird geladen...
      </div>
    );
  }

  return (
    <div className="h-48 w-full">
      <ResponsiveRadar
        data={data}
        keys={['value', 'benchmark']}
        indexBy="category"
        valueFormat=">-.1f"
        margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
        borderColor={{ from: 'color' }}
        gridLevels={5}
        gridShape="linear"
        gridLabelOffset={16}
        enableDots={true}
        dotSize={4}
        dotColor={{ theme: 'background' }}
        dotBorderWidth={1}
        colors={['hsl(var(--primary))', 'hsl(var(--muted-foreground))']}
        fillOpacity={0.15}
        blendMode="normal"
        animate={true}
        motionConfig="gentle"
        isInteractive={true}
        legends={[
          {
            anchor: 'top-left',
            direction: 'column',
            translateX: -50,
            translateY: -40,
            itemWidth: 80,
            itemHeight: 12,
            itemTextColor: 'hsl(var(--foreground))',
            symbolSize: 8,
            symbolShape: 'circle',
            effects: [
              {
                on: 'hover',
                style: {
                  itemTextColor: 'hsl(var(--primary))'
                }
              }
            ]
          }
        ]}
        theme={{
          axis: {
            ticks: {
              text: {
                fontSize: 10,
                fill: 'hsl(var(--muted-foreground))'
              }
            }
          },
          grid: {
            line: {
              stroke: 'hsl(var(--border))',
              strokeWidth: 1
            }
          },
          legends: {
            text: {
              fontSize: 10,
              fill: 'hsl(var(--foreground))'
            }
          }
        }}
      />
    </div>
  );
};