import Navbar from "@/components/layout/navbar";
import Hero from "@/components/sections/hero";
import Music from "@/components/sections/music";
import Events from "@/components/sections/events";
import Merch from "@/components/sections/merch";
import Gallery from "@/components/sections/gallery";
import Footer from "@/components/sections/footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />
      <Hero />
      <Music />
      <Events />
      <Merch />
      <Gallery />
      <Footer />
    </div>
  );
}
