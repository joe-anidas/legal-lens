"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FileText, Scale, Loader2 } from "lucide-react";

const ROLES = [
  {
    role: "user",
    icon: FileText,
    title: "I have documents to read",
    items: ["Get documents explained in plain language", "See risks and points to negotiate", "Ask a verified lawyer"],
    action: "Continue as User",
  },
  {
    role: "lawyer",
    icon: Scale,
    title: "I'm a lawyer",
    items: ["Create a verified profile", "Accept consultation requests", "Chat and meet with clients"],
    action: "Continue as Lawyer",
  },
] as const;

interface RoleSelectionDialogProps {
  open: boolean;
  onSelectRole: (role: "user" | "lawyer") => Promise<void>;
}

export function RoleSelectionDialog({ open, onSelectRole }: RoleSelectionDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<"user" | "lawyer" | null>(null);

  const handleRoleSelection = async (role: "user" | "lawyer") => {
    setSelectedRole(role);
    setIsLoading(true);
    try {
      await onSelectRole(role);
    } catch (error) {
      console.error("Error selecting role:", error);
    } finally {
      setIsLoading(false);
      setSelectedRole(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-2xl [&>button]:hidden">
        <DialogHeader>
          <DialogTitle className="text-2xl">How will you use LegalLens?</DialogTitle>
          <DialogDescription className="text-base">You can change this later in settings.</DialogDescription>
        </DialogHeader>

        <div className="mt-2 grid gap-4 md:grid-cols-2">
          {ROLES.map(({ role, icon: Icon, title, items, action }) => (
            <div key={role} className="flex flex-col rounded-2xl border p-6">
              <Icon aria-hidden="true" className="h-6 w-6 text-primary" />
              <h3 className="mt-3 text-lg font-semibold">{title}</h3>
              <ul className="mb-6 mt-3 space-y-2 text-muted-foreground">
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <Button className="mt-auto w-full" disabled={isLoading} onClick={() => handleRoleSelection(role)}>
                {isLoading && selectedRole === role ? (
                  <>
                    <Loader2 className="animate-spin" />
                    Setting up
                  </>
                ) : (
                  action
                )}
              </Button>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
