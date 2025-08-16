import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ExternalLink, X } from "lucide-react";
import { 
  SiSpotify, 
  SiApplemusic, 
  SiYoutube, 
  SiSoundcloud, 
  SiAudiomack, 
  SiTidal,
} from "react-icons/si";
import { FaMusic } from "react-icons/fa"
import { apiRequest } from "@/lib/queryClient";

interface StreamingUrls {
  spotify: string;
  appleMusic: string;
  youtubeMusic: string;
  soundcloud: string;
  audiomack?: string;
  boomplay?: string;
  deezer?: string;
  tidal?: string;
  spinlet?: string;
  naijaloaded?: string;
}

interface StreamingModalProps {
  isOpen: boolean;
  onClose: () => void;
  trackName: string;
}

export default function StreamingModal({ isOpen, onClose, trackName }: StreamingModalProps) {
  const [streamingUrls, setStreamingUrls] = useState<StreamingUrls | null>(null);

  const generateUrlsMutation = useMutation({
    mutationFn: async (trackName: string) => {
      const response = await apiRequest("POST", "/api/spotify/streaming-urls", { trackName });
      return response.json();
    },
    onSuccess: (data) => {
      setStreamingUrls(data);
    },
  });

  useEffect(() => {
    if (isOpen && trackName && !streamingUrls) {
      generateUrlsMutation.mutate(trackName);
    }
  }, [isOpen, trackName]);

  const streamingPlatforms = [
    { name: "Spotify", icon: SiSpotify, url: streamingUrls?.spotify, bgColor: "bg-green-600 hover:bg-green-700", textColor: "text-green-200", description: "Stream on Spotify" },
    { name: "Apple Music", icon: SiApplemusic, url: streamingUrls?.appleMusic, bgColor: "bg-gray-700 hover:bg-gray-600", textColor: "text-gray-300", description: "Stream on Apple Music" },
    { name: "YouTube Music", icon: SiYoutube, url: streamingUrls?.youtubeMusic, bgColor: "bg-red-600 hover:bg-red-700", textColor: "text-red-200", description: "Watch/Listen on YouTube" },
    { name: "SoundCloud", icon: SiSoundcloud, url: streamingUrls?.soundcloud, bgColor: "bg-orange-600 hover:bg-orange-700", textColor: "text-orange-200", description: "Listen on SoundCloud" },
    { name: "Audiomack", icon: SiAudiomack, url: streamingUrls?.audiomack, bgColor: "bg-yellow-500 hover:bg-yellow-600", textColor: "text-yellow-100", description: "Stream on Audiomack" },
    { name: "Boomplay", icon: () => <span className="text-white font-bold">B</span>, url: streamingUrls?.boomplay, bgColor: "bg-purple-600 hover:bg-purple-700", textColor: "text-purple-200", description: "Stream on Boomplay" },
    { name: "Deezer", icon: FaMusic, url: streamingUrls?.deezer, bgColor: "bg-pink-600 hover:bg-pink-700", textColor: "text-pink-200", description: "Stream on Deezer" },
    { name: "Tidal", icon: SiTidal, url: streamingUrls?.tidal, bgColor: "bg-black hover:bg-gray-800", textColor: "text-gray-300", description: "Stream on Tidal" },
    { name: "Spinlet", icon: () => <span className="text-white font-bold">S</span>, url: streamingUrls?.spinlet, bgColor: "bg-teal-600 hover:bg-teal-700", textColor: "text-teal-100", description: "Stream on Spinlet" },
    { name: "Naijaloaded", icon: () => <span className="text-white font-bold">NL</span>, url: streamingUrls?.naijaloaded, bgColor: "bg-green-800 hover:bg-green-900", textColor: "text-green-200", description: "Download/Stream on Naijaloaded" },
  ];

  const handlePlatformClick = (url: string) => {
    if (url) {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-brand-dark border-gray-600 max-w-sm max-h-[80vh] overflow-y-auto" data-testid="streaming-modal">
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle className="text-lg font-bold text-white">
            Listen on your favorite platform
          </DialogTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-gray-400 hover:text-white"
            data-testid="button-close-streaming-modal"
          >
            <X className="h-4 w-4" />
          </Button>
        </DialogHeader>
        
        <div className="space-y-3 mt-4">
          {trackName && (
            <div className="text-center mb-3">
              <p className="text-gray-300 text-sm">
                Streaming options for <span className="text-brand-gold font-semibold">"{trackName}"</span>
              </p>
            </div>
          )}
          
          {generateUrlsMutation.isPending ? (
            <div className="text-center py-6">
              <p className="text-gray-400">Loading streaming options...</p>
            </div>
          ) : (
            streamingPlatforms.map((platform) => (
              <button
                key={platform.name}
                onClick={() => handlePlatformClick(platform.url || "")}
                className={`flex items-center space-x-4 p-3 rounded-lg transition-colors w-full text-left ${platform.bgColor}`}
                disabled={!platform.url}
              >
                <platform.icon className="w-6 h-6 text-white" />
                <div>
                  <div className="font-semibold text-white">{platform.name}</div>
                  <div className={`text-xs ${platform.textColor}`}>
                    {platform.description}
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-white ml-auto" />
              </button>
            ))
          )}
          
          <div className="text-center mt-4">
            <p className="text-xs text-gray-500">
              Can't find your platform? Search for "Samad {trackName}" on your preferred music service.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
