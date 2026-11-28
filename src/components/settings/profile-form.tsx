"use client";

import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { TimeZonePicker } from "@/components/settings/timezone-picker";
import { api, ClientApiError } from "@/lib/client-api";
import { profileSchema } from "@/lib/validation";

type Values = z.infer<typeof profileSchema>;

export function ProfileForm({ initial }: { initial: Values }) {
  const router = useRouter();
  const form = useForm<Values>({ resolver: zodResolver(profileSchema), defaultValues: initial });

  async function onSubmit(values: Values) {
    try {
      await api("/api/me", { method: "PATCH", body: values });
      toast.success("Profile saved");
      router.refresh();
    } catch (err) {
      if (err instanceof ClientApiError && err.fields) {
        for (const [f, message] of Object.entries(err.fields)) form.setError(f as keyof Values, { message });
      }
      toast.error(err instanceof Error ? err.message : "Could not save");
    }
  }

  return (
    <Card>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>Your name, sign-in email and time zone.</CardDescription>
          </CardHeader>
          <CardContent className="mt-4 grid gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input autoComplete="name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" autoComplete="email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="timeZone"
              render={({ field }) => (
                <FormItem className="sm:col-span-2">
                  <FormLabel>Time zone</FormLabel>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <FormControl>
                      <TimeZonePicker value={field.value} onChange={field.onChange} />
                    </FormControl>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => field.onChange(Intl.DateTimeFormat().resolvedOptions().timeZone)}
                    >
                      Use this device&apos;s time zone
                    </Button>
                  </div>
                  <FormDescription>
                    Used for &ldquo;this week&rdquo; (from Monday 00:00), streaks and every date in the app.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="mt-4 justify-end">
            <Button type="submit" disabled={form.formState.isSubmitting}>
              Save profile
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
