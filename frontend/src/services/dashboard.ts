export type PaymentStatus = 'PENDING' | 'PAID' | 'OVERDUE';
export type AccountStatus = 'ACTIVE' | 'PAUSED' | 'CLOSED';
export type AccountType = 'FIXED' | 'VARIABLE' | 'INSTALLMENT';

export interface DashboardTotals {
  monthlyExpenses: number;
  availableBalance: number;
  pendingPayments: number;
  overduePayments: number;
}

export interface CategoryExpense {
  categoryId: string | null;
  categoryName: string;
  color: string | null;
  total: number;
}

export interface AccountStatusCount {
  status: AccountStatus;
  count: number;
}

export interface AccountTypeCount {
  type: AccountType;
  count: number;
}

export interface MonthlyTrendItem {
  month: string;
  total: number;
}

export interface UpcomingAccount {
  paymentId: string;
  accountId: string;
  accountName: string;
  categoryName: string | null;
  date: string;
  amount: number;
  status: PaymentStatus;
}

export interface DashboardSummary {
  totals: DashboardTotals;
  expensesByCategory: CategoryExpense[];
  accountsByStatus: AccountStatusCount[];
  accountsByType: AccountTypeCount[];
  monthlyTrend: MonthlyTrendItem[];
  upcomingAccounts: UpcomingAccount[];
}

const API_ROOT = (import.meta.env.VITE_API_URL ?? '/api').replace(/\/$/, '');
const API_BASE = `${API_ROOT}/dashboard`;

function authHeaders(): Record<string, string> {
  const token = localStorage.getItem('accessToken');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const res = await fetch(`${API_BASE}/summary`, { headers: { ...authHeaders() } });
  if (!res.ok) throw new Error(await getErrorMessage(res, 'Falha ao carregar dashboard'));
  return res.json();
}

async function getErrorMessage(res: Response, fallback: string): Promise<string> {
  const text = await res.text();

  if (!text) {
    return fallback;
  }

  try {
    const data = JSON.parse(text);
    if (Array.isArray(data.message)) {
      return data.message.join(', ');
    }
    return data.message || data.error || fallback;
  } catch {
    return text;
  }
}
