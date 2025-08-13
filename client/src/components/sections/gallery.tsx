import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Expand } from "lucide-react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { type GalleryImage } from "@shared/schema";

export default function Gallery() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const { data: images = [] } = useQuery<GalleryImage[]>({
    queryKey: ["/api/gallery"],
  });

  // Mock images for demonstration
  const mockImages = [
    {
      id: "1",
      title: "Professional Artist Portrait",
      imageUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600",
      caption: "Professional portrait session",
      isActive: true,
    },
    {
      id: "2",
      title: "Live Performance",
      imageUrl: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600",
      caption: "On stage performance",
      isActive: true,
    },
    {
      id: "3",
      title: "Studio Session",
      imageUrl: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600",
      caption: "Recording in the studio",
      isActive: true,
    },
    {
      id: "4",
      title: "Backstage Moment",
      imageUrl: "https://images.unsplash.com/photo-1571330735066-03aaa9429d89?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600",
      caption: "Behind the scenes",
      isActive: true,
    },
    {
      id: "5",
      title: "Music Video Production",
      imageUrl: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600",
      caption: "Music video shoot",
      isActive: true,
    },
    {
      id: "6",
      title: "Red Carpet Event",
      imageUrl: "https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600",
      caption: "Award ceremony appearance",
      isActive: true,
    },
  ];

  const displayImages = images.length > 0 ? images : mockImages;

  return (
    <section id="gallery" className="py-20 bg-black" data-testid="gallery-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Photo <span className="text-brand-gold">Gallery</span>
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Behind the scenes, live performances, and exclusive moments.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayImages.map((image) => (
            <Dialog key={image.id}>
              <DialogTrigger asChild>
                <div
                  className="relative group cursor-pointer"
                  data-testid={`gallery-image-${image.id}`}
                >
                  <img
                    src={image.imageUrl}
                    alt={image.title || "Gallery image"}
                    className="w-full h-64 object-cover rounded-lg"
                  />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                    <Expand className="text-white text-2xl" />
                  </div>
                  {image.caption && (
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 rounded-b-lg opacity-0 group-hover:opacity-100 transition-opacity">
                      <p className="text-white text-sm">{image.caption}</p>
                    </div>
                  )}
                </div>
              </DialogTrigger>
              <DialogContent className="max-w-4xl bg-black border-gray-800" data-testid={`lightbox-${image.id}`}>
                <div className="relative">
                  <img
                    src={image.imageUrl}
                    alt={image.title || "Gallery image"}
                    className="w-full h-auto max-h-[80vh] object-contain"
                  />
                  {image.caption && (
                    <div className="mt-4 text-center">
                      <p className="text-gray-300">{image.caption}</p>
                    </div>
                  )}
                </div>
              </DialogContent>
            </Dialog>
          ))}
        </div>
      </div>
    </section>
  );
}
