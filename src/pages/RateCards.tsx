import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { AnbieterRateCard } from "@/components/anbieter/AnbieterRateCard";

const RateCards = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="mx-auto max-w-7xl">
            <div className="mb-6">
              <h1 className="text-3xl font-bold text-foreground">Rate Cards</h1>
              <p className="text-muted-foreground mt-2">
                Vergleichen Sie Stundensätze verschiedener Anbieter nach Seniorität, Rechtsgebiet und Jurisdiction
              </p>
            </div>
            <AnbieterRateCard />
          </div>
        </main>
      </div>
    </div>
  );
};

export default RateCards;