import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Music, Menu, X } from "lucide-react";
import { Link } from "wouter";

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
    setIsMobileMenuOpen(false);
  };

  return (
    <nav className="fixed w-full z-50 bg-black/90 backdrop-blur-sm border-b border-gray-800" data-testid="navbar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
              <img src="https://i.ibb.co/0V8rFVD9/528984096-18154246027375891-8338074369532167900-n.jpg" className="text-black text-sm w-5 h-5" /> 
            </div>
            <span className="text-xl font-bold text-brand-gold">SamadWurld</span>
          </div>
          
          <div className="hidden md:flex items-center space-x-8">
            <button
              onClick={() => scrollToSection("home")}
              className="text-white hover:text-brand-gold transition-colors"
              data-testid="nav-home"
            >
              Home
            </button>
            <button
              onClick={() => scrollToSection("music")}
              className="text-gray-400 hover:text-brand-gold transition-colors"
              data-testid="nav-music"
            >
              Music
            </button>
            <button
              onClick={() => scrollToSection("events")}
              className="text-gray-400 hover:text-brand-gold transition-colors"
              data-testid="nav-events"
            >
              Events
            </button>
            <button
              onClick={() => scrollToSection("merch")}
              className="text-gray-400 hover:text-brand-gold transition-colors"
              data-testid="nav-merch"
            >
              Merch
            </button>
            <button
              onClick={() => scrollToSection("gallery")}
              className="text-gray-400 hover:text-brand-gold transition-colors"
              data-testid="nav-gallery"
            >
              Gallery
            </button>
            {/* <Link href="/admin">
              <Button className="bg-brand-gold text-black hover:bg-yellow-500" data-testid="nav-admin">
                Admin Panel
              </Button>
            </Link> */}
          </div>
          
          <button
            className="md:hidden text-white"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            data-testid="mobile-menu-toggle"
          >
            {isMobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
        
        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-brand-dark border-t border-gray-800" data-testid="mobile-menu">
            <div className="px-4 py-6 space-y-4">
              <button
                onClick={() => scrollToSection("home")}
                className="block text-white hover:text-brand-gold transition-colors"
                data-testid="mobile-nav-home"
              >
                Home
              </button>
              <button
                onClick={() => scrollToSection("music")}
                className="block text-gray-400 hover:text-brand-gold transition-colors"
                data-testid="mobile-nav-music"
              >
                Music
              </button>
              <button
                onClick={() => scrollToSection("events")}
                className="block text-gray-400 hover:text-brand-gold transition-colors"
                data-testid="mobile-nav-events"
              >
                Events
              </button>
              <button
                onClick={() => scrollToSection("merch")}
                className="block text-gray-400 hover:text-brand-gold transition-colors"
                data-testid="mobile-nav-merch"
              >
                Merch
              </button>
              <button
                onClick={() => scrollToSection("gallery")}
                className="block text-gray-400 hover:text-brand-gold transition-colors"
                data-testid="mobile-nav-gallery"
              >
                Gallery
              </button>
              {/* <Link href="/admin">
                <Button className="w-full bg-brand-gold text-black hover:bg-yellow-500" data-testid="mobile-nav-admin">
                  Admin Panel
                </Button>
              </Link> */}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
