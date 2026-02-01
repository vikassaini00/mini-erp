// src/app/(superadmin)/users/client.tsx
"use client";

import React, { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, PlusCircle, Edit3, UserX, UserCheck, KeyRound } from "lucide-react";
// Assuming you have a modal component for adding/editing users
// import UserFormModal from "@/components/superadmin/UserFormModal";

// Data type expected from the server
export interface PlatformUserItem {
  user_id: string;
  email: string;
  first_name?: string | null;
  last_name?: string | null;
  role: 'super_admin' | 'support_staff' | string; // Allow for future roles
  is_active: boolean;
  last_login_at?: string | null; // ISO String
}

interface ManagePlatformUsersClientPageProps {
  users: PlatformUserItem[];
}

export default function ManagePlatformUsersClientPage({ users: initialUsers }: ManagePlatformUsersClientPageProps) {
  const [users, setUsers] = useState<PlatformUserItem[]>(initialUsers);
  // const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  // const [editingUser, setEditingUser] = useState<PlatformUserItem | null>(null);

  const formatDate = (dateString?: string | null) => {
    return dateString ? new Date(dateString).toLocaleString() : 'Never';
  };

  const handleToggleActive = async (userId: string, currentStatus: boolean, userName: string) => {
    const action = currentStatus ? "DEACTIVATE" : "ACTIVATE";
    if (confirm(`Are you sure you want to ${action} user "${userName || userId}"?`)) {
      // --- TODO: SERVER ACTION to toggle active status ---
      console.log(`${action} user:`, userId);
      // const result = await toggleUserActiveAction(userId, !currentStatus);
      // if (result.success) {
      //   setUsers(prevUsers => prevUsers.map(u => u.user_id === userId ? { ...u, is_active: !currentStatus } : u));
      //   alert(`User ${action.toLowerCase()}d successfully.`);
      // } else {
      //   alert(`Failed to ${action.toLowerCase()} user: ${result.error}`);
      // }
      alert(`User ${action.toLowerCase()}d (simulated).`);
      // For optimistic UI update or refetch after actual action:
      setUsers(prevUsers => prevUsers.map(u => u.user_id === userId ? { ...u, is_active: !currentStatus } : u));
    }
  };

  // const openEditModal = (user: PlatformUserItem) => {
  //   setEditingUser(user);
  //   setIsUserModalOpen(true);
  // };

  // const openNewUserModal = () => {
  //   setEditingUser(null);
  //   setIsUserModalOpen(true);
  // };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold md:text-3xl">Platform Users</h1>
          <p className="text-muted-foreground">
            Manage users with access to the Super Admin panel.
          </p>
        </div>
        <Button onClick={() => alert("Open Add New User Modal/Form")}> {/* onClick={openNewUserModal} */}
          <PlusCircle className="mr-2 h-4 w-4" /> Add New User
        </Button>
      </div>

      {/* Users Table */}
      <div className="border rounded-lg overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-[250px]">Email</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last Login</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.length > 0 ? (
              users.map((user) => (
                <TableRow key={user.user_id}>
                  <TableCell className="font-medium">{user.email}</TableCell>
                  <TableCell>{user.first_name || ''} {user.last_name || ''}</TableCell>
                  <TableCell>
                    <Badge variant={user.role === 'super_admin' ? 'destructive' : 'secondary'}>
                      {user.role.replace('_', ' ').split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={user.is_active ? "default" : "outline"}
                      className={user.is_active
                        ? "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700"
                        : "bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-700/30 dark:text-gray-400 dark:border-gray-600"
                      }
                    >
                      {user.is_active ? <UserCheck className="mr-1 h-3 w-3"/> : <UserX className="mr-1 h-3 w-3"/>}
                      {user.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell>{formatDate(user.last_login_at)}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => alert(`Edit user: ${user.email}`)}> {/* onClick={() => openEditModal(user)} */}
                          <Edit3 className="mr-2 h-4 w-4" /> Edit User / Role
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => alert(`Trigger password reset for ${user.email}`)}>
                          <KeyRound className="mr-2 h-4 w-4" /> Send Password Reset
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => handleToggleActive(user.user_id, user.is_active, user.email)}
                          className={user.is_active
                            ? "text-yellow-600 dark:text-yellow-400 focus:text-yellow-700 dark:focus:text-yellow-300"
                            : "text-green-600 dark:text-green-400 focus:text-green-700 dark:focus:text-green-300"
                          }
                        >
                          {user.is_active
                            ? <><UserX className="mr-2 h-4 w-4" /> Deactivate User</>
                            : <><UserCheck className="mr-2 h-4 w-4" /> Activate User</>
                          }
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  No platform users found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      {/* {isUserModalOpen && (
        <UserFormModal
          isOpen={isUserModalOpen}
          onClose={() => setIsUserModalOpen(false)}
          userData={editingUser}
          onSave={(updatedUser) => {
            // TODO: Handle save - call server action, update local state or refetch
            console.log("Saved user:", updatedUser);
            // Example optimistic update:
            // if (editingUser) {
            //   setUsers(users.map(u => u.user_id === updatedUser.user_id ? updatedUser : u));
            // } else {
            //   setUsers([...users, updatedUser]);
            // }
            setIsUserModalOpen(false);
          }}
        />
      )} */}
    </div>
  );
}