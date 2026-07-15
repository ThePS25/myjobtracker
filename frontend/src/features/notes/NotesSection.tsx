import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { addNote, deleteNote } from "@/lib/applications-api";
import { queryKeys } from "@/lib/query-keys";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { Note } from "@/types";
import { formatDate } from "@/lib/format";

interface Props {
  applicationId: string;
  notes: Note[];
}

export function NotesSection({ applicationId, notes }: Props) {
  const [content, setContent] = useState("");
  const queryClient = useQueryClient();

  const invalidate = () =>
    queryClient.invalidateQueries({
      queryKey: queryKeys.application(applicationId),
    });

  const addMutation = useMutation({
    mutationFn: () => addNote(applicationId, content),
    onSuccess: () => {
      setContent("");
      invalidate();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (noteId: string) => deleteNote(applicationId, noteId),
    onSuccess: invalidate,
  });

  const sorted = [...notes].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write a note (markdown supported)…"
          rows={4}
          className="font-mono text-sm"
        />
        <Button
          size="sm"
          disabled={!content.trim() || addMutation.isPending}
          onClick={() => addMutation.mutate()}
        >
          <Plus className="h-3.5 w-3.5" />
          Add Note
        </Button>
      </div>

      {sorted.length === 0 && (
        <p className="text-sm text-muted-foreground">No notes yet.</p>
      )}

      <div className="space-y-3">
        {sorted.map((note) => (
          <div
            key={note._id}
            className="rounded-md border border-border p-3 group"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground">
                {formatDate(note.createdAt)}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 opacity-0 group-hover:opacity-100"
                onClick={() => deleteMutation.mutate(note._id)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
            <pre className="text-sm whitespace-pre-wrap font-sans">
              {note.content}
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
}
