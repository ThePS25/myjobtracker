import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Download, Trash2, Upload } from "lucide-react";
import {
  deleteDocument,
  documentDownloadUrl,
  uploadDocument,
} from "@/lib/applications-api";
import { queryKeys } from "@/lib/query-keys";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DOCUMENT_TYPE, type DocumentFile } from "@/types";
import { formatBytes, formatDate } from "@/lib/format";

interface Props {
  applicationId: string;
  documents: DocumentFile[];
}

export function DocumentsSection({ applicationId, documents }: Props) {
  const [type, setType] = useState("Resume");
  const inputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();

  const invalidate = () =>
    queryClient.invalidateQueries({
      queryKey: queryKeys.application(applicationId),
    });

  const uploadMutation = useMutation({
    mutationFn: (file: File) => uploadDocument(applicationId, file, type),
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: (docId: string) => deleteDocument(applicationId, docId),
    onSuccess: invalidate,
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-2">
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Type</p>
          <Select value={type} onValueChange={setType}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DOCUMENT_TYPE.map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) uploadMutation.mutate(file);
            e.target.value = "";
          }}
        />
        <Button
          size="sm"
          variant="outline"
          disabled={uploadMutation.isPending}
          onClick={() => inputRef.current?.click()}
        >
          <Upload className="h-3.5 w-3.5" />
          {uploadMutation.isPending ? "Uploading…" : "Upload"}
        </Button>
      </div>

      {documents.length === 0 && (
        <p className="text-sm text-muted-foreground">No documents attached.</p>
      )}

      <div className="space-y-2">
        {documents.map((doc) => (
          <div
            key={doc._id}
            className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium truncate">{doc.originalName}</p>
                <Badge variant="secondary">{doc.type}</Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                {formatBytes(doc.size)} · {formatDate(doc.createdAt)}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                <a
                  href={documentDownloadUrl(applicationId, doc._id)}
                  download
                >
                  <Download className="h-3.5 w-3.5" />
                </a>
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => deleteMutation.mutate(doc._id)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
