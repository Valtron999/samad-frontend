import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, Clock } from "lucide-react";
import TicketModal from "@/components/modals/ticket-modal";
import { type Event, type TicketTier } from "@shared/schema";

export default function Events() {
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [selectedTier, setSelectedTier] = useState<TicketTier | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: events = [] } = useQuery<Event[]>({
    queryKey: ["/api/events"],
  });

  const handleTicketPurchase = (event: Event, tier: TicketTier) => {
    setSelectedEvent(event);
    setSelectedTier(tier);
    setIsModalOpen(true);
  };

  return (
    <section id="events" className="py-20 bg-black" data-testid="events-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Upcoming <span className="text-brand-gold">Events</span>
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Don't miss out on live performances. Get your tickets now!
          </p>
        </div>
        
        {events.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-400 text-lg">No upcoming events at the moment.</p>
            <p className="text-gray-500 mt-2">Check back soon for announcements!</p>
          </div>
        ) : (
          <div className="space-y-8">
            {events.map((event) => (
              <div key={event.id} className="bg-brand-dark rounded-xl overflow-hidden" data-testid={`event-card-${event.id}`}>
                <div className="md:flex">
                  <img
                    src={event.imageUrl || "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400"}
                    alt="Live Concert Performance"
                    className="w-full md:w-1/3 h-64 md:h-auto object-cover"
                  />
                  <div className="p-8 md:flex-1">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                      <div>
                        <h3 className="text-2xl font-bold mb-2" data-testid={`event-title-${event.id}`}>
                          {event.title}
                        </h3>
                        <div className="text-gray-400 space-y-1">
                          <div className="flex items-center space-x-2">
                            <Calendar className="h-4 w-4" />
                            <span data-testid={`event-date-${event.id}`}>
                              {new Date(event.eventDate).toLocaleDateString("en-US", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              })}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <MapPin className="h-4 w-4" />
                            <span data-testid={`event-venue-${event.id}`}>
                              {event.venue}, {event.city}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Clock className="h-4 w-4" />
                            <span data-testid={`event-time-${event.id}`}>
                              {new Date(event.eventDate).toLocaleTimeString("en-US", {
                                hour: "numeric",
                                minute: "2-digit",
                                hour12: true,
                              })}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Ticket Tiers */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                      {event.ticketTiers.map((tier, index) => (
                        <div
                          key={index}
                          className={`border rounded-lg p-4 transition-colors ${
                            tier.name.toLowerCase() === "platinum"
                              ? "border-brand-gold bg-brand-gold/10"
                              : "border-gray-600 hover:border-brand-gold"
                          }`}
                          data-testid={`ticket-tier-${event.id}-${index}`}
                        >
                          <h4 className={`font-semibold mb-2 ${
                            tier.name.toLowerCase() === "platinum" ? "text-brand-gold" : ""
                          }`}>
                            {tier.name}
                          </h4>
                          <div className="text-2xl font-bold text-brand-gold mb-2">
                            ₦{tier.price.toLocaleString()}
                          </div>
                          <ul className="text-sm text-gray-400 space-y-1 mb-4">
                            {tier.description.map((item, itemIndex) => (
                              <li key={itemIndex}>• {item}</li>
                            ))}
                          </ul>
                          <Button
                            onClick={() => handleTicketPurchase(event, tier)}
                            className={`w-full px-4 py-2 rounded-lg transition-colors ${
                              tier.name.toLowerCase() === "platinum"
                                ? "bg-brand-gold text-black hover:bg-yellow-500 font-semibold"
                                : "bg-gray-600 text-white hover:bg-gray-500"
                            }`}
                            disabled={!tier.available}
                            data-testid={`button-select-tier-${event.id}-${index}`}
                          >
                            {tier.available ? "Select" : "Sold Out"}
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <TicketModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        event={selectedEvent}
        tier={selectedTier}
      />
    </section>
  );
}
