import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ShoppingCart } from "lucide-react";
import { type MerchProduct } from "@shared/schema";

export default function Merch() {
  const { data: products = [] } = useQuery<MerchProduct[]>({
    queryKey: ["/api/merch"],
  });

  // Mock products for demonstration
  const mockProducts = [
    {
      id: "1",
      name: "Samad Music Hoodie",
      description: "Premium cotton blend hoodie with embroidered logo",
      price: 8500,
      imageUrl: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=400",
      stock: 50,
      isActive: true,
    },
    {
      id: "2",
      name: "Official T-Shirt",
      description: "100% organic cotton with exclusive artwork design",
      price: 4200,
      imageUrl: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=400",
      stock: 75,
      isActive: true,
    },
    {
      id: "3",
      name: "Snapback Cap",
      description: "Adjustable cap with 3D embroidered logo",
      price: 3500,
      imageUrl: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=400",
      stock: 30,
      isActive: true,
    },
    {
      id: "4",
      name: "Limited Edition Poster",
      description: "High-quality print on premium paper, signed",
      price: 2800,
      imageUrl: "https://images.unsplash.com/photo-1611262588024-d12430b98920?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=400",
      stock: 100,
      isActive: true,
    },
    {
      id: "5",
      name: "Wireless Earbuds",
      description: "Premium sound quality with custom charging case",
      price: 15000,
      imageUrl: "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=400",
      stock: 25,
      isActive: true,
    },
    {
      id: "6",
      name: "Music Keychain",
      description: "Metal keychain with engraved musical note design",
      price: 1200,
      imageUrl: "https://images.unsplash.com/photo-1611348586804-61bf6c080437?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=400",
      stock: 150,
      isActive: true,
    },
  ];

  const displayProducts = products.length > 0 ? products : mockProducts;

  const handleAddToCart = (product: MerchProduct) => {
    // For now, just show an alert. In a real app, this would add to cart state
    alert(`${product.name} will be added to cart. Purchase functionality will redirect to Paystack payment.`);
  };

  return (
    <section id="merch" className="py-20 bg-brand-darker" data-testid="merch-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Official <span className="text-brand-gold">Merch</span>
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Rep the brand with exclusive merchandise. Worldwide shipping available.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {displayProducts.map((product) => (
            <div
              key={product.id}
              className="bg-brand-dark rounded-xl overflow-hidden hover:transform hover:scale-105 transition-all duration-300"
              data-testid={`product-card-${product.id}`}
            >
              <img
                src={product.imageUrl || "https://images.unsplash.com/photo-1556821840-3a63f95609a7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=400"}
                alt={product.name}
                className="w-full h-64 object-cover"
              />
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-2" data-testid={`product-name-${product.id}`}>
                  {product.name}
                </h3>
                <p className="text-gray-400 text-sm mb-4" data-testid={`product-description-${product.id}`}>
                  {product.description}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xl font-bold text-brand-gold" data-testid={`product-price-${product.id}`}>
                    ₦{product.price.toLocaleString()}
                  </span>
                  <Button
                    onClick={() => handleAddToCart(product)}
                    className="bg-brand-gold text-black px-4 py-2 rounded-lg font-medium hover:bg-yellow-500 transition-colors flex items-center space-x-2"
                    disabled={product.stock === 0 || product.stock === null}
                    data-testid={`button-add-to-cart-${product.id}`}
                  >
                    <ShoppingCart className="h-4 w-4" />
                    <span>{(product.stock === 0 || product.stock === null) ? "Out of Stock" : "Add to Cart"}</span>
                  </Button>
                </div>
                {product.stock && product.stock > 0 && product.stock <= 10 && (
                  <p className="text-yellow-500 text-xs mt-2">
                    Only {product.stock} left in stock!
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
