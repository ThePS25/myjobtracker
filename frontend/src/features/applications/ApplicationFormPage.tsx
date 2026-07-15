import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import {
  createApplication,
  fetchApplication,
  updateApplication,
} from "@/lib/applications-api";
import { queryKeys } from "@/lib/query-keys";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  APPLICATION_SOURCE,
  APPLICATION_STATUS,
  EMPLOYMENT_TYPE,
  PRIORITY,
  WORK_MODE,
} from "@/types";
import { formatDateInput } from "@/lib/format";

interface FormValues {
  companyName: string;
  companyLogo: string;
  website: string;
  role: string;
  jobId: string;
  location: string;
  workMode: string;
  employmentType: string;
  experienceRequired: string;
  salaryRange: string;
  expectedSalary: string;
  applicationDate: string;
  applicationSource: string;
  priority: string;
  status: string;
  jobDescription: string;
  links: {
    jobLink: string;
    careersPage: string;
    recruiterLinkedIn: string;
    referralLinkedIn: string;
    glassdoor: string;
  };
  resume: {
    resumeVersion: string;
    coverLetterVersion: string;
    portfolioLink: string;
    github: string;
    linkedIn: string;
  };
  recruiter: {
    name: string;
    linkedIn: string;
    email: string;
    notes: string;
  };
  referral: {
    name: string;
    linkedIn: string;
    referralRequested: boolean;
    referralCompleted: boolean;
    notes: string;
  };
}

const emptyDefaults: FormValues = {
  companyName: "",
  companyLogo: "",
  website: "",
  role: "",
  jobId: "",
  location: "",
  workMode: "",
  employmentType: "",
  experienceRequired: "",
  salaryRange: "",
  expectedSalary: "",
  applicationDate: "",
  applicationSource: "",
  priority: "Medium",
  status: "Wishlist",
  jobDescription: "",
  links: {
    jobLink: "",
    careersPage: "",
    recruiterLinkedIn: "",
    referralLinkedIn: "",
    glassdoor: "",
  },
  resume: {
    resumeVersion: "",
    coverLetterVersion: "",
    portfolioLink: "",
    github: "",
    linkedIn: "",
  },
  recruiter: { name: "", linkedIn: "", email: "", notes: "" },
  referral: {
    name: "",
    linkedIn: "",
    referralRequested: false,
    referralCompleted: false,
    notes: "",
  },
};

function cleanPayload(values: FormValues) {
  return {
    ...values,
    workMode: values.workMode || undefined,
    employmentType: values.employmentType || undefined,
    applicationSource: values.applicationSource || undefined,
    applicationDate: values.applicationDate || undefined,
  };
}

