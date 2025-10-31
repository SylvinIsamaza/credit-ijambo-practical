'use client';

import { useState, useMemo } from 'react';
import { useAdminTransactions, useReverseTransaction } from '@/hooks/use-admin';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AdminTransactionFilters } from '@/components/filters/admin-transaction-filters';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { CreditCard, RotateCcw, Eye } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { ColumnDef } from '@tanstack/react-table';
import { useDebounce } from '@/hooks/use-debounce';

export default function AdminTransactionsPage() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [reverseDialogOpen, setReverseDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<any>(null);
  const [reverseReason, setReverseReason] = useState('');
  
  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  
  const filters = useMemo(() => {
    const filterObj: any = {};
    if (statusFilter !== 'all') filterObj.status = statusFilter;
    if (typeFilter !== 'all') filterObj.type = typeFilter;
    if (startDate) filterObj.dateFrom = startDate;
    if (endDate) filterObj.dateTo = endDate;
    if (debouncedSearchTerm) filterObj.search = debouncedSearchTerm;
    return filterObj;
  }, [statusFilter, typeFilter, startDate, endDate, debouncedSearchTerm]);
  
  const { data: transactions = [], isLoading } = useAdminTransactions(filters);
  const reverseTransactionMutation = useReverseTransaction();

  const handleReverseTransaction = () => {
    if (!selectedTransaction || !reverseReason.trim()) {
      toast.error('Please provide a reason for reversal');
      return;
    }

    reverseTransactionMutation.mutate(
      { transactionId: selectedTransaction.id, reason: reverseReason },
      {
        onSuccess: () => {
          setReverseDialogOpen(false);
          setSelectedTransaction(null);
          setReverseReason('');
        }
      }
    );
  };

  const columns: ColumnDef<any>[] = [
    {
      accessorKey: 'user',
      header: 'User',
      cell: ({ row }) => (
        <div className="flex items-center gap-4">
          <div className={`w-3 h-3 rounded-full ${
            row.original.type === 'DEPOSIT' ? 'bg-green-500' : 'bg-red-500'
          }`}></div>
          <div>
            <p className="font-medium">
              {row.original.account.user.firstName} {row.original.account.user.lastName}
            </p>
            <p className="text-sm text-gray-500">{row.original.refId}</p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'amount',
      header: 'Amount',
      cell: ({ row }) => (
        <p className={`font-medium ${
          row.original.type === 'DEPOSIT' ? 'text-green-600' : 'text-red-600'
        }`}>
          {row.original.type === 'DEPOSIT' ? '+' : '-'}${row.original.amount}
        </p>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => (
        <Badge variant={
          row.original.status === 'COMPLETED' ? 'default' : 
          row.original.status === 'REVERSED' ? 'destructive' : 'secondary'
        }>
          {row.original.status}
        </Badge>
      ),
    },
    {
      accessorKey: 'createdAt',
      header: 'Date',
      cell: ({ row }) => (
        <p className="text-sm text-gray-500">
          {format(new Date(row.original.createdAt), 'MMM d, h:mm a')}
        </p>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSelectedTransaction(row.original);
              setViewDialogOpen(true);
            }}
          >
            <Eye className="h-4 w-4 mr-1" />
            View
          </Button>
          {row.original.status === 'COMPLETED' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedTransaction(row.original);
                setReverseDialogOpen(true);
              }}
            >
              <RotateCcw className="h-4 w-4 mr-1" />
              Reverse
            </Button>
          )}
        </div>
      ),
    },
  ];



  return (
    <div className="p-6">
     

      <DataTable
        columns={columns}
        data={transactions}
        title={`Transactions (${transactions.length})`}
        searchPlaceholder="Search by transaction ID, reference, user, or amount..."
        serverSide={true}
        onSearchChange={setSearchTerm}
        filters={
          <AdminTransactionFilters
            statusFilter={statusFilter}
            typeFilter={typeFilter}
            startDate={startDate}
            endDate={endDate}
            onStatusChange={setStatusFilter}
            onTypeChange={setTypeFilter}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
          />
        }
      />

      {/* View Transaction Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Transaction Details</DialogTitle>
          </DialogHeader>
          {selectedTransaction && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">Reference ID</label>
                  <p className="font-mono text-sm">{selectedTransaction.refId}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Amount</label>
                  <p className="font-semibold">${selectedTransaction.amount}</p>
                </div>
                <div className='flex flex-col gap-2'>
                  <label className="text-sm font-medium text-gray-600">Type</label>
                  <Badge className='w-fit' variant="outline">{selectedTransaction.type}</Badge>
                </div>
                <div className='flex flex-col gap-2'>
                  <label className="text-sm font-medium text-gray-600">Status</label>
                  <Badge className='w-fit' variant={selectedTransaction.status === 'COMPLETED' ? 'default' : selectedTransaction.status === 'REVERSED' ? 'destructive' : 'secondary'}>
                    {selectedTransaction.status}
                  </Badge>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Account Number</label>
                  <p className="font-mono text-sm">{selectedTransaction.account?.accountNumber}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Account Balance</label>
                  <p className="font-semibold">${selectedTransaction.account?.balance}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">User</label>
                  <p>{selectedTransaction.account?.user?.firstName} {selectedTransaction.account?.user?.lastName}</p>
                  <p className="text-xs text-gray-500">{selectedTransaction.account?.user?.email}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Created At</label>
                  <p className="text-sm">{format(new Date(selectedTransaction.createdAt), 'PPpp')}</p>
                </div>
              </div>
              {selectedTransaction.status === 'REVERSED' && (
                <div className="bg-red-50 p-4 rounded-lg">
                  <h4 className="font-medium text-red-800 mb-2">Reversal Information</h4>
                  <div className="space-y-2">
                    <div>
                      <label className="text-sm font-medium text-red-700">Reversed At</label>
                      <p className="text-sm text-red-600">{format(new Date(selectedTransaction.reversedAt), 'PPpp')}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-red-700">Reason</label>
                      <p className="text-sm text-red-600">{selectedTransaction.reversedReason}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Reverse Transaction Dialog */}
      <Dialog open={reverseDialogOpen} onOpenChange={setReverseDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reverse Transaction</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-600 mb-2">Transaction Details:</p>
              <div className="bg-gray-50 p-3 rounded-lg">
                <p className="font-medium">${selectedTransaction?.amount} - {selectedTransaction?.type}</p>
                <p className="text-sm text-gray-500">{selectedTransaction?.refId}</p>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Reason for Reversal</label>
              <Textarea
                value={reverseReason}
                onChange={(e) => setReverseReason(e.target.value)}
                placeholder="Enter reason for reversing this transaction..."
                className="mt-1"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setReverseDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleReverseTransaction}
                disabled={reverseTransactionMutation.isPending || !reverseReason.trim()}
              >
                {reverseTransactionMutation.isPending ? 'Reversing...' : 'Reverse Transaction'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}