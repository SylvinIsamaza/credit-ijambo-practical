'use client';

import { useState, useMemo } from 'react';
import { useAdminDevices, useVerifyDevice } from '@/hooks/use-admin';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DeviceFilters } from '@/components/filters/device-filters';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DeviceViewModal } from '@/components/device-view-modal';
import { Smartphone, CheckCircle, Clock, Shield, ShieldX, Eye } from 'lucide-react';
import { format } from 'date-fns';
import { ColumnDef } from '@tanstack/react-table';
import { useDebounce } from '@/hooks/use-debounce';

export default function AdminDevicesPage() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [platformFilter, setPlatformFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDevice, setSelectedDevice] = useState<any>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [actionType, setActionType] = useState<'verify' | 'unverify'>('verify');
  
  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  
  const filters = useMemo(() => {
    const filterObj: any = {};
    if (statusFilter !== 'all') filterObj.isVerified = statusFilter === 'verified';
    if (platformFilter !== 'all') filterObj.platform = platformFilter;
    if (startDate) filterObj.dateFrom = startDate;
    if (endDate) filterObj.dateTo = endDate;
    if (debouncedSearchTerm) filterObj.search = debouncedSearchTerm;
    return filterObj;
  }, [statusFilter, platformFilter, startDate, endDate, debouncedSearchTerm]);
  
  const { data: devices = [], isLoading } = useAdminDevices(filters);
  const verifyDeviceMutation = useVerifyDevice();

  const handleDeviceAction = (device: any, action: 'verify' | 'unverify') => {
    setSelectedDevice(device);
    setActionType(action);
    setShowConfirmModal(true);
  };

  const confirmAction = () => {
    if (!selectedDevice) return;
    
    verifyDeviceMutation.mutate(selectedDevice.id, {
      onSuccess: () => {
        setShowConfirmModal(false);
        setSelectedDevice(null);
      }
    });
  };

  const columns: ColumnDef<any>[] = [
    {
      accessorKey: 'device',
      header: 'Device',
      cell: ({ row }) => (
        <div className="flex items-center gap-4">
          <Smartphone className="h-8 w-8 text-gray-400" />
          <div>
            <p className="font-medium">{row.original.deviceName || 'Unknown Device'}</p>
            <p className="text-sm text-gray-500">{row.original.platform}</p>
            <p className="text-xs text-gray-400 font-mono">{row.original.deviceId}</p>
            {row.original.user && (
              <p className="text-xs text-blue-600">{row.original.user.firstName} {row.original.user.lastName}</p>
            )}
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'lastUsed',
      header: 'Last Used',
      cell: ({ row }) => (
        <div>
          <p className="text-sm text-gray-900">
            {format(new Date(row.original.lastUsed), 'MMM d, h:mm a')}
          </p>
          <p className="text-xs text-gray-500">
            Created: {format(new Date(row.original.createdAt), 'MMM d, yyyy')}
          </p>
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => (
        <Badge variant={row.original.isVerified ? 'default' : 'secondary'}>
          {row.original.isVerified ? (
            <>
              <CheckCircle className="h-3 w-3 mr-1" />
              Verified
            </>
          ) : (
            <>
              <Clock className="h-3 w-3 mr-1" />
              Pending
            </>
          )}
        </Badge>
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
              setSelectedDevice(row.original);
              setShowViewModal(true);
            }}
          >
            <Eye className="h-4 w-4 mr-1" />
            View
          </Button>
          {!row.original.isVerified ? (
            <Button
              size="sm"
              onClick={() => handleDeviceAction(row.original, 'verify')}
              disabled={verifyDeviceMutation.isPending}
            >
              <Shield className="h-4 w-4 mr-1" />
              Verify
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDeviceAction(row.original, 'unverify')}
              disabled={verifyDeviceMutation.isPending}
            >
              <ShieldX className="h-4 w-4 mr-1" />
              Unverify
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
        data={devices}
        title={`Customer Devices (${devices.length})`}
        searchPlaceholder="Search by device name, ID, platform, or user..."
        serverSide={true}
        onSearchChange={setSearchTerm}
        filters={
          <DeviceFilters
            statusFilter={statusFilter}
            platformFilter={platformFilter}
            startDate={startDate}
            endDate={endDate}
            onStatusChange={setStatusFilter}
            onPlatformChange={setPlatformFilter}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
          />
        }
      />

      <DeviceViewModal
        device={selectedDevice}
        open={showViewModal}
        onClose={() => {
          setShowViewModal(false);
          setSelectedDevice(null);
        }}
      />

      {/* Confirmation Modal */}
      <Dialog open={showConfirmModal} onOpenChange={setShowConfirmModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {actionType === 'verify' ? 'Verify Device' : 'Unverify Device'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {selectedDevice && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <p className="font-medium">{selectedDevice.deviceName || 'Unknown Device'}</p>
                <p className="text-sm text-gray-500">{selectedDevice.platform}</p>
                <p className="text-xs text-gray-400 font-mono">{selectedDevice.deviceId}</p>
              </div>
            )}
            <p className="text-sm text-gray-600">
              {actionType === 'verify' 
                ? 'Are you sure you want to verify this device? The user will be able to login with this device.'
                : 'Are you sure you want to unverify this device? The user will not be able to login with this device.'
              }
            </p>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowConfirmModal(false)}>
                Cancel
              </Button>
              <Button 
                onClick={confirmAction}
                disabled={verifyDeviceMutation.isPending}
                variant={actionType === 'verify' ? 'default' : 'destructive'}
              >
                {verifyDeviceMutation.isPending 
                  ? (actionType === 'verify' ? 'Verifying...' : 'Unverifying...') 
                  : (actionType === 'verify' ? 'Verify Device' : 'Unverify Device')
                }
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}