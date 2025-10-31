'use client';

import { useState, useMemo } from 'react';
import { useAdminAuditLogs } from '@/hooks/use-admin';
import { DataTable } from '@/components/ui/data-table';
import { Badge } from '@/components/ui/badge';
import { AuditLogFilters } from '@/components/filters/audit-log-filters';
import { FileText, User } from 'lucide-react';
import { format } from 'date-fns';
import { ColumnDef } from '@tanstack/react-table';
import { useDebounce } from '@/hooks/use-debounce';

export default function AdminAuditLogsPage() {
  const [actionFilter, setActionFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  
  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  
  const filters = useMemo(() => {
    const filterObj: any = {};
    if (actionFilter !== 'all') filterObj.actionType = actionFilter;
    if (startDate) filterObj.dateFrom = startDate;
    if (endDate) filterObj.dateTo = endDate;
    if (debouncedSearchTerm) filterObj.search = debouncedSearchTerm;
    return filterObj;
  }, [actionFilter, startDate, endDate, debouncedSearchTerm]);
  
  const { data: auditLogs = [], isLoading } = useAdminAuditLogs(filters);

  const formatAction = (action: string) => {
    return action.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const getActionColor = (action: string) => {
    if (action.includes('LOGIN')) return 'default';
    if (action.includes('TRANSACTION')) return 'secondary';
    if (action.includes('PASSWORD') || action.includes('EMAIL')) return 'destructive';
    return 'outline';
  };

  const columns: ColumnDef<any>[] = [
    {
      accessorKey: 'user',
      header: 'User',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
            <User className="h-4 w-4" />
          </div>
          <div>
            <p className="font-medium">
              {row.original.user.firstName} {row.original.user.lastName}
            </p>
            <p className="text-gray-500 text-xs">{row.original.user.email}</p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'action',
      header: 'Action',
      cell: ({ row }) => (
        <div>
          <Badge variant={getActionColor(row.original.action)}>
            {formatAction(row.original.action)}
          </Badge>
          {row.original.resource && (
            <span className="text-gray-500 ml-2 text-xs">
              {row.original.resource}
            </span>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'ipAddress',
      header: 'IP Address',
      cell: ({ row }) => (
        <span className="text-gray-600 font-mono text-sm">{row.original.ipAddress}</span>
      ),
    },
    {
      accessorKey: 'timestamp',
      header: 'Timestamp',
      cell: ({ row }) => (
        <div className="text-right">
          <p className="text-gray-900 text-sm">
            {format(new Date(row.original.timestamp), 'MMM d, h:mm a')}
          </p>
          <p className="text-gray-500 text-xs">
            {format(new Date(row.original.timestamp), 'yyyy')}
          </p>
        </div>
      ),
    },
  ];



  return (
    <div className="p-6">
      <DataTable
        columns={columns}
        data={auditLogs}
        title={`System Activity (${auditLogs.length})`}
        searchPlaceholder="Search by action, user, resource, or IP address..."
        serverSide={true}
        onSearchChange={setSearchTerm}
        filters={
          <AuditLogFilters
            actionFilter={actionFilter}
            startDate={startDate}
            endDate={endDate}
            onActionChange={setActionFilter}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
          />
        }
      />
    </div>
  );
}