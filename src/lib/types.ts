export interface Annotation {
  id: string;
  chartId: string;
  dataPoint: string;
  note: string;
  tag: "Event" | "Explanation" | "Milestone" | "Red Flag";
  color?: string;
  createdAt: Date;
  created_at: string;
  table_name?: string;
  period?: string;
  metric_name?: string;
}
