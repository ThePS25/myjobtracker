import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Save } from "lucide-react";
import { upsertReminder } from "@/lib/applications-api";
import { queryKeys } from "@/lib/query-keys";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Reminder } from "@/types";
import { formatDateInput } from "@/lib/format";

interface Props {
  applicationId: string;
  reminder?: Reminder | null;
}

export function FollowUpSection({ applicationId, reminder }: Props) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    nextFollowUpDate: "",
    lastContactedDate: "",
    notes: "",
  });

  useEffect(() => {
    setForm({
      nextFollowUpDate: formatDateInput(reminder?.nextFollowUpDate),
      lastContactedDate: formatDateInput(reminder?.lastContactedDate),
      notes: reminder?.notes || "",
    });
  }, [reminder]);

  const mutation = useMutation({
    mutationFn: () =>
      upsertReminder(applicationId, {
        nextFollowUpDate: form.nextFollowUpDate || null,
        lastContactedDate: form.lastContactedDate || null,
        notes: form.notes,
      } as never),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.application(applicationId),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
    },
  });

  const isOverdue =
    form.nextFollowUpDate &&
    new Date(form.nextFollowUpDate) <
      new Date(new Date().toDateString());

  return (
    <div className="space-y-3">
      {isOverdue && (
        <p className="text-sm text-destructive font-medium">
          This follow-up is overdue
        </p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Next Follow-up Date</Label>
          <Input
            type="date"
            value={form.nextFollowUpDate}
            onChange={(e) =>
              setForm((f) => ({ ...f, nextFollowUpDate: e.target.value }))
            }
          />
        </div>
        <div className="space-y-1.5">
          <Label>Last Contacted Date</Label>
          <Input
            type="date"
            value={form.lastContactedDate}
            onChange={(e) =>
              setForm((f) => ({ ...f, lastContactedDate: e.target.value }))
            }
          />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label>Reminder Notes</Label>
        <Textarea
          value={form.notes}
          onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
          rows={3}
        />
      </div>
      <Button size="sm" onClick={() => mutation.mutate()} disabled={mutation.isPending}>
        <Save className="h-3.5 w-3.5" />
        {mutation.isPending ? "Saving…" : "Save Follow-up"}
      </Button>
    </div>
  );
}
