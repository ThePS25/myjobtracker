import type { Activity } from "@/types";
import { formatDate } from "@/lib/format";

interface Props {
  activities: Activity[];
}

export function TimelineSection({ activities }: Props) {
  if (activities.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No activity yet.</p>
    );
  }

  return (
    <div className="relative space-y-0 pl-6">
      <div className="absolute left-2 top-2 bottom-2 w-px bg-border" />
      {activities.map((activity) => (
        <div key={activity._id} className="relative pb-5 last:pb-0">
          <div className="absolute -left-[1.15rem] top-1.5 h-2.5 w-2.5 rounded-full bg-primary/70 ring-4 ring-background" />
          <div>
            <p className="text-sm font-medium">{activity.message}</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {formatDate(activity.createdAt)} · {activity.type.replace(/_/g, " ")}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
