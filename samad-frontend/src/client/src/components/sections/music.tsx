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
    queryFn: async () => {
      const res = await fetch("/api/spotify/tracks");
      return res.json();
    },
  });

  const mockTracks = [
    {
      id: "1",
      name: "Tomorrow (Grammy)",
      album: {
        images: [{ url: "data:image/jpeg;base64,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", height: 400, width: 400 }],
        release_date: "2025",
      },
      popularity: 85,
      likes: 2300,
    },
    {
      id: "2",
      name: "Hilda Baci",
      album: {
        images: [{ url: "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/55/b7/f7/55b7f78e-78af-5a2a-5093-2e28b0531f79/5021732776051.jpg/4000x4000bb.jpg", height: 400, width: 400 }],
        release_date: "2025",
      },
      popularity: 78,
      likes: 1800,
    },
    {
      id: "3",
      name: "Away",
      album: {
        images: [{ url: "https://source.boomplaymusic.com/group10/M00/03/18/dffed0c067d84336bffd7e9f9682cfacH3000W3000_320_320.jpg", height: 400, width: 400 }],
        release_date: "2025",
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
                src={track.album.images[0]?.url || "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/55/b7/f7/55b7f78e-78af-5a2a-5093-2e28b0531f79/5021732776051.jpg/4000x4000bb.jpg"}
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
