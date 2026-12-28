import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Plus, ShieldCheck, Users } from "lucide-react";

import {
  useCreateUserAccountMutation,
  useDeactivateUserMutation,
  useGetUsersListQuery,
  useUpdateUserRoleMutation,
} from "../../store/slices/apiSlice";
import { ROLE_OPTIONS } from "../../utils/constants";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { SearchInput, Select } from "../../components/ui/Input";
import Tabs from "../../components/ui/Tabs";
import Modal from "../../components/ui/Modal";
import Drawer from "../../components/ui/Drawer";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import Pagination from "../../components/ui/Pagination";
import UserList from "../../components/users/UserList";
import RolesList from "../../components/users/RolesList";
import UserForm from "../../components/users/UserForm";
import UserDetails from "../../components/users/UserDetails";

export default function UsersPage() {
  const [activeTab, setActiveTab] = useState("users");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [roleFilter, setRoleFilter] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [viewTarget, setViewTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data: usersRes, isLoading, isFetching } = useGetUsersListQuery({
    page,
    limit,
    role: roleFilter || undefined,
    search: debouncedSearch || undefined,
  });

  const [createUser, { isLoading: creating }] = useCreateUserAccountMutation();
  const [updateRole, { isLoading: updating }] = useUpdateUserRoleMutation();
  const [deactivateUser, { isLoading: deleting }] = useDeactivateUserMutation();

  const users = useMemo(() => usersRes?.data || [], [usersRes]);
  const pagination = usersRes?.pagination || {
    total: users.length,
    page,
    limit,
    totalPages: 1,
  };

  const handleCreate = async (payload) => {
    try {
      await createUser(payload).unwrap();
      toast.success("Team member created successfully");
      setCreateOpen(false);
    } catch (err) {
      toast.error(err?.data?.message || "Unable to create user");
    }
  };

  const handleUpdateRole = async ({ id, role }) => {
    try {
      await updateRole({ id, role }).unwrap();
      toast.success(`Role updated to ${role}`);
      setEditTarget(null);
    } catch (err) {
      toast.error(err?.data?.message || "Unable to update user role");
    }
  };

  const handleDeactivate = async () => {
    if (!deleteTarget) return;
    try {
      await deactivateUser(deleteTarget.id).unwrap();
      toast.success(`${deleteTarget.name} deactivated`);
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err?.data?.message || "Unable to deactivate user");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administration & RBAC"
        title="Users & Roles"
        subtitle="Manage active team accounts, delegate operational roles, and audit access boundaries across StockPulse."
        actions={
          <Button size="sm" leftIcon={Plus} onClick={() => setCreateOpen(true)}>
            Add User
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-line px-5 py-4">
          <Tabs
            layoutId="users-tabs"
            activeKey={activeTab}
            onChange={setActiveTab}
            items={[
              {
                key: "users",
                label: "Team Directory",
                icon: Users,
                count: pagination.total,
              },
              {
                key: "roles",
                label: "Roles & Permissions",
                icon: ShieldCheck,
                count: 4,
              },
            ]}
          />

          {activeTab === "users" && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
              <Select
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setPage(1);
                }}
                className="h-10 sm:w-44"
                options={[{ label: "All Roles", value: "" }, ...ROLE_OPTIONS]}
              />
              <SearchInput
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search name or email..."
                className="sm:w-64"
              />
            </div>
          )}
        </div>

        {activeTab === "users" ? (
          <>
            <UserList
              users={users}
              loading={isLoading || isFetching}
              onView={setViewTarget}
              onEdit={setEditTarget}
              onDelete={setDeleteTarget}
              emptyAction={
                <Button size="sm" leftIcon={Plus} onClick={() => setCreateOpen(true)}>
                  Add Team Member
                </Button>
              }
            />
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              limit={pagination.limit}
              limitOptions={[5, 10, 20, 50]}
              onPageChange={setPage}
              onLimitChange={(next) => {
                setLimit(next);
                setPage(1);
              }}
            />
          </>
        ) : (
          <RolesList />
        )}
      </Card>

      {/* Create User Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Add Team Member"
        subtitle="Create a new active user with role-based permissions"
        icon={Users}
        size="lg"
      >
        <UserForm
          loading={creating}
          onSubmit={handleCreate}
          onCancel={() => setCreateOpen(false)}
        />
      </Modal>

      {/* Edit User Role Modal */}
      <Modal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Update User Role"
        subtitle={editTarget ? `Editing access for ${editTarget.name}` : ""}
        icon={ShieldCheck}
        size="lg"
      >
        {editTarget && (
          <UserForm
            key={editTarget.id}
            initialData={editTarget}
            isEdit
            loading={updating}
            onSubmit={handleUpdateRole}
            onCancel={() => setEditTarget(null)}
          />
        )}
      </Modal>

      {/* User Details Drawer */}
      <Drawer
        open={Boolean(viewTarget)}
        onClose={() => setViewTarget(null)}
        title="Member Profile"
        subtitle="Account metadata & active role scope"
        icon={Users}
        size="md"
      >
        <UserDetails
          user={viewTarget}
          onEdit={(u) => {
            setViewTarget(null);
            setEditTarget(u);
          }}
        />
      </Drawer>

      {/* Deactivate Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeactivate}
        loading={deleting}
        title={`Deactivate "${deleteTarget?.name}"?`}
        description="This softly disables the account so historical orders and stock movement logs keep full audit attribution."
        confirmLabel="Deactivate User"
      />
    </div>
  );
}
