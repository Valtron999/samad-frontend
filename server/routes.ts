import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { spotifyService } from "./services/spotify";
import { paystackService } from "./services/paystack";
import { emailService } from "./services/email";
import { insertEventSchema, insertTicketSchema, insertMerchProductSchema, insertMerchOrderSchema, insertGalleryImageSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure multer for file uploads
const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const upload = multer({
  dest: uploadsDir,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Serve uploaded files
  app.use("/uploads", (req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    next();
  });
  app.use("/uploads", express.static(uploadsDir));

  // Spotify integration
  app.get("/api/spotify/stats", async (req, res) => {
    try {
      const artistId = process.env.SPOTIFY_ARTIST_ID || "0X1sGf1y8XCupQFDUkiPmB";
      const stats = await spotifyService.getArtistStatsById(artistId);
      await storage.updateSpotifyStats({
        followers: stats.followers,
        monthlyListeners: stats.monthlyListeners,
      });
      res.json(stats);
    } catch (error) {
      console.error("Error fetching Spotify stats:", error);
      const fallbackStats = await storage.getSpotifyStats();
      res.json(fallbackStats || { followers: 0, monthlyListeners: 0 });
    }
  });

  app.get("/api/spotify/tracks", async (req, res) => {
    try {
      const artistId = process.env.SPOTIFY_ARTIST_ID || "0X1sGf1y8XCupQFDUkiPmB";
      const tracks = await spotifyService.getArtistTopTracks(artistId);
      res.json(tracks);
    } catch (error) {
      console.error("Error fetching Spotify tracks:", error);
      res.json([]);
    }
  });

  app.post("/api/spotify/streaming-urls", async (req, res) => {
    try {
      const { trackName } = req.body;
      const urls = spotifyService.generateStreamingUrls("Samad", trackName);
      res.json(urls);
    } catch (error) {
      console.error("Error generating streaming URLs:", error);
      res.status(500).json({ message: "Failed to generate streaming URLs" });
    }
  });

  // Events
  app.get("/api/events", async (req, res) => {
    try {
      const events = await storage.getEvents();
      res.json(events);
    } catch (error) {
      console.error("Error fetching events:", error);
      res.status(500).json({ message: "Failed to fetch events" });
    }
  });

  app.post("/api/events", async (req, res) => {
    try {
      const eventData = insertEventSchema.parse(req.body);
      const event = await storage.createEvent(eventData);
      res.status(201).json(event);
    } catch (error) {
      console.error("Error creating event:", error);
      res.status(400).json({ message: "Invalid event data" });
    }
  });

  // Tickets
  app.post("/api/tickets/purchase", async (req, res) => {
    try {
      const ticketData = insertTicketSchema.parse(req.body);
      
      // Initialize Paystack payment
      const paymentReference = paystackService.generateReference("TICKET");
      const paymentAmount = paystackService.convertToKobo(ticketData.totalAmount);
      
      const paymentInit = await paystackService.initializePayment({
        email: ticketData.customerEmail,
        amount: paymentAmount,
        reference: paymentReference,
        metadata: {
          type: "ticket",
          customerName: ticketData.customerName,
          customerPhone: ticketData.customerPhone,
        },
      });

      // Create ticket with pending payment
      const ticket = await storage.createTicket({
        ...ticketData,
        paymentReference,
        paymentStatus: "pending",
      });

      res.json({
        ticket,
        paymentUrl: paymentInit.data.authorization_url,
        reference: paymentReference,
      });
    } catch (error) {
      console.error("Error processing ticket purchase:", error);
      res.status(400).json({ message: "Failed to process ticket purchase" });
    }
  });

  app.post("/api/tickets/verify-payment", async (req, res) => {
    try {
      const { reference } = req.body;
      
      // Verify payment with Paystack
      const verification = await paystackService.verifyPayment(reference);
      
      if (verification.data.status === "success") {
        // Find and update ticket
        const tickets = await storage.getTickets();
        const ticket = tickets.find(t => t.paymentReference === reference);
        
        if (ticket) {
          const updatedTicket = await storage.updateTicket(ticket.id, {
            paymentStatus: "completed",
          });

          if (updatedTicket) {
            // Get event details for email
            const event = await storage.getEvent(updatedTicket.eventId);
            if (event) {
              // Send e-ticket email
              await emailService.sendTicketEmail(
                updatedTicket,
                event.title,
                event.eventDate,
                `${event.venue}, ${event.city}`
              );
            }
          }

          res.json({ success: true, ticket: updatedTicket });
        } else {
          res.status(404).json({ message: "Ticket not found" });
        }
      } else {
        res.status(400).json({ message: "Payment verification failed" });
      }
    } catch (error) {
      console.error("Error verifying payment:", error);
      res.status(500).json({ message: "Payment verification error" });
    }
  });

  // Merchandise
  app.get("/api/merch", async (req, res) => {
    try {
      const products = await storage.getActiveMerchProducts();
      res.json(products);
    } catch (error) {
      console.error("Error fetching merchandise:", error);
      res.status(500).json({ message: "Failed to fetch merchandise" });
    }
  });

  app.post("/api/merch", upload.single("image"), async (req, res) => {
    try {
      const productData = insertMerchProductSchema.parse({
        ...req.body,
        price: parseInt(req.body.price),
        stock: parseInt(req.body.stock) || 0,
        imageUrl: req.file ? `/uploads/${req.file.filename}` : null,
      });
      
      const product = await storage.createMerchProduct(productData);
      res.status(201).json(product);
    } catch (error) {
      console.error("Error creating merchandise:", error);
      res.status(400).json({ message: "Invalid product data" });
    }
  });

  app.post("/api/merch/purchase", async (req, res) => {
    try {
      const orderData = insertMerchOrderSchema.parse(req.body);
      
      // Initialize Paystack payment
      const paymentReference = paystackService.generateReference("MERCH");
      const paymentAmount = paystackService.convertToKobo(orderData.totalAmount);
      
      const paymentInit = await paystackService.initializePayment({
        email: orderData.customerEmail,
        amount: paymentAmount,
        reference: paymentReference,
        metadata: {
          type: "merchandise",
          customerName: orderData.customerName,
          customerPhone: orderData.customerPhone,
        },
      });

      // Create order with pending payment
      const order = await storage.createMerchOrder({
        ...orderData,
        paymentReference,
        paymentStatus: "pending",
      });

      res.json({
        order,
        paymentUrl: paymentInit.data.authorization_url,
        reference: paymentReference,
      });
    } catch (error) {
      console.error("Error processing merchandise purchase:", error);
      res.status(400).json({ message: "Failed to process purchase" });
    }
  });

  app.post("/api/merch/verify-payment", async (req, res) => {
    try {
      const { reference } = req.body;
      
      // Verify payment with Paystack
      const verification = await paystackService.verifyPayment(reference);
      
      if (verification.data.status === "success") {
        // Find and update order
        const order = await storage.getMerchOrderByReference(reference);
        
        if (order) {
          const updatedOrder = await storage.updateMerchOrder(order.id, {
            paymentStatus: "completed",
            orderStatus: "processing",
          });

          if (updatedOrder) {
            // Get product details for email
            const product = await storage.getMerchProduct(updatedOrder.productId);
            if (product) {
              // Send order confirmation email
              await emailService.sendOrderConfirmationEmail(
                updatedOrder,
                product.name
              );
            }
          }

          res.json({ success: true, order: updatedOrder });
        } else {
          res.status(404).json({ message: "Order not found" });
        }
      } else {
        res.status(400).json({ message: "Payment verification failed" });
      }
    } catch (error) {
      console.error("Error verifying payment:", error);
      res.status(500).json({ message: "Payment verification error" });
    }
  });

  // Gallery
  app.get("/api/gallery", async (req, res) => {
    try {
      const images = await storage.getActiveGalleryImages();
      res.json(images);
    } catch (error) {
      console.error("Error fetching gallery:", error);
      res.status(500).json({ message: "Failed to fetch gallery" });
    }
  });

  app.post("/api/gallery", upload.array("images", 10), async (req, res) => {
    try {
      const files = req.files as Express.Multer.File[];
      const uploadedImages = [];

      for (const file of files) {
        const imageData = insertGalleryImageSchema.parse({
          title: req.body.title || file.originalname,
          imageUrl: `/uploads/${file.filename}`,
          caption: req.body.caption || "",
        });
        
        const image = await storage.createGalleryImage(imageData);
        uploadedImages.push(image);
      }

      res.status(201).json(uploadedImages);
    } catch (error) {
      console.error("Error uploading gallery images:", error);
      res.status(400).json({ message: "Failed to upload images" });
    }
  });

  // Admin routes
  app.get("/api/admin/stats", async (req, res) => {
    try {
      const tickets = await storage.getTickets();
      const orders = await storage.getMerchOrders();
      const events = await storage.getEvents();

      const totalTicketsSold = tickets.filter(t => t.paymentStatus === "completed").length;
      const totalRevenue = tickets
        .filter(t => t.paymentStatus === "completed")
        .reduce((sum, t) => sum + t.totalAmount, 0);
      const totalMerchOrders = orders.filter(o => o.paymentStatus === "completed").length;

      res.json({
        totalTicketsSold,
        totalRevenue,
        totalMerchOrders,
        totalEvents: events.length,
      });
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch admin stats" });
    }
  });

  app.get("/api/paystack/public-key", async (req, res) => {
    res.json({ publicKey: paystackService.getPublicKey() });
  });

  const httpServer = createServer(app);
  return httpServer;
}
