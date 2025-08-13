import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Play, Ticket } from "lucide-react";

interface SpotifyStats {
  followers: number;
  monthlyListeners: number;
}

export default function Hero() {
  const { data: stats } = useQuery<SpotifyStats>({
    queryKey: ["/api/spotify/stats"],
  });

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section id="home" className="relative min-h-screen flex items-center gradient-hero" data-testid="hero-section">
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{
        backgroundImage: "linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url('https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080')"
      }} />
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-4xl mx-auto animate-fade-in-up">
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6">
            <span className="text-white">Meet</span>
            <span className="text-brand-gold block">Samad</span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 mb-8 leading-relaxed">
            Rising star bringing authentic sounds and powerful messages through music. 
            Experience the journey of a new generation artist.
          </p>
          
          {/* Spotify Stats */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-8 mb-12">
            <div className="text-center">
              <div className="text-3xl font-bold text-brand-gold" data-testid="stat-followers">
                {stats?.followers?.toLocaleString() || "15,420"}
              </div>
              <div className="text-gray-400">Spotify Followers</div>
            </div>
            <div className="hidden sm:block w-px h-12 bg-gray-600"></div>
            <div className="text-center">
              <div className="text-3xl font-bold text-brand-gold" data-testid="stat-listeners">
                {stats?.monthlyListeners?.toLocaleString() || "48,392"}
              </div>
              <div className="text-gray-400">Monthly Listeners</div>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              onClick={() => scrollToSection("music")}
              className="bg-brand-gold text-black px-8 py-4 rounded-lg font-semibold hover:bg-yellow-500 transition-colors flex items-center space-x-2"
              data-testid="button-listen-now"
            >
              <Play className="h-5 w-5" />
              <span>Listen Now</span>
            </Button>
            <Button
              onClick={() => scrollToSection("events")}
              variant="outline"
              className="border-brand-gold text-brand-gold px-8 py-4 rounded-lg font-semibold hover:bg-brand-gold hover:text-black transition-colors flex items-center space-x-2"
              data-testid="button-get-tickets"
            >
              <Ticket className="h-5 w-5" />
              <span>Get Tickets</span>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
