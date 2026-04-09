"use client";

import { z } from "zod";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { OctagonAlertIcon } from "lucide-react";
import { FaGithub, FaGoogle } from "react-icons/fa";
import { zodResolver } from "@hookform/resolvers/zod";

import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertTitle } from "@/components/ui/alert";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { getSafeCallbackUrl } from "../../lib/callback-url";

const formSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
  email: z.string().email(),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
  confirmPassword: z.string().min(1, { message: "Please confirm your password" }),
})
.refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

interface Props {
  callbackUrl?: string;
}

export const SignUpView = ({ callbackUrl }: Props) => {
  const router = useRouter();
  const safeCallbackUrl = getSafeCallbackUrl(callbackUrl);

  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    setError(null);
    setPending(true);

    authClient.signUp.email(
      {
        name: data.name,
        email: data.email,
        password: data.password,
        callbackURL: safeCallbackUrl,
      },
      {
        onSuccess: () => {
          setPending(false);
          router.push(safeCallbackUrl);
        },
        onError: ({ error }) => {
          setPending(false);
          if (error.message?.includes("already exists")) {
            setError("Email already registered");
          } else {
            setError(error.message || "Sign up failed");
          }
        },
      }
    );
  };

  const onSocial = (provider: "github" | "google") => {
    setError(null);
    setPending(true);

    try {
      authClient.signIn.social(
        {
          provider: provider,
          callbackURL: safeCallbackUrl,
        },
        {
          onSuccess: () => {
            setPending(false);
            router.push(safeCallbackUrl);
          },
          onError: ({ error }) => {
            setPending(false);
            setError(error.message || `${provider} sign-up failed`);
          },
        }
      );
    } catch {
      setPending(false);
      setError("An unexpected error occurred");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Mobile Header */}
      <div className="bg-white px-4 py-6 border-b border-gray-100 md:hidden">
        <div className="flex items-center justify-center gap-2">
          <Image src="/logo.png" alt="NeexMeet" width={36} height={36} className="h-9 w-9" />
          <span className="font-bold text-xl">NeexMeet</span>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center p-4 md:p-8">
        <Card className="w-full max-w-md overflow-hidden">
          <CardContent className="p-0">
            {/* Desktop Logo */}
            <div className="hidden md:flex flex-col items-center gap-3 p-8 pb-0">
              <Image src="/logo.png" alt="NeexMeet" width={64} height={64} className="h-16 w-16" />
              <p className="text-2xl font-bold">NeexMeet</p>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="p-6 md:p-8">
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col items-center text-center md:hidden">
                    <h1 className="text-xl font-bold">Create account</h1>
                    <p className="text-sm text-muted-foreground">Sign up to get started</p>
                  </div>
                  <div className="flex flex-col items-center text-center hidden md:block">
                    <h1 className="text-2xl font-bold">{`Let's get started`}</h1>
                    <p className="text-muted-foreground">Create your account</p>
                  </div>

                  <div className="grid gap-2">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm">Name</FormLabel>
                          <FormControl>
                            <Input
                              type="text"
                              placeholder="Your name"
                              {...field}
                              className="h-12 touch-target"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid gap-2">
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm">Email</FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              placeholder="you@example.com"
                              {...field}
                              className="h-12 touch-target"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid gap-2">
                    <FormField
                      control={form.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm">Password</FormLabel>
                          <FormControl>
                            <Input
                              type="password"
                              placeholder="••••••••"
                              {...field}
                              className="h-12 touch-target"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid gap-2">
                    <FormField
                      control={form.control}
                      name="confirmPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm">Confirm Password</FormLabel>
                          <FormControl>
                            <Input
                              type="password"
                              placeholder="••••••••"
                              {...field}
                              className="h-12 touch-target"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  {!!error && (
                    <Alert className="bg-red-50 border-red-200">
                      <OctagonAlertIcon className="h-4 w-4 !text-red-600" />
                      <AlertTitle className="text-red-700 text-sm">{error}</AlertTitle>
                    </Alert>
                  )}
                  
                  <Button
                    disabled={pending}
                    type="submit"
                    className="w-full h-12 touch-target"
                  >
                    {pending ? "Creating account..." : "Create account"}
                  </Button>
                  
                  <div className="relative text-center text-sm">
                    <span className="bg-card text-muted-foreground px-2">
                      Or continue with
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      disabled={pending}
                      onClick={() => onSocial("google")}
                      variant="outline"
                      type="button"
                      className="h-12 touch-target"
                    >
                      <FaGoogle className="mr-2" />
                      Google
                    </Button>
                    <Button
                      disabled={pending}
                      onClick={() => onSocial("github")}
                      variant="outline"
                      type="button"
                      className="h-12 touch-target"
                    >
                      <FaGithub className="mr-2" />
                      GitHub
                    </Button>
                  </div>
                  
                  <div className="text-center text-sm">
                    {`Already have an account?`}{" "}
                    <Link href="/sign-in" className="text-primary font-medium underline-offset-4 hover:underline">
                      Sign in
                    </Link>
                  </div>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>

      <div className="text-muted-foreground text-center text-xs px-4 pb-6">
        By clicking continue, you agree to our <a href="#">Terms</a> and <a href="#">Privacy Policy</a>
      </div>
    </div>
  );
};
