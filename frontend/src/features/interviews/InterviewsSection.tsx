import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2 } from "lucide-react";
import {
  createInterview,
  updateInterview,
  deleteInterview,
} from "@/lib/applications-api";
import { queryKeys } from "@/lib/query-keys";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { INTERVIEW_RESULT, type Interview, type InterviewResult } from "@/types";
import { formatDate } from "@/lib/format";

interface Props {
  applicationId: string;
  interviews: Interview[];
}

const emptyForm = {
  roundName: "",
  date: "",
  time: "",
  interviewer: "",
  feedback: "",
  questionsAsked: "",
  result: "Pending" as InterviewResult,
};

export function InterviewsSection({ applicationId, interviews }: Props) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Interview | null>(null);
  const [form, setForm] = useState(emptyForm);

  const invalidate = () => {
    queryClient.invalidateQueries({
      queryKey: queryKeys.application(applicationId),
    });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
  };

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = {
        ...form,
        date: form.date || undefined,
      };
      return editing
        ? updateInterview(applicationId, editing._id, payload)
        : createInterview(applicationId, payload);
    },
    onSuccess: () => {
      invalidate();
      setOpen(false);
      setEditing(null);
      setForm(emptyForm);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (interviewId: string) =>
      deleteInterview(applicationId, interviewId),
    onSuccess: invalidate,
  });

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  };

  const openEdit = (iv: Interview) => {
    setEditing(iv);
    setForm({
      roundName: iv.roundName,
      date: iv.date ? iv.date.slice(0, 10) : "",
      time: iv.time || "",
      interviewer: iv.interviewer || "",
      feedback: iv.feedback || "",
      questionsAsked: iv.questionsAsked || "",
      result: iv.result || "Pending",
    });
    setOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">Interview history</p>
        <Button size="sm" onClick={openCreate}>
          <Plus className="h-3.5 w-3.5" />
          Add Interview
        </Button>
      </div>

      {interviews.length === 0 && (
        <p className="text-sm text-muted-foreground">No interviews yet.</p>
      )}

      <div className="relative space-y-0 pl-6">
        <div className="absolute left-2 top-2 bottom-2 w-px bg-border" />
        {interviews.map((iv) => (
          <div key={iv._id} className="relative pb-6 last:pb-0">
            <div className="absolute -left-[1.15rem] top-1.5 h-2.5 w-2.5 rounded-full bg-accent ring-4 ring-background" />
            <div className="rounded-md border border-border p-3 bg-card/40">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-medium text-sm">{iv.roundName}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {formatDate(iv.date)}
                    {iv.time ? ` · ${iv.time}` : ""}
                    {iv.interviewer ? ` · ${iv.interviewer}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <Badge variant="secondary">{iv.result}</Badge>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => openEdit(iv)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => deleteMutation.mutate(iv._id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
              {iv.feedback && (
                <p className="text-sm mt-2 text-muted-foreground whitespace-pre-wrap">
                  {iv.feedback}
                </p>
              )}
              {iv.questionsAsked && (
                <div className="mt-2 rounded bg-muted/50 p-2 text-xs font-mono whitespace-pre-wrap">
                  {iv.questionsAsked}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Interview" : "Add Interview"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-3">
            <div className="space-y-1.5">
              <Label>Round Name</Label>
              <Input
                value={form.roundName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, roundName: e.target.value }))
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Date</Label>
                <Input
                  type="date"
                  value={form.date}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, date: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Time</Label>
                <Input
                  value={form.time}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, time: e.target.value }))
                  }
                  placeholder="10:00 AM"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Interviewer</Label>
              <Input
                value={form.interviewer}
                onChange={(e) =>
                  setForm((f) => ({ ...f, interviewer: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label>Result</Label>
              <Select
                value={form.result}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, result: v as InterviewResult }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {INTERVIEW_RESULT.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Feedback</Label>
              <Textarea
                value={form.feedback}
                onChange={(e) =>
                  setForm((f) => ({ ...f, feedback: e.target.value }))
                }
                rows={3}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Questions Asked</Label>
              <Textarea
                value={form.questionsAsked}
                onChange={(e) =>
                  setForm((f) => ({ ...f, questionsAsked: e.target.value }))
                }
                rows={4}
              />
            </div>
            <Button
              onClick={() => saveMutation.mutate()}
              disabled={!form.roundName || saveMutation.isPending}
            >
              {saveMutation.isPending ? "Saving…" : "Save"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
