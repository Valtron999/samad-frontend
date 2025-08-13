import { Music } from "lucide-react";
import { SiSpotify, SiInstagram, SiX, SiYoutube, SiApplemusic } from "react-icons/si";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const socialLinks = [
    { icon: SiSpotify, href: "https://open.spotify.com/artist/samad", label: "Spotify" },
    { icon: SiInstagram, href: "https://instagram.com/samad_world", label: "Instagram" },
    { icon: SiX, href: "https://x.com/samad_world", label: "X" },
    { icon: SiYoutube, href: "https://youtube.com/@samadmusic", label: "YouTube" },
    { icon: SiApplemusic, href: "https://music.apple.com/artist/samad", label: "Apple Music" },
  ];

  const quickLinks = [
    { label: "Music", href: "#music" },
    { label: "Events", href: "#events" },
    { label: "Merchandise", href: "#merch" },
    { label: "Gallery", href: "#gallery" },
  ];

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId.replace("#", ""));
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <footer className="bg-brand-darker py-16 border-t border-gray-800" data-testid="footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Section */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-brand-gold rounded-lg flex items-center justify-center">
                <Music className="text-black text-sm" />
              </div>
              <span className="text-xl font-bold text-brand-gold">Samad Music</span>
            </div>
            <p className="text-gray-400 mb-6 max-w-md">
              Rising star bringing authentic sounds and powerful messages through music. 
              Connect with me on social media and never miss an update.
            </p>
            <div className="flex space-x-4">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-brand-gold transition-colors"
                  aria-label={social.label}
                  data-testid={`social-link-${social.label.toLowerCase()}`}
                >
                  <social.icon className="text-xl" />
                </a>
              ))}
            </div>
          </div>
          
          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-white">Quick Links</h3>
            <ul className="space-y-2 text-gray-400">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <button
                    onClick={() => scrollToSection(link.href)}
                    className="hover:text-brand-gold transition-colors text-left"
                    data-testid={`footer-link-${link.label.toLowerCase()}`}
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          
          {/* Contact Info */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-white">Contact</h3>
            <ul className="space-y-2 text-gray-400">
              <li data-testid="contact-email">booking@samadmusic.com</li>
              <li data-testid="contact-phone">+234 80 1234 5678</li>
              <li data-testid="contact-location">Lagos, Nigeria</li>
            </ul>
          </div>
        </div>
        
        {/* Copyright */}
        <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
          <p data-testid="copyright">
            &copy; {currentYear} Samad Music. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
