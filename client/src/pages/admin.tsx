import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { FileUpload } from "@/components/ui/file-upload";
import { ArrowLeft, Calendar, Package, Image, BarChart3 } from "lucide-react";
import { Link } from "wouter";

interface AdminStats {
  totalTicketsSold: number;
  totalRevenue: number;
  totalMerchOrders: number;
  totalEvents: number;
}

export default function Admin() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("stats");

  // Fetch admin stats
  const { data: stats } = useQuery<AdminStats>({
    queryKey: ["/api/admin/stats"],
  });

  // Event form state
  const [eventForm, setEventForm] = useState({
    title: "",
    description: "",
    venue: "",
    city: "",
    eventDate: "",
    ticketTiers: [
      { name: "Regular", price: 2000, description: ["General admission", "Standing area", "Complimentary drink"], available: true },
    ],
  });

  // Merch form state
  const [merchForm, setMerchForm] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
  });

  // Create event mutation
  const createEventMutation = useMutation({
    mutationFn: async (eventData: any) => {
      const response = await apiRequest("POST", "/api/events", eventData);
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Event created successfully!" });
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      setEventForm({
        title: "",
        description: "",
        venue: "",
        city: "",
        eventDate: "",
        ticketTiers: [
          { name: "Regular", price: 2000, description: ["General admission"], available: true },
        ],
      });
    },
    onError: () => {
      toast({ title: "Failed to create event", variant: "destructive" });
    },
  });

  // Create merch mutation
  const createMerchMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await fetch("/api/merch", {
        method: "POST",
        body: formData,
      });
      if (!response.ok) throw new Error("Failed to create product");
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Product created successfully!" });
      queryClient.invalidateQueries({ queryKey: ["/api/merch"] });
      setMerchForm({ name: "", description: "", price: "", stock: "" });
    },
    onError: () => {
      toast({ title: "Failed to create product", variant: "destructive" });
    },
  });

  // Upload gallery images mutation
  const uploadGalleryMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await fetch("/api/gallery", {
        method: "POST",
        body: formData,
      });
      if (!response.ok) throw new Error("Failed to upload images");
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Images uploaded successfully!" });
      queryClient.invalidateQueries({ queryKey: ["/api/gallery"] });
    },
    onError: () => {
      toast({ title: "Failed to upload images", variant: "destructive" });
    },
  });

  const handleEventSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createEventMutation.mutate({
      ...eventForm,
      eventDate: new Date(eventForm.eventDate),
    });
  };

  const handleMerchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("name", merchForm.name);
    formData.append("description", merchForm.description);
    formData.append("price", merchForm.price);
    formData.append("stock", merchForm.stock);
    
    const fileInput = e.target as HTMLFormElement;
    const imageFile = fileInput.querySelector('input[type="file"]') as HTMLInputElement;
    if (imageFile?.files?.[0]) {
      formData.append("image", imageFile.files[0]);
    }
    
    createMerchMutation.mutate(formData);
  };

  const handleGalleryUpload = (files: FileList) => {
    const formData = new FormData();
    Array.from(files).forEach(file => {
      formData.append("images", file);
    });
    uploadGalleryMutation.mutate(formData);
  };

  const addTicketTier = () => {
    setEventForm(prev => ({
      ...prev,
      ticketTiers: [...prev.ticketTiers, { name: "", price: 0, description: [], available: true }],
    }));
  };

  const removeTicketTier = (index: number) => {
    setEventForm(prev => ({
      ...prev,
      ticketTiers: prev.ticketTiers.filter((_, i) => i !== index),
    }));
  };

  const updateTicketTier = (index: number, field: string, value: any) => {
    setEventForm(prev => ({
      ...prev,
      ticketTiers: prev.ticketTiers.map((tier, i) => 
        i === index ? { ...tier, [field]: value } : tier
      ),
    }));
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Link href="/">
              <Button variant="outline" size="sm" data-testid="button-back-home">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Site
              </Button>
            </Link>
            <h1 className="text-3xl font-bold text-brand-gold">Admin Panel</h1>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-4 mb-8 border-b border-gray-800">
          {[
            { id: "stats", label: "Dashboard", icon: BarChart3 },
            { id: "events", label: "Events", icon: Calendar },
            { id: "merch", label: "Merchandise", icon: Package },
            { id: "gallery", label: "Gallery", icon: Image },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-2 border-b-2 transition-colors ${
                activeTab === tab.id
                  ? "border-brand-gold text-brand-gold"
                  : "border-transparent text-gray-400 hover:text-white"
              }`}
              data-testid={`tab-${tab.id}`}
            >
              <tab.icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Dashboard Stats */}
        {activeTab === "stats" && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="bg-brand-dark border-gray-800">
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold text-brand-gold mb-2" data-testid="stat-tickets-sold">
                  {stats?.totalTicketsSold || 0}
                </div>
                <div className="text-gray-400">Total Tickets Sold</div>
              </CardContent>
            </Card>
            <Card className="bg-brand-dark border-gray-800">
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold text-brand-gold mb-2" data-testid="stat-revenue">
                  ₦{stats?.totalRevenue?.toLocaleString() || "0"}
                </div>
                <div className="text-gray-400">Revenue This Month</div>
              </CardContent>
            </Card>
            <Card className="bg-brand-dark border-gray-800">
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold text-brand-gold mb-2" data-testid="stat-merch-orders">
                  {stats?.totalMerchOrders || 0}
                </div>
                <div className="text-gray-400">Merch Orders</div>
              </CardContent>
            </Card>
            <Card className="bg-brand-dark border-gray-800">
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold text-brand-gold mb-2" data-testid="stat-total-events">
                  {stats?.totalEvents || 0}
                </div>
                <div className="text-gray-400">Total Events</div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Event Management */}
        {activeTab === "events" && (
          <Card className="bg-brand-dark border-gray-800">
            <CardHeader>
              <CardTitle className="text-brand-gold">Create New Event</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleEventSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="event-title">Event Name</Label>
                    <Input
                      id="event-title"
                      value={eventForm.title}
                      onChange={(e) => setEventForm(prev => ({ ...prev, title: e.target.value }))}
                      className="bg-black border-gray-600 text-white"
                      required
                      data-testid="input-event-title"
                    />
                  </div>
                  <div>
                    <Label htmlFor="event-date">Date & Time</Label>
                    <Input
                      id="event-date"
                      type="datetime-local"
                      value={eventForm.eventDate}
                      onChange={(e) => setEventForm(prev => ({ ...prev, eventDate: e.target.value }))}
                      className="bg-black border-gray-600 text-white"
                      required
                      data-testid="input-event-date"
                    />
                  </div>
                  <div>
                    <Label htmlFor="event-venue">Venue</Label>
                    <Input
                      id="event-venue"
                      value={eventForm.venue}
                      onChange={(e) => setEventForm(prev => ({ ...prev, venue: e.target.value }))}
                      className="bg-black border-gray-600 text-white"
                      required
                      data-testid="input-event-venue"
                    />
                  </div>
                  <div>
                    <Label htmlFor="event-city">City</Label>
                    <Input
                      id="event-city"
                      value={eventForm.city}
                      onChange={(e) => setEventForm(prev => ({ ...prev, city: e.target.value }))}
                      className="bg-black border-gray-600 text-white"
                      required
                      data-testid="input-event-city"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="event-description">Description</Label>
                  <Textarea
                    id="event-description"
                    value={eventForm.description}
                    onChange={(e) => setEventForm(prev => ({ ...prev, description: e.target.value }))}
                    className="bg-black border-gray-600 text-white"
                    rows={3}
                    data-testid="input-event-description"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <Label>Ticket Tiers</Label>
                    <Button type="button" onClick={addTicketTier} variant="outline" size="sm" data-testid="button-add-tier">
                      Add Tier
                    </Button>
                  </div>
                  <div className="space-y-4">
                    {eventForm.ticketTiers.map((tier, index) => (
                      <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border border-gray-600 rounded-lg">
                        <Input
                          placeholder="Tier Name"
                          value={tier.name}
                          onChange={(e) => updateTicketTier(index, "name", e.target.value)}
                          className="bg-black border-gray-600 text-white"
                          data-testid={`input-tier-name-${index}`}
                        />
                        <Input
                          type="number"
                          placeholder="Price (NGN)"
                          value={tier.price}
                          onChange={(e) => updateTicketTier(index, "price", parseInt(e.target.value))}
                          className="bg-black border-gray-600 text-white"
                          data-testid={`input-tier-price-${index}`}
                        />
                        <div className="flex space-x-2">
                          <Input
                            placeholder="Description (comma separated)"
                            value={tier.description.join(", ")}
                            onChange={(e) => updateTicketTier(index, "description", e.target.value.split(", "))}
                            className="bg-black border-gray-600 text-white flex-1"
                            data-testid={`input-tier-description-${index}`}
                          />
                          <Button
                            type="button"
                            onClick={() => removeTicketTier(index)}
                            variant="destructive"
                            size="sm"
                            data-testid={`button-remove-tier-${index}`}
                          >
                            Remove
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <Button
                  type="submit"
                  className="bg-brand-gold text-black hover:bg-yellow-500"
                  disabled={createEventMutation.isPending}
                  data-testid="button-create-event"
                >
                  {createEventMutation.isPending ? "Creating..." : "Create Event"}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Merchandise Management */}
        {activeTab === "merch" && (
          <Card className="bg-brand-dark border-gray-800">
            <CardHeader>
              <CardTitle className="text-brand-gold">Add New Product</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleMerchSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="merch-name">Product Name</Label>
                    <Input
                      id="merch-name"
                      value={merchForm.name}
                      onChange={(e) => setMerchForm(prev => ({ ...prev, name: e.target.value }))}
                      className="bg-black border-gray-600 text-white"
                      required
                      data-testid="input-merch-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="merch-price">Price (NGN)</Label>
                    <Input
                      id="merch-price"
                      type="number"
                      value={merchForm.price}
                      onChange={(e) => setMerchForm(prev => ({ ...prev, price: e.target.value }))}
                      className="bg-black border-gray-600 text-white"
                      required
                      data-testid="input-merch-price"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="merch-description">Description</Label>
                  <Textarea
                    id="merch-description"
                    value={merchForm.description}
                    onChange={(e) => setMerchForm(prev => ({ ...prev, description: e.target.value }))}
                    className="bg-black border-gray-600 text-white"
                    rows={3}
                    data-testid="input-merch-description"
                  />
                </div>

                <div>
                  <Label htmlFor="merch-stock">Stock Quantity</Label>
                  <Input
                    id="merch-stock"
                    type="number"
                    value={merchForm.stock}
                    onChange={(e) => setMerchForm(prev => ({ ...prev, stock: e.target.value }))}
                    className="bg-black border-gray-600 text-white"
                    data-testid="input-merch-stock"
                  />
                </div>

                <div>
                  <Label htmlFor="merch-image">Product Image</Label>
                  <Input
                    id="merch-image"
                    type="file"
                    accept="image/*"
                    className="bg-black border-gray-600 text-white"
                    data-testid="input-merch-image"
                  />
                </div>

                <Button
                  type="submit"
                  className="bg-brand-gold text-black hover:bg-yellow-500"
                  disabled={createMerchMutation.isPending}
                  data-testid="button-create-merch"
                >
                  {createMerchMutation.isPending ? "Creating..." : "Add Product"}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Gallery Management */}
        {activeTab === "gallery" && (
          <Card className="bg-brand-dark border-gray-800">
            <CardHeader>
              <CardTitle className="text-brand-gold">Upload Gallery Images</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <FileUpload
                  onFilesSelected={handleGalleryUpload}
                  accept="image/*"
                  multiple
                  disabled={uploadGalleryMutation.isPending}
                  data-testid="upload-gallery-images"
                />
                <p className="text-sm text-gray-400">
                  Upload multiple images to the gallery. Supported formats: JPG, PNG, GIF, WebP
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
