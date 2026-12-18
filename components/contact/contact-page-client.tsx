"use client";

import { Suspense, useCallback, useEffect, useId, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { trackContactFormSubmitted } from "@/lib/analytics";
import { getHandleError } from "@/lib/handles";
import { validateCustomDomain } from "@/lib/plans";
import {
  PiEnvelopeSimpleLight,
  PiChatCircleLight,
  PiClockLight,
  PiArrowRightLight,
  PiMapPinLight,
  PiGlobeLight,
} from "react-icons/pi";

interface PrefillPayload {
  topic: "general" | "custom-domain";
  domain?: string;
  handle?: string;
}

function ContactQueryPrefill({ onPrefill }: { onPrefill: (payload: PrefillPayload) => void }) {
  const searchParams = useSearchParams();
  const appliedRef = useRef(false);

  useEffect(() => {
    if (appliedRef.current) return;
    const topic = searchParams.get("topic");
    if (topic !== "custom-domain") return;

    appliedRef.current = true;
    const rawDomain = searchParams.get("domain") ?? "";
    const domainCheck = validateCustomDomain(rawDomain);
    const rawHandle = (searchParams.get("handle") ?? "").trim().toLowerCase();
    const validHandle = rawHandle && !getHandleError(rawHandle) ? rawHandle : undefined;

    onPrefill({
      topic: "custom-domain",
      domain: domainCheck.valid ? domainCheck.normalized : undefined,
      handle: validHandle,
    });
  }, [searchParams, onPrefill]);

  return null;
}

export function ContactPageClient() {
  const router = useRouter();
  const { user } = useUser();
  const { toast } = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [topic, setTopic] = useState<"general" | "custom-domain">("general");
  const [requestedDomain, setRequestedDomain] = useState<string | undefined>(undefined);
  const [requestedHandle, setRequestedHandle] = useState<string | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    message?: string;
    form?: string;
  }>({});

  const nameRef = useRef<HTMLInputElement | null>(null);
  const emailRef = useRef<HTMLInputElement | null>(null);
  const messageRef = useRef<HTMLTextAreaElement | null>(null);

  const nameErrorId = useId();
  const emailErrorId = useId();
  const messageErrorId = useId();
  const formErrorId = useId();

  // Pre-fill signed-in Clerk user name and email cleanly
  useEffect(() => {
    if (!user) return;
    const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
    if (fullName) {
      setName((prev) => prev || fullName);
    }
    const primaryEmail = user.primaryEmailAddress?.emailAddress;
    if (primaryEmail) {
      setEmail((prev) => prev || primaryEmail);
    }
  }, [user]);

  const handlePrefill = useCallback((prefill: PrefillPayload) => {
    setTopic(prefill.topic);
    setRequestedDomain(prefill.domain);
    setRequestedHandle(prefill.handle);
    if (prefill.domain) {
      setSubject((prev) => prev || `Custom Domain Setup: ${prefill.domain}`);
      const profileLine = prefill.handle ? ` for getat.me/${prefill.handle}` : "";
      setMessage(
        (prev) =>
          prev ||
          `Hi GetAt.Me team,\n\nI would like to connect my custom domain (${prefill.domain})${profileLine} on my GetAt.Me plan.\n\nPlease share the DNS records to add.`,
      );
    } else {
      setSubject((prev) => prev || "Custom Domain Setup Request");
    }
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors: typeof errors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName) {
      nextErrors.name = "Please enter your name.";
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!trimmedMessage) {
      nextErrors.message = "Please enter a message.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.name) nameRef.current?.focus();
      else if (nextErrors.email) emailRef.current?.focus();
      else if (nextErrors.message) messageRef.current?.focus();
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          subject: subject.trim() || undefined,
          message: trimmedMessage,
          topic,
          domain: requestedDomain,
          handle: requestedHandle,
          website,
        }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(body?.error || "Failed to send message");
      }
      trackContactFormSubmitted();
      router.push("/thanks");
    } catch (error) {
      console.error("Contact form submission failed", error);
      const description = error instanceof Error ? error.message : "Please try again later.";
      setErrors({ form: description });
      toast({
        title: "Something went wrong",
        description,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="w-full">
      <Suspense fallback={null}>
        <ContactQueryPrefill onPrefill={handlePrefill} />
      </Suspense>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border/40 py-28 pt-36">
        <div className="absolute inset-0 bg-grid-pattern opacity-[0.04]" />
        <div className="absolute -top-24 left-1/2 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-radial-[at_50%_0%] from-primary/15 via-transparent to-transparent blur-3xl" />
        <div className="absolute bottom-0 left-0 h-48 w-48 bg-radial-[at_0%_100%] from-secondary/10 to-transparent blur-3xl" />

        <div className="relative mx-auto max-w-3xl px-4 text-center space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary animate-fade-in">
            <PiChatCircleLight className="h-4 w-4" aria-hidden="true" />
            <span>Get In Touch</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight animate-fade-in-up">
            Let&rsquo;s
            <span className="bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
              {" "}
              Talk
            </span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto animate-fade-in-up-delay-1">
            Questions, feedback, or custom domain setup? We&rsquo;d love to hear from you. Our team
            typically responds within 24 hours.
          </p>
        </div>
      </section>

      {/* 2-Column Contact Section */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-5xl px-4">
          <div className="grid gap-12 md:grid-cols-[1fr_1.4fr]">
            {/* Left Column - Info & Context */}
            <div className="space-y-8 min-w-0">
              <div>
                <h2 className="text-2xl font-bold tracking-tight mb-3">How can we help?</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Whether you&rsquo;re curious about features, need concierge custom domain DNS
                  setup on Pro, or want to explore a partnership, we&rsquo;re here for it.
                </p>
              </div>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <PiEnvelopeSimpleLight className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm">Email</p>
                    <a
                      href="mailto:contact@getatme.com"
                      className="text-sm text-muted-foreground hover:text-primary transition-colors [overflow-wrap:anywhere]"
                    >
                      contact@getatme.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <PiClockLight className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm">Response Time</p>
                    <p className="text-sm text-muted-foreground">
                      Within 24 hours on business days
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <PiMapPinLight className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm">Location</p>
                    <p className="text-sm text-muted-foreground">North Carolina, USA</p>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-border/40 bg-card/30 p-5 space-y-3">
                <p className="text-sm font-semibold">Looking for answers?</p>
                <p className="text-sm text-muted-foreground">
                  Check our FAQ for quick answers to common questions about plans, features, and
                  more.
                </p>
                <Button asChild variant="outline" size="sm">
                  <Link href="/faq">
                    Visit FAQ
                    <PiArrowRightLight className="ml-2 h-3 w-3" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </div>

            {/* Right Column - Form */}
            <div className="min-w-0 rounded-xl border border-border/50 bg-card/30 backdrop-blur-xs p-5 sm:p-8">
              <div role="status" aria-live="polite">
                {topic === "custom-domain" && (
                  <div className="mb-6 flex items-start gap-3 rounded-lg border border-primary/30 bg-primary/10 p-4 text-sm">
                    <PiGlobeLight
                      className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <div className="min-w-0 [overflow-wrap:anywhere]">
                      <p className="font-semibold text-foreground">Concierge Custom Domain Setup</p>
                      <p className="text-muted-foreground">
                        {requestedDomain
                          ? `Pre-filled for ${requestedDomain}. Confirm your details below and we will send your DNS setup instructions.`
                          : "Enter your domain below and we will send your DNS setup instructions."}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <form onSubmit={onSubmit} className="space-y-6" noValidate>
                {/* Honeypot field — strictly hidden from keyboard, AT, and autofill */}
                <input
                  type="text"
                  name="website"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  hidden
                  aria-hidden="true"
                  tabIndex={-1}
                  autoComplete="off"
                />

                <div className="space-y-2">
                  <label className="text-sm font-semibold" htmlFor="contact-name">
                    Name
                  </label>
                  <Input
                    ref={nameRef}
                    id="contact-name"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder="Your name"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? nameErrorId : undefined}
                    className="bg-background/50 border-border/60 focus:border-primary/50 transition-colors"
                    required
                  />
                  {errors.name && (
                    <p id={nameErrorId} role="alert" className="text-xs text-destructive">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold" htmlFor="contact-email">
                    Email
                  </label>
                  <Input
                    ref={emailRef}
                    id="contact-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="you@example.com"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? emailErrorId : undefined}
                    className="bg-background/50 border-border/60 focus:border-primary/50 transition-colors"
                    required
                  />
                  {errors.email && (
                    <p id={emailErrorId} role="alert" className="text-xs text-destructive">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold" htmlFor="contact-subject">
                    Subject
                  </label>
                  <Input
                    id="contact-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="How can we help?"
                    className="bg-background/50 border-border/60 focus:border-primary/50 transition-colors"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold" htmlFor="contact-message">
                    Message
                  </label>
                  <Textarea
                    ref={messageRef}
                    id="contact-message"
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                    }}
                    placeholder="Tell us how we can help..."
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? messageErrorId : undefined}
                    className="min-h-36 bg-background/50 border-border/60 focus:border-primary/50 transition-colors resize-none"
                    required
                  />
                  {errors.message && (
                    <p id={messageErrorId} role="alert" className="text-xs text-destructive">
                      {errors.message}
                    </p>
                  )}
                </div>

                {errors.form && (
                  <p id={formErrorId} role="alert" className="text-sm text-destructive">
                    {errors.form}
                  </p>
                )}

                <div className="flex justify-end pt-2">
                  <Button type="submit" size="lg" disabled={isSubmitting}>
                    {isSubmitting ? "Sending..." : "Send Message"}
                    {!isSubmitting && (
                      <PiArrowRightLight className="ml-2 h-4 w-4" aria-hidden="true" />
                    )}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
