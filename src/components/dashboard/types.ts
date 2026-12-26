export type DashboardRole = "admin" | "vendor" | "customer";

export type DashboardUser = {
  id: string;
  name: string;
  email?: string;
  role: DashboardRole;
  avatar?: string;
  meta?: string;
};

export type KpiMetric = {
  id: string;
  label: string;
  value: string | number;
  delta?: string;
  tone?: "positive" | "neutral" | "warning" | "danger";
  icon?: string;
  hint?: string;
  series?: number[];
};

import type { ReactNode } from "react";

export type TableColumn<T = Record<string, unknown>> = {
  key: string;
  label: string;
  width?: string;
  align?: "left" | "center" | "right";
  render?: (row: T) => ReactNode;
};

export type TableRow = Record<string, unknown>;

export type ActivityItem = {
  id: string;
  title: string;
  description?: string;
  time: string;
  tone?: "positive" | "neutral" | "warning" | "danger";
  icon?: string;
  actor?: string;
};

export type QuickAction = {
  id: string;
  label: string;
  description?: string;
  href?: string;
  icon?: string;
  tone?: "primary" | "secondary" | "danger";
};

export type DashboardNavItem = {
  id: string;
  label: string;
  href: string;
  icon?: string;
  badge?: string | number;
  active?: boolean;
  children?: DashboardNavItem[];
};
