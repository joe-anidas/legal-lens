"use client";

import { LawyerProfile } from "@/types/lawyer";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { BadgeCheck, Star } from "lucide-react";

interface LawyerCardProps {
  lawyer: LawyerProfile;
  onRequestConsultation?: (lawyer: LawyerProfile) => void;
}

export function LawyerCard({ lawyer, onRequestConsultation }: LawyerCardProps) {
  const initials = lawyer.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const details = [
    { label: "Experience", value: `${lawyer.yearsOfExperience} years` },
    { label: "Languages", value: lawyer.languages.join(", ") },
    { label: "Bar association", value: lawyer.barAssociation },
    { label: "License", value: lawyer.licenseNumber },
  ];

  return (
    <Card className="flex flex-col p-6">
      <div className="flex items-start gap-4">
        <Avatar className="h-14 w-14">
          <AvatarImage src={lawyer.profilePhoto} alt="" />
          <AvatarFallback className="bg-secondary font-semibold text-secondary-foreground">{initials}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <h3 className="flex items-center gap-1.5 text-lg font-semibold leading-snug">
            {lawyer.name}
            {lawyer.verified && (
              <BadgeCheck role="img" aria-label="Verified" className="h-5 w-5 shrink-0 text-primary" />
            )}
          </h3>
          <p className="text-muted-foreground">{lawyer.location}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-sm">
            <Star aria-hidden="true" className="h-4 w-4 fill-chart-3 text-chart-3" />
            <span className="font-semibold">{lawyer.rating.toFixed(1)}</span>
            <span className="text-muted-foreground">from {lawyer.reviewCount} reviews</span>
          </p>
        </div>
      </div>

      <p className="mt-5 line-clamp-3 text-muted-foreground">{lawyer.bio}</p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {lawyer.specializations.slice(0, 3).map((spec) => (
          <Badge key={spec} variant="secondary">
            {spec}
          </Badge>
        ))}
        {lawyer.specializations.length > 3 && (
          <Badge variant="outline">+{lawyer.specializations.length - 3} more</Badge>
        )}
      </div>

      <dl className="mb-6 mt-5 space-y-1.5 text-sm">
        {details.map(({ label, value }) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="shrink-0 text-muted-foreground">{label}</dt>
            <dd className="text-right">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-auto flex items-center justify-between gap-4 border-t pt-5">
        <p>
          <span className="text-xl font-semibold">
            {lawyer.currency}
            {lawyer.hourlyRate}
          </span>{" "}
          <span className="text-sm text-muted-foreground">per hour</span>
        </p>
        <Button onClick={() => onRequestConsultation?.(lawyer)}>Request consultation</Button>
      </div>
    </Card>
  );
}
