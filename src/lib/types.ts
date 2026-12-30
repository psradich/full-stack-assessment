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

// Shape returned by GET /api/destinations/filters.
export type FilterOptions = {
  regions: string[];
  activities: string[];
  costLevels: string[];
};
