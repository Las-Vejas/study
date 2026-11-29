"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MoreHorizontalIcon, PlusIcon } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Avatar } from "@/components/profile-menu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useUser } from "@/components/user-context";
import { api, ClientApiError } from "@/lib/client-api";
import { formatDateTime } from "@/lib/timezone";

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: "USER" | "SUPERADMIN";
  disabled: boolean;
  canSignIn: boolean;
  questions: number;
  subjects: number;
  sessions: number;
  lastLoginAt: string | null;
}

type Pending = { kind: "delete" | "disable" | "signout"; user: AdminUserRow } | null;

export function UsersTable({ users }: { users: AdminUserRow[] }) {
  const router = useRouter();
  const me = useUser();
  const [createOpen, setCreateOpen] = useState(false);
  const [resetting, setResetting] = useState<AdminUserRow | null>(null);
  const [pending, setPending] = useState<Pending>(null);

  async function patch(user: AdminUserRow, body: object, message: string) {
    try {
      await api(`/api/admin/users/${user.id}`, { method: "PATCH", body });
      toast.success(message);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update the user");
    }
  }

  async function confirmPending() {
    if (!pending) return;
    const { kind, user } = pending;
    try {
      if (kind === "delete") await api(`/api/admin/users/${user.id}`, { method: "DELETE" });
      if (kind === "disable") await api(`/api/admin/users/${user.id}`, { method: "PATCH", body: { disabled: true } });
      if (kind === "signout") await api(`/api/admin/users/${user.id}/sign-out`, { body: {} });
      toast.success(kind === "delete" ? "User deleted" : kind === "disable" ? "User disabled" : "Signed out everywhere");
      setPending(null);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  return (
    <>
      <div className="mb-3 flex justify-end">
        <Button onClick={() => setCreateOpen(true)}>
          <PlusIcon /> Add user
        </Button>
      </div>
      <div className="rounded-2xl bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">User</TableHead>
              <TableHead className="hidden sm:table-cell">Role</TableHead>
              <TableHead className="hidden text-right md:table-cell">Questions</TableHead>
              <TableHead className="hidden lg:table-cell">Last sign-in</TableHead>
              <TableHead className="pr-4 text-right">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.id} className={u.disabled ? "opacity-60" : undefined}>
                <TableCell className="pl-4">
                  <div className="flex items-center gap-3">
                    <Avatar name={u.name} />
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 font-medium">
                        <span className="truncate">{u.name}</span>
                        {u.id === me.id && <Badge variant="outline">You</Badge>}
                        {u.disabled && <Badge variant="destructive">Disabled</Badge>}
                        {!u.canSignIn && <Badge variant="outline">No password</Badge>}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="hidden sm:table-cell">
                  <Badge variant={u.role === "SUPERADMIN" ? "default" : "secondary"}>
                    {u.role === "SUPERADMIN" ? "Superadmin" : "User"}
                  </Badge>
                </TableCell>
                <TableCell className="hidden text-right tabular-nums md:table-cell">
                  {u.questions}
                  <span className="block text-xs text-muted-foreground">{u.subjects} subjects</span>
                </TableCell>
                <TableCell className="hidden text-muted-foreground lg:table-cell">
                  {u.lastLoginAt ? formatDateTime(u.lastLoginAt, me.timeZone) : "Never"}
                </TableCell>
                <TableCell className="pr-4 text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${u.email}`}>
                        <MoreHorizontalIcon />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {u.role === "USER" ? (
                        <DropdownMenuItem onClick={() => patch(u, { role: "SUPERADMIN" }, `${u.name} is now a superadmin`)}>
                          Make superadmin
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem onClick={() => patch(u, { role: "USER" }, `${u.name} is now a user`)}>
                          Remove superadmin
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem onClick={() => setResetting(u)}>Set password</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setPending({ kind: "signout", user: u })}>Sign out everywhere</DropdownMenuItem>
                      {u.id !== me.id &&
                        (u.disabled ? (
                          <DropdownMenuItem onClick={() => patch(u, { disabled: false }, `${u.name} can sign in again`)}>
                            Enable account
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem onClick={() => setPending({ kind: "disable", user: u })}>Disable account</DropdownMenuItem>
                        ))}
                      {u.id !== me.id && (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem variant="destructive" onClick={() => setPending({ kind: "delete", user: u })}>
                            Delete user
                          </DropdownMenuItem>
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <CreateUserDialog open={createOpen} onOpenChange={setCreateOpen} onCreated={() => router.refresh()} />
      <SetPasswordDialog user={resetting} onClose={() => setResetting(null)} />
      <ConfirmDialog
        open={!!pending}
        onOpenChange={(o) => !o && setPending(null)}
        title={
          pending?.kind === "delete"
            ? `Delete ${pending.user.email}?`
            : pending?.kind === "disable"
              ? `Disable ${pending.user.email}?`
              : `Sign out ${pending?.user.email} everywhere?`
        }
        description={
          pending?.kind === "delete"
            ? `This permanently deletes the account and all its data: ${pending.user.subjects} subjects and ${pending.user.questions} questions.`
            : pending?.kind === "disable"
              ? "They are signed out straight away and cannot sign in or use the MCP server until you enable the account again. Their data is kept."
              : "Ends every session and revokes every access token, including MCP connections."
        }
        confirmLabel={pending?.kind === "delete" ? "Delete user" : pending?.kind === "disable" ? "Disable" : "Sign out"}
        onConfirm={confirmPending}
      />
    </>
  );
}

function CreateUserDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onCreated: () => void;
}) {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "USER", starterSubjects: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      await api("/api/admin/users", { body: form });
      toast.success(`Added ${form.email}. Share the password with them; they can change it in Settings.`);
      setForm({ name: "", email: "", password: "", role: "USER", starterSubjects: false });
      onOpenChange(false);
      onCreated();
    } catch (err) {
      if (err instanceof ClientApiError && err.fields) setErrors(err.fields);
      toast.error(err instanceof Error ? err.message : "Could not add the user");
    } finally {
      setBusy(false);
    }
  }

  const field = (key: "name" | "email" | "password", label: string, type = "text") => (
    <div className="grid gap-2">
      <Label htmlFor={`new-${key}`}>{label}</Label>
      <Input
        id={`new-${key}`}
        type={type}
        autoComplete="off"
        value={form[key]}
        aria-invalid={!!errors[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
      />
      {errors[key] && <p className="text-sm text-destructive">{errors[key]}</p>}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={submit} className="grid gap-4" noValidate>
          <DialogHeader>
            <DialogTitle>Add user</DialogTitle>
            <DialogDescription>Give them a temporary password. They can change it in Settings.</DialogDescription>
          </DialogHeader>
          {field("name", "Name")}
          {field("email", "Email", "email")}
          {field("password", "Temporary password (8+ characters)", "text")}
          <div className="grid gap-2">
            <Label>Role</Label>
            <Select value={form.role} onValueChange={(role) => setForm({ ...form, role })}>
              <SelectTrigger className="w-full" aria-label="Role">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USER">User</SelectItem>
                <SelectItem value="SUPERADMIN">Superadmin</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="size-4 accent-(--primary)"
              checked={form.starterSubjects}
              onChange={(e) => setForm({ ...form, starterSubjects: e.target.checked })}
            />
            Give them the starting subjects (Physics with topics and papers, Computer Science, Biology) instead of letting them pick on first sign-in
          </label>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              Add user
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function SetPasswordDialog({ user, onClose }: { user: AdminUserRow | null; onClose: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    try {
      await api(`/api/admin/users/${user.id}`, { method: "PATCH", body: { password } });
      toast.success(`Password set for ${user.email}. They were signed out everywhere.`);
      setPassword("");
      onClose();
    } catch (err) {
      setError(err instanceof ClientApiError && err.fields?.password ? err.fields.password : err instanceof Error ? err.message : "Failed");
    }
  }

  return (
    <Dialog open={!!user} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <form onSubmit={submit} className="grid gap-4" noValidate>
          <DialogHeader>
            <DialogTitle>Set password for {user?.name}</DialogTitle>
            <DialogDescription>This signs them out everywhere and revokes their tokens.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <Label htmlFor="reset-password">New password (8+ characters)</Label>
            <Input id="reset-password" value={password} autoComplete="off" onChange={(e) => setPassword(e.target.value)} aria-invalid={!!error} />
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Set password</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
