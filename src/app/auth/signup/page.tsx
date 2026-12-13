"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { supabase } from "@/lib/supabase";
import { validateGstin } from "@/lib/gstin";
import AuthBackground from "@/components/auth/AuthBackground";
import AuthLeftPanel from "@/components/auth/AuthLeftPanel";
import AuthCard from "@/components/auth/AuthCard";
import { AnimatedInput, AnimatedPasswordInput, AnimatedSelect } from "@/components/auth/AuthInputs";
import AuthSubmitButton from "@/components/auth/AuthSubmitButton";
import SuccessOverlay from "@/components/auth/SuccessOverlay";

// Forecastify currently ships grocery data, forecasts and catalogues only, so
// sign-up is limited to grocery store types. Add more types here once their
// starter data exists.
const storeCategories = [
  "Grocery & Supermarket",
  "Kirana / General Store",
];

const storeSizes = [
  "Small (1-5 employees)", "Medium (6-25 employees)",
  "Large (26-100 employees)", "Enterprise (100+ employees)",
];

function MobileBrandHeader() {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.2, ease: "easeOut" }}
      className="lg:hidden flex items-center gap-3 mb-6 justify-center"
    >
      <div
        className="rounded-[var(--radius-md)] bg-accent flex items-center justify-center shrink-0 shadow-md"
        style={{ width: 36, height: 36 }}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M3 20L7 10L11 13L17 6L21 10" stroke="var(--accent-foreground)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="17" cy="6" r="2.3" fill="var(--accent-foreground)" />
        </svg>
      </div>
      <span className="fx-display text-[22px] font-semibold text-foreground">Forecastify</span>
    </motion.div>
  );
}

interface SignupFieldErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
  storeName?: string;
  storeCategory?: string;
  storeSize?: string;
  gstNumber?: string;
}

