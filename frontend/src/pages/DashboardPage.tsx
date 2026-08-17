import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import PaymentsIcon from '@mui/icons-material/Payments';
import RefreshIcon from '@mui/icons-material/Refresh';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import * as api from '../services/dashboard';

const CATEGORY_FALLBACK_COLORS = ['#1976d2', '#2e7d32', '#ed6c02', '#9c27b0', '#d32f2f'];

const ACCOUNT_TYPE_LABELS: Record<api.AccountType, string> = {
  FIXED: 'Fixas',
  VARIABLE: 'Variaveis',
  INSTALLMENT: 'Parceladas',
};

const ACCOUNT_STATUS_LABELS: Record<api.AccountStatus, string> = {
  ACTIVE: 'Ativas',
  PAUSED: 'Pausadas',
  CLOSED: 'Encerradas',
};

const PAYMENT_STATUS_LABELS: Record<api.PaymentStatus, string> = {
  PENDING: 'Pendente',
  PAID: 'Pago',
  OVERDUE: 'Vencido',
};

const moneyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

function formatMoney(value: number): string {
  return moneyFormatter.format(value);
}

function formatDate(value: string): string {
  const [year, month, day] = value.split('-').map(Number);
  return dateFormatter.format(new Date(year, month - 1, day));
}

function formatMonth(value: string): string {
  const [year, month] = value.split('-').map(Number);
  return new Intl.DateTimeFormat('pt-BR', { month: 'short', year: '2-digit' }).format(
    new Date(year, month - 1, 1),
  );
}

export default function DashboardPage() {
  const [summary, setSummary] = useState<api.DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setSummary(await api.getDashboardSummary());
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar dashboard');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const categoryData = useMemo(
    () =>
      summary?.expensesByCategory.map((item, index) => ({
        ...item,
        color: item.color ?? CATEGORY_FALLBACK_COLORS[index % CATEGORY_FALLBACK_COLORS.length],
      })) ?? [],
    [summary],
  );

  const trendData = useMemo(
    () =>
      summary?.monthlyTrend.map((item) => ({
        month: formatMonth(item.month),
        total: item.total,
      })) ?? [],
    [summary],
  );

  const typeData = useMemo(
    () =>
      summary?.accountsByType.map((item) => ({
        type: ACCOUNT_TYPE_LABELS[item.type],
        count: item.count,
      })) ?? [],
    [summary],
  );

  const statusData = useMemo(
    () =>
      summary?.accountsByStatus.map((item) => ({
        status: ACCOUNT_STATUS_LABELS[item.status],
        count: item.count,
      })) ?? [],
    [summary],
  );

  if (loading && !summary) {
    return (
      <Container>
        <Box sx={{ minHeight: 320, display: 'grid', placeItems: 'center' }}>
          <CircularProgress aria-label="Carregando dashboard" />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl">
      <Box sx={{ py: 4 }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'stretch', sm: 'center' }}
          spacing={2}
          sx={{ mb: 3 }}
        >
          <Box>
            <Typography variant="h4" component="h1">
              Dashboard
            </Typography>
            <Typography color="text.secondary">Visao geral do mes atual</Typography>
          </Box>
          <Button variant="outlined" startIcon={<RefreshIcon />} onClick={load} disabled={loading}>
            Atualizar
          </Button>
        </Stack>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {summary && (
          <>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
                gap: 2,
                mb: 3,
              }}
            >
              <MetricCard
                icon={<PaymentsIcon color="primary" />}
                label="Gastos do mes"
                value={formatMoney(summary.totals.monthlyExpenses)}
              />
              <MetricCard
                icon={<AccountBalanceWalletIcon color="success" />}
                label="Saldo disponivel"
                value={formatMoney(summary.totals.availableBalance)}
              />
              <MetricCard
                icon={<CalendarMonthIcon color="warning" />}
                label="Pagamentos pendentes"
                value={summary.totals.pendingPayments.toString()}
              />
              <MetricCard
                icon={<ErrorOutlineIcon color="error" />}
                label="Pagamentos vencidos"
                value={summary.totals.overduePayments.toString()}
              />
            </Box>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', lg: '1.15fr 0.85fr' },
                gap: 2,
                mb: 2,
              }}
            >
              <ChartPanel title="Evolucao de gastos">
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={trendData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis tickFormatter={(value) => formatMoney(Number(value))} width={86} />
                    <Tooltip formatter={(value) => formatMoney(Number(value))} />
                    <Line type="monotone" dataKey="total" stroke="#1976d2" strokeWidth={3} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </ChartPanel>

              <ChartPanel title="Gastos por categoria">
                {categoryData.length === 0 ? (
                  <EmptyState text="Nenhum gasto pago neste mes." />
                ) : (
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie
                        data={categoryData}
                        dataKey="total"
                        nameKey="categoryName"
                        cx="50%"
                        cy="50%"
                        outerRadius={92}
                        label
                      >
                        {categoryData.map((item) => (
                          <Cell key={item.categoryId ?? item.categoryName} fill={item.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatMoney(Number(value))} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </ChartPanel>
            </Box>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, 1fr)' },
                gap: 2,
                mb: 2,
              }}
            >
              <ChartPanel title="Contas por tipo">
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={typeData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="type" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" name="Contas" fill="#2e7d32" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartPanel>

              <ChartPanel title="Contas por status">
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={statusData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="status" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" name="Contas" fill="#ed6c02" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartPanel>
            </Box>

            <Paper sx={{ p: 2 }}>
              <Typography variant="h6" sx={{ mb: 1 }}>
                Proximas contas a vencer
              </Typography>
              {summary.upcomingAccounts.length === 0 ? (
                <EmptyState text="Nenhuma conta pendente nos proximos 30 dias." />
              ) : (
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Conta</TableCell>
                      <TableCell>Categoria</TableCell>
                      <TableCell>Vencimento</TableCell>
                      <TableCell align="right">Valor</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {summary.upcomingAccounts.map((item) => (
                      <TableRow key={item.paymentId}>
                        <TableCell>{item.accountName}</TableCell>
                        <TableCell>{item.categoryName ?? 'Sem categoria'}</TableCell>
                        <TableCell>{formatDate(item.date)}</TableCell>
                        <TableCell align="right">{formatMoney(item.amount)}</TableCell>
                        <TableCell>
                          <Chip size="small" label={PAYMENT_STATUS_LABELS[item.status]} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </Paper>
          </>
        )}
      </Box>
    </Container>
  );
}

type MetricCardProps = {
  icon: ReactNode;
  label: string;
  value: string;
};

function MetricCard({ icon, label, value }: MetricCardProps) {
  return (
    <Paper sx={{ p: 2, minHeight: 112, display: 'flex', alignItems: 'center', gap: 2 }}>
      <Box sx={{ display: 'grid', placeItems: 'center', width: 48, height: 48 }}>{icon}</Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography color="text.secondary" variant="body2">
          {label}
        </Typography>
        <Typography variant="h5" sx={{ overflowWrap: 'anywhere' }}>
          {value}
        </Typography>
      </Box>
    </Paper>
  );
}

type ChartPanelProps = {
  title: string;
  children: ReactNode;
};

function ChartPanel({ title, children }: ChartPanelProps) {
  return (
    <Paper sx={{ p: 2, minHeight: 320 }}>
      <Typography variant="h6" sx={{ mb: 1 }}>
        {title}
      </Typography>
      {children}
    </Paper>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <Box sx={{ minHeight: 180, display: 'grid', placeItems: 'center', color: 'text.secondary' }}>
      {text}
    </Box>
  );
}
