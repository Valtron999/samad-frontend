import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Play, Heart, ExternalLink } from "lucide-react";
import { SiSpotify } from "react-icons/si";
import StreamingModal from "@/components/modals/streaming-modal";

interface SpotifyTrack {
  id: string;
  name: string;
  external_urls: {
    spotify: string;
  };
  album: {
    images: Array<{
      url: string;
      height: number;
      width: number;
    }>;
    release_date: string;
  };
  popularity: number;
}

export default function Music() {
  const [selectedTrack, setSelectedTrack] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: tracks = [] } = useQuery<SpotifyTrack[]>({
    queryKey: ["/api/spotify/tracks"],
  });

  const mockTracks = [
    {
      id: "1",
      name: "Tomorrow (Grammy)",
      album: {
        images: [{ url: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=400", height: 400, width: 400 }],
        release_date: "2024",
      },
      popularity: 85,
      likes: 2300,
    },
    {
      id: "2",
      name: "Rise Up",
      album: {
        images: [{ url: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=400", height: 400, width: 400 }],
        release_date: "2024",
      },
      popularity: 78,
      likes: 1800,
    },
    {
      id: "3",
      name: "Dreams",
      album: {
        images: [{ url: "https://images.unsplash.com/photo-1571330735066-03aaa9429d89?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=400", height: 400, width: 400 }],
        release_date: "2023",
      },
      popularity: 92,
      likes: 5100,
    },
  ];

  const displayTracks = tracks.length > 0 ? tracks : mockTracks;

  const handleTrackClick = (trackName: string) => {
    setSelectedTrack(trackName);
    setIsModalOpen(true);
  };

  const openSpotify = () => {
    window.open("https://open.spotify.com/artist/samad", "_blank");
  };

  return (
    <section id="music" className="py-20 bg-brand-darker" data-testid="music-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Latest <span className="text-brand-gold">Music</span>
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Discover my newest releases and chart-topping hits. Stream on your favorite platform.
          </p>
        </div>
        
        {/* Latest Releases */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {displayTracks.map((track) => (
            <div
              key={track.id}
              className="bg-brand-dark rounded-xl overflow-hidden hover:transform hover:scale-105 transition-all duration-300 cursor-pointer"
              onClick={() => handleTrackClick(track.name)}
              data-testid={`track-card-${track.id}`}
            >
              <img
                src={track.album.images[0]?.url || "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=400"}
                alt={`${track.name} - Album Cover`}
                className="w-full h-64 object-cover"
              />
              <div className="p-6">
                <h3 className="text-xl font-semibold mb-2" data-testid={`track-title-${track.id}`}>
                  {track.name}
                </h3>
                <p className="text-gray-400 mb-4">
                  Single • {track.album.release_date}
                </p>
                <div className="flex items-center justify-between">
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTrackClick(track.name);
                    }}
                    className="bg-brand-gold text-black px-4 py-2 rounded-lg font-medium hover:bg-yellow-500 transition-colors flex items-center space-x-2"
                    data-testid={`button-stream-${track.id}`}
                  >
                    <Play className="h-4 w-4" />
                    <span>Stream</span>
                  </Button>
                  <div className="text-gray-400 flex items-center space-x-1">
                    <Heart className="h-4 w-4" />
                    <span data-testid={`track-likes-${track.id}`}>
                      {"likes" in track && track.likes ? `${(track.likes / 1000).toFixed(1)}K` : "2.3K"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {/* Spotify Integration */}
        <div className="bg-green-600 rounded-xl p-8 text-center">
          <div className="flex items-center justify-center space-x-4 mb-6">
            <SiSpotify className="text-4xl" />
            <h3 className="text-2xl font-bold">Available on Spotify</h3>
          </div>
          <p className="text-lg mb-6">Listen to all my tracks and follow for the latest releases</p>
          <Button
            onClick={openSpotify}
            className="bg-white text-green-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors flex items-center space-x-2 mx-auto"
            data-testid="button-open-spotify"
          >
            <ExternalLink className="h-5 w-5" />
            <span>Open in Spotify</span>
          </Button>
        </div>
      </div>

      <StreamingModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        trackName={selectedTrack || ""}
      />
    </section>
  );
}
