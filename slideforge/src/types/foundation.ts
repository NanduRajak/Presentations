export type MilestoneStatus = "done" | "active" | "planned";

export type FoundationMilestone = {
  id: string;
  title: string;
  status: MilestoneStatus;
  summary: string;
  tasksCompleted: number;
  tasksTotal: number;
};

export type RecentPresentation = {
  id: string;
  title: string;
  status: "draft" | "ready" | "planned";
  updatedAt: string;
  slideCount: number;
};
