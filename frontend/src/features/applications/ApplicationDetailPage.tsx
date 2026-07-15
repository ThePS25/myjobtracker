import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ExternalLink,
  Pencil,
  Trash2,
  Save,
} from "lucide-react";
import MDEditor from "@uiw/react-md-editor";
import "@uiw/react-md-editor/markdown-editor.css";
import "@uiw/react-markdown-preview/markdown.css";
import {
  deleteApplication,
  fetchApplication,
  updateApplication,
} from "@/lib/applications-api";
import { queryKeys } from "@/lib/query-keys";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { InterviewsSection } from "@/features/interviews/InterviewsSection";
import { NotesSection } from "@/features/notes/NotesSection";
import { DocumentsSection } from "@/features/documents/DocumentsSection";
import { TimelineSection } from "@/features/timeline/TimelineSection";
import { FollowUpSection } from "@/features/applications/FollowUpSection";
import {
  formatDate,
  priorityBadgeVariant,
  statusBadgeVariant,
} from "@/lib/format";
import { useTheme } from "next-themes";

function Field({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm mt-0.5 break-all">{value || "—"}</p>
    </div>
  );
}

function LinkField({ label, href }: { label: string; href?: string }) {
  if (!href) return <Field label={label} value="—" />;
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className="text-sm mt-0.5 text-accent hover:underline inline-flex items-center gap-1"
      >
        Open <ExternalLink className="h-3 w-3" />
      </a>
    </div>
  );
}

export function ApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { theme } = useTheme();
  const [jdDraft, setJdDraft] = useState<string | undefined>(undefined);
  const [jdEditing, setJdEditing] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: queryKeys.application(id || ""),
    queryFn: () => fetchApplication(id!),
    enabled: Boolean(id),
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteApplication(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
      navigate("/applications");
    },
  });

  const jdMutation = useMutation({
    mutationFn: (jobDescription: string) =>
      updateApplication(id!, { jobDescription }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.application(id!) });
      setJdEditing(false);
    },
  });

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }

  if (error || !data) {
    return (
      <p className="text-sm text-destructive">
        {(error as Error)?.message || "Application not found"}
      </p>
    );
  }

  const jdValue =
    jdDraft !== undefined ? jdDraft : data.jobDescription || "";

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <Button variant="ghost" size="icon" asChild>
            <Link to="/applications">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-semibold tracking-tight">
                {data.companyName}
              </h1>
              <Badge variant={statusBadgeVariant(data.status)}>
                {data.status}
              </Badge>
              <Badge variant={priorityBadgeVariant(data.priority)}>
                {data.priority}
              </Badge>
            </div>
            <p className="text-muted-foreground mt-1">{data.role}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link to={`/applications/${id}/edit`}>
              <Pencil className="h-4 w-4" />
              Edit
            </Link>
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              if (confirm("Delete this application and all related data?")) {
                deleteMutation.mutate();
              }
            }}
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="jd">Job Description</TabsTrigger>
          <TabsTrigger value="interviews">Interviews</TabsTrigger>
          <TabsTrigger value="notes">Notes</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="followup">Follow-up</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Company</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                <Field label="Name" value={data.companyName} />
                <LinkField label="Website" href={data.website} />
                <LinkField label="Logo" href={data.companyLogo} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Job</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                <Field label="Role" value={data.role} />
                <Field label="Job ID" value={data.jobId} />
                <Field label="Location" value={data.location} />
                <Field label="Work Mode" value={data.workMode} />
                <Field label="Employment Type" value={data.employmentType} />
                <Field label="Experience" value={data.experienceRequired} />
                <Field label="Salary Range" value={data.salaryRange} />
                <Field label="Expected Salary" value={data.expectedSalary} />
                <Field
                  label="Applied"
                  value={formatDate(data.applicationDate)}
                />
                <Field label="Source" value={data.applicationSource} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Important Links</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                <LinkField label="Job Link" href={data.links?.jobLink} />
                <LinkField label="Careers Page" href={data.links?.careersPage} />
                <LinkField
                  label="Recruiter LinkedIn"
                  href={data.links?.recruiterLinkedIn}
                />
                <LinkField
                  label="Referral LinkedIn"
                  href={data.links?.referralLinkedIn}
                />
                <LinkField label="Glassdoor" href={data.links?.glassdoor} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Resume Tracking</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                <Field
                  label="Resume Version"
                  value={data.resume?.resumeVersion}
                />
                <Field
                  label="Cover Letter Version"
                  value={data.resume?.coverLetterVersion}
                />
                <LinkField
                  label="Portfolio"
                  href={data.resume?.portfolioLink}
                />
                <LinkField label="GitHub" href={data.resume?.github} />
                <LinkField label="LinkedIn" href={data.resume?.linkedIn} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Recruiter</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                <Field label="Name" value={data.recruiter?.name} />
                <Field label="Email" value={data.recruiter?.email} />
                <LinkField label="LinkedIn" href={data.recruiter?.linkedIn} />
                <Field label="Notes" value={data.recruiter?.notes} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Referral</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                <Field label="Name" value={data.referral?.name} />
                <LinkField label="LinkedIn" href={data.referral?.linkedIn} />
                <Field
                  label="Requested"
                  value={data.referral?.referralRequested ? "Yes" : "No"}
                />
                <Field
                  label="Completed"
                  value={data.referral?.referralCompleted ? "Yes" : "No"}
                />
                <Field label="Notes" value={data.referral?.notes} />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="jd">
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm">Job Description</CardTitle>
              <div className="flex gap-2">
                {!jdEditing ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setJdDraft(data.jobDescription || "");
                      setJdEditing(true);
                    }}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                ) : (
                  <>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setJdEditing(false);
                        setJdDraft(undefined);
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => jdMutation.mutate(jdValue)}
                      disabled={jdMutation.isPending}
                    >
                      <Save className="h-3.5 w-3.5" />
                      Save
                    </Button>
                  </>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div data-color-mode={theme === "dark" ? "dark" : "light"}>
                {jdEditing ? (
                  <MDEditor
                    value={jdValue}
                    onChange={(v) => setJdDraft(v || "")}
                    height={420}
                  />
                ) : (
                  <MDEditor.Markdown
                    source={data.jobDescription || "_No job description yet._"}
                    className="!bg-transparent p-2"
                  />
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="interviews">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Interviews</CardTitle>
            </CardHeader>
            <CardContent>
              <InterviewsSection
                applicationId={data._id}
                interviews={data.interviews || []}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notes">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <NotesSection applicationId={data._id} notes={data.notes || []} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Documents</CardTitle>
            </CardHeader>
            <CardContent>
              <DocumentsSection
                applicationId={data._id}
                documents={data.documents || []}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="followup">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Follow-up</CardTitle>
            </CardHeader>
            <CardContent>
              <FollowUpSection
                applicationId={data._id}
                reminder={data.reminder}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="timeline">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Activity Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <TimelineSection activities={data.activities || []} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Separator />
      <p className="text-xs text-muted-foreground">
        Created {formatDate(data.createdAt)} · Updated{" "}
        {formatDate(data.updatedAt)}
      </p>
    </motion.div>
  );
}
