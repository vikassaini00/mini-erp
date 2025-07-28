export interface LessonPlanWithClass {
  id: string;
  title: string;
  week_start_date: string;
  week_end_date: string;
  class_id: string;
  class_name: string;
}
export interface LessonPlanWithItems {
  id: string;
  day_of_week: string;
  activity_title: string;
  description: string | null;
  learning_outcome: string | null;
  resource_url: string | null;
  created_at: string;
}