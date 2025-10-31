'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { useAdminUsers, useActivateUser, useDeactivateUser, useDeleteUser, useRestoreUser } from '@/hooks/use-admin';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { UserFilters } from '@/components/filters/user-filters';
import { AddUserModal } from '@/components/add-user-modal';
import { UserActionModal } from '@/components/user-action-modal';
import { UserViewModal } from '@/components/user-view-modal';
import { Users, Edit, UserCheck, UserX, Trash2, RotateCcw, MoreHorizontal, Eye } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import { useDebounce } from '@/hooks/use-debounce';

export default function AdminUsersPage() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [viewModal, setViewModal] = useState<{ isOpen: boolean; user: any }>({ isOpen: false, user: null });
  const [actionModal, setActionModal] = useState<{
    isOpen: boolean;
    action: 'deactivate' | 'delete';
    user: any;
  }>({ isOpen: false, action: 'deactivate', user: null });
  
  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  
  const filters = useMemo(() => {
    const filterObj: any = {};
    if (statusFilter !== 'all') filterObj.status = statusFilter;
    if (roleFilter !== 'all') filterObj.role = roleFilter;
    if (startDate) filterObj.registrationDateFrom = startDate;
    if (endDate) filterObj.registrationDateTo = endDate;
    if (debouncedSearchTerm) filterObj.search = debouncedSearchTerm;
    return filterObj;
  }, [statusFilter, roleFilter, startDate, endDate, debouncedSearchTerm]);
  
  const { data: users = [], isLoading } = useAdminUsers(filters);
  const activateUserMutation = useActivateUser();
  const deactivateUserMutation = useDeactivateUser();
  const deleteUserMutation = useDeleteUser();
  const restoreUserMutation = useRestoreUser();

  const columns: ColumnDef<any>[] = [
    {
      accessorKey: 'user',
      header: 'User',
      cell: ({ row }) => (
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
            <span className="text-sm font-medium">
              {row.original.firstName[0]}{row.original.lastName[0]}
            </span>
          </div>
          <div>
            <p className="font-medium">{row.original.firstName} {row.original.lastName}</p>
            <p className="text-sm text-gray-500">{row.original.email}</p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'account',
      header: 'Account',
      cell: ({ row }) => (
        <div className="text-right">
          <p className="font-medium">RWF {row.original.accounts[0]?.balance || '0'}</p>
          <p className="text-sm text-gray-500">{row.original.accounts[0]?.accountNumber}</p>
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const user = row.original;
        if (user.deletedAt) {
          return <Badge variant="destructive">Deleted</Badge>;
        }
        return (
          <Badge variant={user.isActive ? 'default' : 'secondary'}>
            {user.isActive ? 'Active' : 'Inactive'}
          </Badge>
        );
      },
    },
 
    {
      accessorKey: 'role',
      header: 'Role',
      cell: ({ row }) => (
        <Badge variant="outline">{row.original.role}</Badge>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const user = row.original;
        const isAdmin = user.role === 'ADMIN';
        
        const handleActivate = () => {
          activateUserMutation.mutate(user.id);
        };
        
        const handleDeactivate = () => {
          setActionModal({ isOpen: true, action: 'deactivate', user });
        };
        
        const handleDelete = () => {
          setActionModal({ isOpen: true, action: 'delete', user });
        };
        
        const handleRestore = () => {
          restoreUserMutation.mutate(user.id);
        };
        
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setViewModal({ isOpen: true, user })}>
                <Eye className="mr-2 h-4 w-4" />
                View Details
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => {/* Add edit functionality */}}>
                <Edit className="mr-2 h-4 w-4" />
                Edit User
              </DropdownMenuItem>
              
              {!user.isActive ? (
                <DropdownMenuItem onClick={handleActivate}>
                  <UserCheck className="mr-2 h-4 w-4" />
                  Activate
                </DropdownMenuItem>
              ) : (
                !isAdmin && (
                  <DropdownMenuItem onClick={handleDeactivate}>
                    <UserX className="mr-2 h-4 w-4" />
                    Deactivate
                  </DropdownMenuItem>
                )
              )}
              
              {user.deletedAt && (
                <DropdownMenuItem onClick={handleRestore}>
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Restore
                </DropdownMenuItem>
              )}
              
              {!isAdmin && (
                <DropdownMenuItem 
                  onClick={handleDelete}
                  className="text-red-600 focus:text-red-600"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];



  return (
    <div className="p-6">
    

      <DataTable
        columns={columns}
        data={users}
        title={`Users (${users.length})`}
        searchPlaceholder="Search by name, email, phone, or account number..."
        serverSide={true}
        onSearchChange={setSearchTerm}
        filters={
          <UserFilters
            statusFilter={statusFilter}
            roleFilter={roleFilter}
            startDate={startDate}
            endDate={endDate}
            onStatusChange={setStatusFilter}
            onRoleChange={setRoleFilter}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
          />
        }
        actionButtons={<Button onClick={() => setShowCreateModal(true)}>Add User</Button>}
      />

      <AddUserModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
      />

      <UserViewModal
        user={viewModal.user}
        open={viewModal.isOpen}
        onClose={() => setViewModal({ isOpen: false, user: null })}
      />

      <UserActionModal
        isOpen={actionModal.isOpen}
        onClose={() => setActionModal({ isOpen: false, action: 'deactivate', user: null })}
        onConfirm={(reason) => {
          if (actionModal.action === 'deactivate') {
            deactivateUserMutation.mutate({ userId: actionModal.user.id, reason });
          } else {
            deleteUserMutation.mutate({ userId: actionModal.user.id, reason });
          }
          setActionModal({ isOpen: false, action: 'deactivate', user: null });
        }}
        action={actionModal.action}
        userName={actionModal.user ? `${actionModal.user.firstName} ${actionModal.user.lastName}` : ''}
        isLoading={deactivateUserMutation.isPending || deleteUserMutation.isPending}
      />
    </div>
  );
}