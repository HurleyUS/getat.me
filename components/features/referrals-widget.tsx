"use client";

import { useUser } from "@clerk/nextjs";
import { useConvexAuth, useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PiUsers } from "react-icons/pi";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { SignInButton } from "@clerk/nextjs";

interface ReferralsWidgetProps {
  userId: string;
  handle: string;
}

export function ReferralsWidget({ userId, handle }: ReferralsWidgetProps) {
  const { user } = useUser();
  const { isAuthenticated } = useConvexAuth();
  const { toast } = useToast();
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const referrerProfile = useQuery(api.users.getCurrentUserProfile, isAuthenticated ? {} : "skip");
  const referredUser = useQuery(api.users.getUserByID, { userId });
  const createReferral = useMutation(api.referrals.createReferral);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedFirstName = firstName.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedMessage = message.trim();

    if (!user?.id || !trimmedFirstName || !trimmedEmail) {
      toast({
        title: "Missing information",
        description: "Please fill out all required fields.",
        variant: "destructive",
      });
      return;
    }

    if (
      trimmedFirstName.length > 100 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail) ||
      trimmedPhone.length > 40 ||
      trimmedMessage.length > 2000
    ) {
      toast({
        title: "Invalid details",
        description: "Please enter a valid email address and keep fields within allowed lengths.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await createReferral({
        referrerUserId: user.id,
        referredUserId: userId,
        referredFirstName: trimmedFirstName,
        referredEmail: trimmedEmail,
        referredPhone: trimmedPhone || undefined,
        message: trimmedMessage || undefined,
      });

      // Get referrer's handle for email
      const referrerHandle = referrerProfile?.handle || user.id;
      const profileOwnerEmail = referredUser?.email || "contact@getatme.com";

      // Send templated emails (rendered & HTML-escaped server-side)
      const [refereeRes, referredRes] = await Promise.all([
        fetch("/api/resend", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            template: "referral_referee",
            to: trimmedEmail,
            firstName: trimmedFirstName,
            referrerHandle,
            targetHandle: handle,
            message: trimmedMessage || undefined,
          }),
        }),
        fetch("/api/resend", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            template: "referral_owner",
            to: profileOwnerEmail,
            targetHandle: handle,
            referrerHandle,
            firstName: trimmedFirstName,
            refereeEmail: trimmedEmail,
            phone: trimmedPhone || undefined,
            message: trimmedMessage || undefined,
          }),
        }),
      ]);

      if (!refereeRes.ok || !referredRes.ok) {
        throw new Error("Failed to send emails");
      }

      toast({
        title: "Referral sent!",
        description: "Both parties have been notified via email.",
      });

      // Reset form
      setFirstName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch {
      toast({
        title: "Error",
        description: "Failed to send referral",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <PiUsers className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1">
            <CardTitle>Send Referral</CardTitle>
            <CardDescription>Refer someone to @{handle}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {!user ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Sign in to refer someone to @{handle}</p>
            <SignInButton mode="modal">
              <Button className="w-full">Sign In to Send Referral</Button>
            </SignInButton>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="first-name">First Name *</Label>
              <Input
                id="first-name"
                type="text"
                placeholder="John"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="ref-email">Email *</Label>
              <Input
                id="ref-email"
                type="email"
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="ref-phone">Phone</Label>
              <Input
                id="ref-phone"
                type="tel"
                placeholder="(555) 123-4567"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="ref-message">Message</Label>
              <Textarea
                id="ref-message"
                placeholder="Why are you referring them?"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
              />
            </div>

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Sending..." : "Send Referral"}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
