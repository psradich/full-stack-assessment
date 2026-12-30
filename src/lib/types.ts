// Shapes returned by GET /api/destinations.
export type Destination = {
  id: number;
  name: string;
  country: string;
  region: string;
  costLevel: string;
  activities: string[];
  averageDailyBudget: number;
  annualVisitors: number;
};

export type Pagination = {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};
