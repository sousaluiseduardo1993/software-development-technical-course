import { Chip } from "@/shared/ui/mui";
import type { GridColDef } from "@/shared/ui/mui/x-data-grid";
import { formatCurrency, formatDateTime, statusColor, statusLabel } from "@/features/admin/utils/adminFormatters";
import type { Identifier } from "@/types/global";
import type { AdminUserListItemModel } from "@/types/models";

export type UserRow = {
  id: Identifier;
  name: string;
  email: string;
  role: string;
  accountStatus: string;
  planLevel: string;
  planStatus: string;
  activeSessions: number;
  totalPaidCents: number;
  createdAt: string;
};

export function buildAdminUserRows(users: AdminUserListItemModel[] = []): UserRow[] {
  return users.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    accountStatus: row.accountStatus,
    planLevel: row.planLevel || "free",
    planStatus: row.planStatus,
    activeSessions: Number(row.activeSessions || 0),
    totalPaidCents: Number(row.totalPaidCents || 0),
    createdAt: row.createdAt,
  }));
}

export function buildAdminUserColumns(): GridColDef<UserRow>[] {
  return [
    { field: "name", headerName: "Nome", flex: 1, minWidth: 160 },
    { field: "email", headerName: "E-mail", flex: 1.2, minWidth: 220 },
    {
      field: "role", headerName: "Papel", flex: 0.7, minWidth: 120,
      renderCell: ({ row }) => <Chip size="small" color={row.role === "admin" ? "primary" : "default"} label={row.role === "admin" ? "Admin" : "Usuário"} />,
    },
    {
      field: "accountStatus",
      headerName: "Status conta",
      flex: 0.9,
      minWidth: 150,
      renderCell: ({ row }) => (
        <Chip size="small" color={statusColor(row.accountStatus)} label={statusLabel(row.accountStatus)} />
      ),
    },
    {
      field: "planStatus", headerName: "Plano", flex: 0.8, minWidth: 160,
      renderCell: ({ row }) => <Chip size="small" variant="outlined" label={`${row.planLevel} · ${statusLabel(row.planStatus)}`} />,
    },
    { field: "activeSessions", headerName: "Sessões", type: "number", minWidth: 100 },
    {
      field: "totalPaidCents", headerName: "Total pago", minWidth: 130,
      renderCell: ({ row }) => formatCurrency(row.totalPaidCents),
    },
    {
      field: "createdAt",
      headerName: "Criado em",
      flex: 0.9,
      minWidth: 150,
      renderCell: ({ row }) => formatDateTime(row.createdAt),
    },
  ];
}

