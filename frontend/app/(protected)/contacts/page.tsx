'use client';

import { useState } from 'react';
import { useAdminContacts, useUpdateContactStatus } from '@/hooks/use-admin';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { ContactViewModal } from '@/components/contact-view-modal';
import { MessageSquare, User, Reply, Eye } from 'lucide-react';
import { format } from 'date-fns';
import { ColumnDef } from '@tanstack/react-table';

export default function AdminContactsPage() {
  const [selectedContact, setSelectedContact] = useState<any>(null);
  const [showReplyModal, setShowReplyModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [replyMessage, setReplyMessage] = useState('');
  
  const { data: contacts = [], isLoading } = useAdminContacts();
  const updateStatusMutation = useUpdateContactStatus();

  const formatStatus = (status: string) => {
    return status.replace(/_/g, ' ');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OPEN': return 'destructive';
      case 'IN_PROGRESS': return 'default';
      case 'RESOLVED': return 'secondary';
      case 'CLOSED': return 'outline';
      default: return 'secondary';
    }
  };

  const handleReply = () => {
    if (!selectedContact || !replyMessage.trim()) return;
    
    updateStatusMutation.mutate(
      { contactId: selectedContact.id, status: 'IN_PROGRESS', reply: replyMessage },
      {
        onSuccess: () => {
          setShowReplyModal(false);
          setSelectedContact(null);
          setReplyMessage('');
        }
      }
    );
  };

  const handleViewReply = (reply: string) => {
    updateStatusMutation.mutate(
      { contactId: selectedContact.id, status: 'IN_PROGRESS', reply },
      {
        onSuccess: () => {
          setShowViewModal(false);
          setSelectedContact(null);
        }
      }
    );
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
            <p className="font-medium">{row.original.user.firstName} {row.original.user.lastName}</p>
            <p className="text-sm text-gray-500">{row.original.user.email}</p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'title',
      header: 'Subject',
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.title}</p>
          <p className="text-sm text-gray-500 line-clamp-2">{row.original.message}</p>
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => (
        <Badge variant={getStatusColor(row.original.status)}>
          {formatStatus(row.original.status)}
        </Badge>
      ),
    },
    {
      accessorKey: 'createdAt',
      header: 'Date',
      cell: ({ row }) => (
        <span className="text-sm text-gray-500">
          {format(new Date(row.original.createdAt), 'MMM d, h:mm a')}
        </span>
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
              setSelectedContact(row.original);
              setShowViewModal(true);
            }}
          >
            <Eye className="h-4 w-4 mr-1" />
            View
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSelectedContact(row.original);
              setShowReplyModal(true);
            }}
          >
            <Reply className="h-4 w-4 mr-1" />
            Reply
          </Button>
          {row.original.status !== 'RESOLVED' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => updateStatusMutation.mutate({ contactId: row.original.id, status: 'RESOLVED' })}
            >
              Resolve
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
        data={contacts}
        title={`Contact Messages (${contacts.length})`}
        searchPlaceholder="Search by user or subject..."
      />

      <ContactViewModal
        contact={selectedContact}
        open={showViewModal}
        onClose={() => {
          setShowViewModal(false);
          setSelectedContact(null);
        }}
        onReply={handleViewReply}
        isReplying={updateStatusMutation.isPending}
      />

      {/* Reply Modal */}
      <Dialog open={showReplyModal} onOpenChange={setShowReplyModal}>
        <DialogContent>
        <DialogHeader>
            <DialogTitle>Reply to Contact</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {selectedContact && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <p className="font-medium">{selectedContact.title}</p>
                <p className="text-sm text-gray-600 mt-1">{selectedContact.message}</p>
                <p className="text-xs text-gray-500 mt-2">
                  From: {selectedContact.user.firstName} {selectedContact.user.lastName}
                </p>
              </div>
            )}
            <div>
              <label className="text-sm font-medium">Your Reply</label>
              <Textarea
                value={replyMessage}
                onChange={(e) => setReplyMessage(e.target.value)}
                placeholder="Type your reply here..."
                className="mt-1"
                rows={4}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowReplyModal(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleReply}
                disabled={updateStatusMutation.isPending || !replyMessage.trim()}
              >
                {updateStatusMutation.isPending ? 'Sending...' : 'Send Reply'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}