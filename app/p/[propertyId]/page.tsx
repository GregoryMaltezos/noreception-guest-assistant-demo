"use client";

import { useParams } from "next/navigation";
import { clients } from "@/lib/clients";
import {
  isPremiumClientProperty,
  type ClientProperty,
} from "@/lib/Clients/types";
import StandardPage from "./Templates/StandardPage";
import PremiumPage from "./Templates/PremiumPage";

export default function PropertyPage() {
  const params = useParams();
  const propertyId = params.propertyId as string;

  const property = clients[propertyId as keyof typeof clients] as
    | ClientProperty
    | undefined;

  if (!property) {
    return (
      <main className="p-8">
        <h1>Property not found</h1>
      </main>
    );
  }

  if (isPremiumClientProperty(property)) {
    return <PremiumPage property={property} />;
  }

  return <StandardPage property={property} />;
}