import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ShoppingCart } from "lucide-react";

interface MerchProduct {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  stock: number | null;
  isActive: boolean | null;
  jumiaLink: string | null;
}

export default function Merch({ products = [] }: { products?: MerchProduct[] }) {
  return (
    <div>
      {products.map((product: MerchProduct) => (
        <div key={product.id}>
          <h2>{product.name}</h2>
          <p>{product.description}</p>
          <a
            href={product.jumiaLink || "#"}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
            aria-disabled={!product.jumiaLink}
          >
            Buy on Jumia
          </a>
        </div>
      ))}
    </div>
  );
}