export default function SignupPage() {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<SignupFieldErrors>({});
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [loadStarterCatalog, setLoadStarterCatalog] = useState(true);
  const [confirmEmailSentTo, setConfirmEmailSentTo] = useState("");
  const [resentNotice, setResentNotice] = useState("");
  const alertResent = () => setResentNotice("Sent again. It can take a minute to arrive; check spam too.");

  const [formData, setFormData] = useState({
    fullName: "", email: "", phone: "", password: "", confirmPassword: "",
    storeName: "", storeCategory: "Grocery & Supermarket", storeSize: "", storeAddress: "",
    city: "", state: "", pincode: "", gstNumber: "", numberOfOutlets: "1",
  });

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // Validation rules are unchanged — the same checks, in the same order, with
  // the same messages. They are additionally attributed to the fields they
  // came from so each one can be surfaced in place.
  const validateStep1 = () => {
    if (!formData.fullName || !formData.email || !formData.phone || !formData.password) {
      setError("Please fill in all required fields");
      setFieldErrors({
        fullName: formData.fullName ? undefined : "Full name is required",
        email: formData.email ? undefined : "Email address is required",
        phone: formData.phone ? undefined : "Phone number is required",
        password: formData.password ? undefined : "Password is required",
      });
      return false;
    }
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      setFieldErrors({ password: "Password must be at least 6 characters" });
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      setFieldErrors({ confirmPassword: "Passwords do not match" });
      return false;
    }
    setError("");
    setFieldErrors({});
    return true;
  };

  const handleNext = () => { if (validateStep1()) setStep(2); };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.storeName || !formData.storeCategory || !formData.storeSize) {
      setError("Please fill in all required store details");
      setFieldErrors({
        storeName: formData.storeName ? undefined : "Store name is required",
        storeCategory: formData.storeCategory ? undefined : "Store category is required",
        storeSize: formData.storeSize ? undefined : "Store size is required",
      });
      return;
    }
    // GST is optional, but a malformed one must not reach the profile — it
    // ends up on tax documents.
    const gstError = validateGstin(formData.gstNumber);
    if (gstError) {
      setError(gstError);
      setFieldErrors({ gstNumber: gstError });
      return;
    }
    setError(""); setFieldErrors({}); setLoading(true);
    const email = formData.email.trim().toLowerCase();
    const profileFields = {
      full_name: formData.fullName.trim(),
      phone: formData.phone.trim(),
      store_name: formData.storeName.trim(),
      store_category: formData.storeCategory || "Grocery & Supermarket",
      store_size: formData.storeSize,
      store_address: formData.storeAddress.trim() || null,
      city: formData.city.trim() || null,
      state: formData.state.trim() || null,
      pincode: formData.pincode.trim() || null,
      gst_number: formData.gstNumber || null,
      number_of_outlets: parseInt(formData.numberOfOutlets) || 1,
    };
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password: formData.password,
        options: {
          // Where the confirmation e-mail link should land (only used when
          // "Confirm email" is switched on in Supabase).
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          // The database trigger copies these into public.profiles.
          data: { ...profileFields, number_of_outlets: String(profileFields.number_of_outlets) },
        },
      });
      if (error) {
        console.error("Signup error:", error);
        const msg = error.message.toLowerCase();
        if (msg.includes("rate limit")) {
          setError("Too many sign-up attempts. Please wait a few minutes and try again.");
        } else if (msg.includes("already registered") || msg.includes("already exists") || msg.includes("already in use")) {
          setError("This email is already registered.");
        } else if (msg.includes("password")) {
          setError(error.message);
          setStep(1);
          setFieldErrors({ password: error.message });
        } else {
          setError(error.message);
        }
        setLoading(false);
        return;
      }

      // With "Confirm email" ON, Supabase hides whether an e-mail is taken:
      // an existing address comes back as a user with no identities.
      if (data.user && (data.user.identities?.length ?? 0) === 0) {
        setError("This email is already registered.");
        setLoading(false);
        return;
      }

      if (!data.session) {
        // Account created, but Supabase wants the e-mail confirmed first.
        setConfirmEmailSentTo(email);
        setLoading(false);
        return;
      }

      // Signed in straight away. Make sure the profile has every field
      // (the database trigger normally does this already).
      const { error: profileError } = await supabase
        .from("profiles")
        .upsert({ id: data.session.user.id, ...profileFields, updated_at: new Date().toISOString() }, { onConflict: "id" });
      if (profileError) console.warn("Profile upsert skipped:", profileError.message);

      if (loadStarterCatalog) {
        try {
          await fetch("/api/seed-inventory", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId: data.session.user.id }),
          });
        } catch (seedErr) {
          console.warn("Starter catalogue could not be loaded:", seedErr);
        }
      }

      setLoading(false);
      setShowSuccess(true);
    } catch (err) {
      console.error("Unexpected error:", err);
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  };
  const handleSuccessComplete = () => {
    router.push("/dashboard");
  };

  // The banner carries anything not already attached to a field, so one
  // failure is never announced twice.
  const hasFieldError = Object.values(fieldErrors).some(Boolean);
  const showBanner = Boolean(error) && !hasFieldError;

  const stepMotion = reduceMotion
    ? { initial: false as const, animate: { opacity: 1, x: 0 }, transition: { duration: 0 } }
    : {
        initial: { opacity: 0, x: 8 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -8 },
        transition: { duration: 0.2, ease: "easeOut" as const },
      };

  return (
    <div className="min-h-[100dvh] flex flex-col lg:flex-row relative">
      {/* Decorative ambient layer */}
      <AuthBackground />

      <SuccessOverlay show={showSuccess} onComplete={handleSuccessComplete} />

      {/* Brand panel — desktop only */}
      <AuthLeftPanel mode="signup" step={step} />

      {/* Form column — scrolls independently so a short viewport never clips it */}
      <div className="w-full lg:w-[47%] flex flex-col justify-center items-center px-[4vw] py-[5vh] relative z-10 lg:max-h-[100dvh] lg:overflow-y-auto bg-background">
        <AuthCard>
          <MobileBrandHeader />

          {confirmEmailSentTo ? (
            <div className="space-y-4" role="status" aria-live="polite">
              <h1 className="fx-display text-[22px] xl:text-[26px] font-semibold text-foreground">Check your email</h1>
              <p className="text-sm text-muted-foreground">
                We sent a confirmation link to <strong className="text-foreground">{confirmEmailSentTo}</strong>.
                Open it on this device to activate your store, then sign in.
              </p>
              <button
                type="button"
                className="fx-btn w-full py-3 text-sm font-medium"
                onClick={async () => {
                  const { error: resendError } = await supabase.auth.resend({
                    type: "signup",
                    email: confirmEmailSentTo,
                    options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
                  });
                  setError(resendError ? resendError.message : "");
                  if (!resendError) alertResent();
                }}
              >
                Resend confirmation email
              </button>
              {resentNotice && <p className="text-xs text-muted-foreground text-center">{resentNotice}</p>}
              <Link href={`/auth/login?email=${encodeURIComponent(confirmEmailSentTo)}`} className="fx-btn w-full py-3 text-sm font-medium inline-flex justify-center">
                Go to sign in
              </Link>
            </div>
          ) : (
          <>
          {/* Decorative mirror of the "Step n of 2" text below */}
          <div aria-hidden="true" className="lg:hidden flex items-center justify-center gap-1.5 mb-5">
            <div
              className={`h-1.5 w-8 rounded-full origin-left transition-transform duration-[var(--t-fast)] ease-[var(--ease-out)] ${
                step === 1 ? "bg-accent" : "bg-muted scale-x-[0.375]"
              }`}
            />
            <div
              className={`h-1.5 w-8 rounded-full origin-left transition-transform duration-[var(--t-fast)] ease-[var(--ease-out)] ${
                step === 2 ? "bg-accent" : "bg-muted scale-x-[0.375]"
              }`}
            />
          </div>

          <div className="mb-6 xl:mb-8">
            <p className="fx-eyebrow mb-1">Step {step} of 2</p>
            <h1 className="fx-display text-[22px] xl:text-[26px] font-semibold text-foreground">
              {step === 1 ? "Create your account" : "Store details"}
            </h1>
            {step === 1 && (
              <p className="text-sm text-muted-foreground mt-1">
                Enter your personal details to get started
              </p>
            )}
          </div>

          <AnimatePresence initial={false}>
            {showBanner && (
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
                transition={{ duration: reduceMotion ? 0 : 0.14, ease: "easeOut" }}
                className="bg-danger-soft border border-danger/25 text-danger rounded-[var(--radius-md)] px-4 py-3 text-sm font-medium mb-4"
                role="alert"
              >
                {error.includes("already registered") ? (
                  <>
                    This email address is already registered.{" "}
                    <Link
                      href={`/auth/login?email=${encodeURIComponent(formData.email)}`}
                      className="font-semibold underline hover:opacity-80"
                    >
                      Sign in instead
                    </Link>
                  </>
                ) : (
                  error
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div key="step1" {...stepMotion} className="space-y-3 xl:space-y-4">
                <AnimatedInput
                  id="su-name"
                  label="Full Name *"
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => updateField("fullName", e.target.value)}
                  placeholder="Priya Sharma"
                  required
                  autoComplete="name"
                  error={fieldErrors.fullName}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 xl:gap-4">
                  <AnimatedInput
                    id="su-email"
                    label="Email Address *"
                    type="email"
                    value={formData.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    placeholder="you@yourstore.com"
                    required
                    autoComplete="email"
                    error={fieldErrors.email}
                  />
                  <AnimatedInput
                    id="su-phone"
                    label="Phone Number *"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                    placeholder="+91 9876543210"
                    required
                    autoComplete="tel"
                    error={fieldErrors.phone}
                  />
                </div>

                <AnimatedPasswordInput
                  id="su-pass"
                  label="Password *"
                  value={formData.password}
                  onChange={(e) => updateField("password", e.target.value)}
                  showPassword={showPassword}
                  onToggleShowPassword={() => setShowPassword(!showPassword)}
                  placeholder="Enter a password"
                  hint="Must be at least 6 characters."
                  minLength={6}
                  required
                  autoComplete="new-password"
                  error={fieldErrors.password}
                />

                <AnimatedInput
                  id="su-confirm"
                  label="Confirm Password *"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) => updateField("confirmPassword", e.target.value)}
                  placeholder="Re-enter your password"
                  minLength={6}
                  required
                  autoComplete="new-password"
                  error={fieldErrors.confirmPassword}
                />

                <div className="pt-1">
                  <AuthSubmitButton loading={false} onClick={handleNext} type="button">
                    Continue to Store Details
                  </AuthSubmitButton>
                </div>
              </motion.div>
            ) : (
              <motion.form
                key="step2"
                {...stepMotion}
                onSubmit={handleSignup}
                className="space-y-3 xl:space-y-4"
              >
                <AnimatedInput
                  id="su-store"
                  label="Store Name *"
                  type="text"
                  value={formData.storeName}
                  onChange={(e) => updateField("storeName", e.target.value)}
                  placeholder="My Retail Store"
                  required
                  autoComplete="organization"
                  error={fieldErrors.storeName}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 xl:gap-4">
                  <AnimatedSelect
                    id="su-cat"
                    label="Store Category *"
                    value={formData.storeCategory}
                    onChange={(e) => updateField("storeCategory", e.target.value)}
                    placeholder="Select category"
                    options={storeCategories}
                    required
                    error={fieldErrors.storeCategory}
                  />
                  <AnimatedSelect
                    id="su-size"
                    label="Store Size *"
                    value={formData.storeSize}
                    onChange={(e) => updateField("storeSize", e.target.value)}
                    placeholder="Select size"
                    options={storeSizes}
                    required
                    error={fieldErrors.storeSize}
                  />
                </div>

                <AnimatedInput
                  id="su-addr"
                  label="Store Address"
                  type="text"
                  value={formData.storeAddress}
                  onChange={(e) => updateField("storeAddress", e.target.value)}
                  placeholder="123 Market Street"
                  autoComplete="street-address"
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 xl:gap-4">
                  <AnimatedInput
                    id="su-city"
                    label="City"
                    type="text"
                    value={formData.city}
                    onChange={(e) => updateField("city", e.target.value)}
                    placeholder="Mumbai"
                    autoComplete="address-level2"
                  />
                  <AnimatedInput
                    id="su-state"
                    label="State"
                    type="text"
                    value={formData.state}
                    onChange={(e) => updateField("state", e.target.value)}
                    placeholder="Maharashtra"
                    autoComplete="address-level1"
                  />
                  <AnimatedInput
                    id="su-pin"
                    label="PIN Code"
                    type="text"
                    value={formData.pincode}
                    onChange={(e) => updateField("pincode", e.target.value)}
                    placeholder="400001"
                    autoComplete="postal-code"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 xl:gap-4">
                  <AnimatedInput
                    id="su-gst"
                    label="GST Number"
                    type="text"
                    maxLength={15}
                    spellCheck={false}
                    value={formData.gstNumber}
                    onChange={(e) => updateField("gstNumber", e.target.value.toUpperCase())}
                    placeholder="27AAPFU0939F1ZV"
                    hint="Optional — leave blank if not GST registered"
                    error={fieldErrors.gstNumber}
                    className="uppercase"
                  />
                  <AnimatedInput
                    id="su-outlets"
                    label="Number of Outlets"
                    type="number"
                    min="1"
                    value={formData.numberOfOutlets}
                    onChange={(e) => updateField("numberOfOutlets", e.target.value)}
                  />
                </div>

                <label htmlFor="su-starter" className="flex items-start gap-3 text-sm text-secondary-foreground cursor-pointer select-none">
                  <input
                    id="su-starter"
                    type="checkbox"
                    checked={loadStarterCatalog}
                    onChange={(e) => setLoadStarterCatalog(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[var(--accent)]"
                  />
                  <span>
                    Start with a sample grocery catalogue
                    <span className="block text-xs text-muted-foreground">
                      About 500 common grocery products with stock levels, so every screen has data. You can delete them later.
                    </span>
                  </span>
                </label>

                <div className="flex gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="fx-btn flex-1 py-3 text-sm font-medium"
                  >
                    Back
                  </button>
                  <div className="flex-[2]">
                    <AuthSubmitButton loading={loading} loadingLabel="Creating account…">
                      Create Account
                    </AuthSubmitButton>
                  </div>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          </>
          )}

          <p className="text-center text-sm text-muted-foreground mt-6 xl:mt-8">
            Already have an account?{" "}
            <Link
              href="/auth/login"
              className="font-semibold hover:underline fx-focus rounded inline-block relative group"
              style={{ color: "var(--accent-hover)" }}
            >
              <span>Sign In</span>
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 w-full h-[1.5px] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-[var(--t-fast)] ease-[var(--ease-out)]"
                style={{ backgroundColor: "var(--accent-hover)" }}
              />
            </Link>
          </p>
        </AuthCard>
      </div>
    </div>
  );
}