export function ApplicationFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: existing } = useQuery({
    queryKey: queryKeys.application(id || ""),
    queryFn: () => fetchApplication(id!),
    enabled: isEdit,
  });

  const { register, handleSubmit, control, reset, formState } =
    useForm<FormValues>({
      defaultValues: emptyDefaults,
    });

  useEffect(() => {
    if (existing) {
      reset({
        companyName: existing.companyName || "",
        companyLogo: existing.companyLogo || "",
        website: existing.website || "",
        role: existing.role || "",
        jobId: existing.jobId || "",
        location: existing.location || "",
        workMode: existing.workMode || "",
        employmentType: existing.employmentType || "",
        experienceRequired: existing.experienceRequired || "",
        salaryRange: existing.salaryRange || "",
        expectedSalary: existing.expectedSalary || "",
        applicationDate: formatDateInput(existing.applicationDate),
        applicationSource: existing.applicationSource || "",
        priority: existing.priority || "Medium",
        status: existing.status || "Wishlist",
        jobDescription: existing.jobDescription || "",
        links: {
          jobLink: existing.links?.jobLink || "",
          careersPage: existing.links?.careersPage || "",
          recruiterLinkedIn: existing.links?.recruiterLinkedIn || "",
          referralLinkedIn: existing.links?.referralLinkedIn || "",
          glassdoor: existing.links?.glassdoor || "",
        },
        resume: {
          resumeVersion: existing.resume?.resumeVersion || "",
          coverLetterVersion: existing.resume?.coverLetterVersion || "",
          portfolioLink: existing.resume?.portfolioLink || "",
          github: existing.resume?.github || "",
          linkedIn: existing.resume?.linkedIn || "",
        },
        recruiter: {
          name: existing.recruiter?.name || "",
          linkedIn: existing.recruiter?.linkedIn || "",
          email: existing.recruiter?.email || "",
          notes: existing.recruiter?.notes || "",
        },
        referral: {
          name: existing.referral?.name || "",
          linkedIn: existing.referral?.linkedIn || "",
          referralRequested: existing.referral?.referralRequested || false,
          referralCompleted: existing.referral?.referralCompleted || false,
          notes: existing.referral?.notes || "",
        },
      });
    }
  }, [existing, reset]);

  const mutation = useMutation({
    mutationFn: (values: FormValues) => {
      const payload = cleanPayload(values);
      return isEdit
        ? updateApplication(id!, payload as never)
        : createApplication(payload as never);
    },
    onSuccess: (app) => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
      if (isEdit) {
        queryClient.invalidateQueries({ queryKey: queryKeys.application(id!) });
      }
      navigate(`/applications/${app._id}`);
    },
  });

  const onSubmit = (values: FormValues) => mutation.mutate(values);

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link to={isEdit ? `/applications/${id}` : "/applications"}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {isEdit ? "Edit Application" : "New Application"}
          </h1>
          <p className="text-sm text-muted-foreground">
            All fields are editable later
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Company</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Company Name *</Label>
              <Input {...register("companyName", { required: true })} />
            </div>
            <div className="space-y-1.5">
              <Label>Website</Label>
              <Input {...register("website")} placeholder="https://" />
            </div>
            <div className="space-y-1.5">
              <Label>Logo URL</Label>
              <Input {...register("companyLogo")} placeholder="https://" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Job</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Role *</Label>
              <Input {...register("role", { required: true })} />
            </div>
            <div className="space-y-1.5">
              <Label>Job ID</Label>
              <Input {...register("jobId")} />
            </div>
            <div className="space-y-1.5">
              <Label>Location</Label>
              <Input {...register("location")} />
            </div>
            <div className="space-y-1.5">
              <Label>Work Mode</Label>
              <Controller
                control={control}
                name="workMode"
                render={({ field }) => (
                  <Select
                    value={field.value || "none"}
                    onValueChange={(v) => field.onChange(v === "none" ? "" : v)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">—</SelectItem>
                      {WORK_MODE.map((m) => (
                        <SelectItem key={m} value={m}>
                          {m}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Employment Type</Label>
              <Controller
                control={control}
                name="employmentType"
                render={({ field }) => (
                  <Select
                    value={field.value || "none"}
                    onValueChange={(v) => field.onChange(v === "none" ? "" : v)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">—</SelectItem>
                      {EMPLOYMENT_TYPE.map((m) => (
                        <SelectItem key={m} value={m}>
                          {m}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Experience Required</Label>
              <Input {...register("experienceRequired")} />
            </div>
            <div className="space-y-1.5">
              <Label>Salary Range</Label>
              <Input {...register("salaryRange")} />
            </div>
            <div className="space-y-1.5">
              <Label>Expected Salary</Label>
              <Input {...register("expectedSalary")} />
            </div>
            <div className="space-y-1.5">
              <Label>Application Date</Label>
              <Input type="date" {...register("applicationDate")} />
            </div>
            <div className="space-y-1.5">
              <Label>Source</Label>
              <Controller
                control={control}
                name="applicationSource"
                render={({ field }) => (
                  <Select
                    value={field.value || "none"}
                    onValueChange={(v) => field.onChange(v === "none" ? "" : v)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">—</SelectItem>
                      {APPLICATION_SOURCE.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Controller
                control={control}
                name="priority"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PRIORITY.map((p) => (
                        <SelectItem key={p} value={p}>
                          {p}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Controller
                control={control}
                name="status"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {APPLICATION_STATUS.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Job Description (Markdown)</Label>
              <Textarea
                rows={10}
                className="font-mono text-xs"
                {...register("jobDescription")}
                placeholder="Paste JD here…"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Important Links</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Job Link</Label>
              <Input {...register("links.jobLink")} />
            </div>
            <div className="space-y-1.5">
              <Label>Careers Page</Label>
              <Input {...register("links.careersPage")} />
            </div>
            <div className="space-y-1.5">
              <Label>Recruiter LinkedIn</Label>
              <Input {...register("links.recruiterLinkedIn")} />
            </div>
            <div className="space-y-1.5">
              <Label>Referral LinkedIn</Label>
              <Input {...register("links.referralLinkedIn")} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Glassdoor</Label>
              <Input {...register("links.glassdoor")} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Resume Tracking</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Resume Version</Label>
              <Input {...register("resume.resumeVersion")} />
            </div>
            <div className="space-y-1.5">
              <Label>Cover Letter Version</Label>
              <Input {...register("resume.coverLetterVersion")} />
            </div>
            <div className="space-y-1.5">
              <Label>Portfolio</Label>
              <Input {...register("resume.portfolioLink")} />
            </div>
            <div className="space-y-1.5">
              <Label>GitHub</Label>
              <Input {...register("resume.github")} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>LinkedIn</Label>
              <Input {...register("resume.linkedIn")} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Recruiter</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Name</Label>
              <Input {...register("recruiter.name")} />
            </div>
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input {...register("recruiter.email")} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>LinkedIn</Label>
              <Input {...register("recruiter.linkedIn")} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Notes</Label>
              <Textarea {...register("recruiter.notes")} rows={3} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Referral</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Name</Label>
              <Input {...register("referral.name")} />
            </div>
            <div className="space-y-1.5">
              <Label>LinkedIn</Label>
              <Input {...register("referral.linkedIn")} />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" {...register("referral.referralRequested")} />
              Referral Requested
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" {...register("referral.referralCompleted")} />
              Referral Completed
            </label>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Notes</Label>
              <Textarea {...register("referral.notes")} rows={3} />
            </div>
          </CardContent>
        </Card>

        {mutation.error && (
          <p className="text-sm text-destructive">
            {(mutation.error as Error).message}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" asChild>
            <Link to={isEdit ? `/applications/${id}` : "/applications"}>
              Cancel
            </Link>
          </Button>
          <Button type="submit" disabled={mutation.isPending || formState.isSubmitting}>
            <Save className="h-4 w-4" />
            {mutation.isPending ? "Saving…" : "Save"}
          </Button>
        </div>
      </form>
    </div>
  );
}
