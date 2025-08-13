import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, CreditCard } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { type Event, type TicketTier } from "@shared/schema";

interface TicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: Event | null;
  tier: TicketTier | null;
}

interface TicketForm {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  quantity: number;
}

export default function TicketModal({ isOpen, onClose, event, tier }: TicketModalProps) {
  const { toast } = useToast();
  const [form, setForm] = useState<TicketForm>({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    quantity: 1,
  });

  // Get Paystack public key
  const { data: paystackConfig } = useQuery({
    queryKey: ["/api/paystack/public-key"],
  });

  const purchaseTicketMutation = useMutation({
    mutationFn: async (ticketData: any) => {
      const response = await apiRequest("POST", "/api/tickets/purchase", ticketData);
      return response.json();
    },
    onSuccess: (data) => {
      // Redirect to Paystack payment page
      if (data.paymentUrl) {
        window.location.href = data.paymentUrl;
      } else {
        toast({
          title: "Payment initiation failed",
          description: "Please try again later.",
          variant: "destructive",
        });
      }
    },
    onError: () => {
      toast({
        title: "Purchase failed",
        description: "Unable to process your ticket purchase. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!event || !tier) {
      toast({
        title: "Invalid selection",
        description: "Please select an event and ticket tier.",
        variant: "destructive",
      });
      return;
    }

    const totalAmount = tier.price * form.quantity;

    purchaseTicketMutation.mutate({
      eventId: event.id,
      customerName: form.customerName,
      customerEmail: form.customerEmail,
      customerPhone: form.customerPhone,
      tierName: tier.name,
      price: tier.price,
      quantity: form.quantity,
      totalAmount,
    });
  };

  const handleClose = () => {
    setForm({
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      quantity: 1,
    });
    onClose();
  };

  const totalAmount = tier ? tier.price * form.quantity : 0;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-brand-dark border-gray-600 max-w-lg" data-testid="ticket-modal">
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle className="text-xl font-bold text-white">
            Purchase Ticket
          </DialogTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClose}
            className="text-gray-400 hover:text-white"
            data-testid="button-close-ticket-modal"
          >
            <X className="h-4 w-4" />
          </Button>
        </DialogHeader>
        
        {event && tier && (
          <form onSubmit={handleSubmit} className="space-y-4 mt-6">
            {/* Event Info */}
            <div className="bg-brand-darker p-4 rounded-lg mb-6">
              <h3 className="font-semibold text-brand-gold mb-2" data-testid="ticket-event-title">
                {event.title}
              </h3>
              <p className="text-gray-400 text-sm" data-testid="ticket-event-date">
                {new Date(event.eventDate).toLocaleDateString()} at {new Date(event.eventDate).toLocaleTimeString()}
              </p>
              <p className="text-gray-400 text-sm" data-testid="ticket-event-venue">
                {event.venue}, {event.city}
              </p>
              <p className="text-brand-gold font-semibold mt-2" data-testid="ticket-tier-name">
                {tier.name} - ₦{tier.price.toLocaleString()}
              </p>
            </div>

            <div>
              <Label htmlFor="customer-name">Full Name *</Label>
              <Input
                id="customer-name"
                value={form.customerName}
                onChange={(e) => setForm(prev => ({ ...prev, customerName: e.target.value }))}
                className="bg-brand-darker border-gray-600 text-white"
                placeholder="Enter your full name"
                required
                data-testid="input-customer-name"
              />
            </div>
            
            <div>
              <Label htmlFor="customer-email">Email Address *</Label>
              <Input
                id="customer-email"
                type="email"
                value={form.customerEmail}
                onChange={(e) => setForm(prev => ({ ...prev, customerEmail: e.target.value }))}
                className="bg-brand-darker border-gray-600 text-white"
                placeholder="your@email.com"
                required
                data-testid="input-customer-email"
              />
            </div>
            
            <div>
              <Label htmlFor="customer-phone">Phone Number *</Label>
              <Input
                id="customer-phone"
                type="tel"
                value={form.customerPhone}
                onChange={(e) => setForm(prev => ({ ...prev, customerPhone: e.target.value }))}
                className="bg-brand-darker border-gray-600 text-white"
                placeholder="+234 80 1234 5678"
                required
                data-testid="input-customer-phone"
              />
            </div>
            
            <div>
              <Label htmlFor="quantity">Quantity</Label>
              <Select 
                value={form.quantity.toString()} 
                onValueChange={(value) => setForm(prev => ({ ...prev, quantity: parseInt(value) }))}
              >
                <SelectTrigger className="bg-brand-darker border-gray-600 text-white" data-testid="select-quantity">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-brand-darker border-gray-600">
                  {[1, 2, 3, 4, 5].map(num => (
                    <SelectItem key={num} value={num.toString()}>
                      {num} Ticket{num > 1 ? 's' : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="border-t border-gray-600 pt-4">
              <div className="flex justify-between items-center mb-4">
                <span className="font-medium text-white">Total Amount:</span>
                <span className="text-2xl font-bold text-brand-gold" data-testid="ticket-total-amount">
                  ₦{totalAmount.toLocaleString()}
                </span>
              </div>
              
              <Button
                type="submit"
                className="w-full bg-brand-gold text-black py-3 rounded-lg font-semibold hover:bg-yellow-500 transition-colors flex items-center justify-center space-x-2"
                disabled={purchaseTicketMutation.isPending}
                data-testid="button-proceed-payment"
              >
                <CreditCard className="h-5 w-5" />
                <span>
                  {purchaseTicketMutation.isPending ? "Processing..." : "Proceed to Payment (Paystack)"}
                </span>
              </Button>
              
              <p className="text-xs text-gray-400 mt-2 text-center">
                A unique e-ticket will be sent to your email automatically after successful payment
              </p>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
