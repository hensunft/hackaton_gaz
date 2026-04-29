export type MetricValue = {
  value: number;
  unit: string;
  name: string;
  direction: string;
};

export type Initiative = {
  id: number;
  name: string;
  source_type: string;
  department: string | null;
  business_process: string | null;
  business_area: string | null;
  task_type: string | null;
  short_description: string | null;
  full_description: string | null;
  status: string;
  model_type: string | null;
  input_data_types: string | null;
  output_data_types: string | null;
  infrastructure_requirements: string | null;
  estimated_latency_ms: number | null;
  estimated_cost_per_1000_requests: number | null;
  estimated_monthly_cost: number | null;
  performance_score: number | null;
  risk_level: string | null;
  risk_description: string | null;
  implementation_complexity: string | null;
  expected_business_effect: string | null;
  limitations: string | null;
  owner: string | null;
  metrics: Record<string, MetricValue>;
  risks: Array<{ category: string; level: string; description: string; mitigation_measures: string }>;
};

export type Department = {
  id: number;
  name: string;
  description: string | null;
};

export type BusinessProcess = {
  id: number;
  name: string;
  area: string;
  description: string | null;
};

export type Analysis = {
  id: number;
  user_query: string;
  detected_business_area: string | null;
  detected_business_process_id: number | null;
  status: string;
  created_at: string;
  completed_at: string | null;
  selected_initiatives_json: Initiative[] | null;
  selected_datasets_json: Array<{ dataset: string; summary: unknown }> | null;
  final_report: string | null;
  error_message: string | null;
};
