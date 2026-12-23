'use client';

import React, { useState, useMemo, useCallback } from 'react';
import {
  AdminFloatingButton,
  AdminSaveBar,
  AdminPageHeader,
  App,
  Plus,
} from '@/components/ui';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/features/auth';
import { fetchBranchesForAdmin } from '@/features/shipping/api/shipping.api';
import {
  useStaffList,
  useCreateStaff,
  useUpdateStaff,
  useSetStaffStatus,
  useResetStaffPassword,
  StaffItem,
  CreateStaffDto,
  UpdateStaffDto,
} from '@/features/staff';
import { UserRole } from '@/types/auth';
import { StaffFormModal } from './staff-form-modal';
import { StaffTempPasswordModal } from './staff-temp-password-modal';
import { StaffListPanel } from './staff-list-panel';

export function StaffManagementView() {
  const { message, modal } = App.useApp();
  const { t } = useTranslation();
  const { user: currentUser } = useAuth();

  const isSuperAdmin = currentUser?.role === 'SUPER_ADMIN';

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRole | undefined>(undefined);
  const [branchFilter, setBranchFilter] = useState<string | undefined>(undefined);
  const [statusFilter, setStatusFilter] = useState<boolean | undefined>(undefined);
  const [page, setPage] = useState(1);
  const limit = 20;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffItem | null>(null);

  // Dialog hiển thị mật khẩu tạm
  const [tempPasswordModal, setTempPasswordModal] = useState<{
    open: boolean;
    title: string;
    description: string;
    password: string;
  }>({
    open: false,
    title: '',
    description: '',
    password: '',
  });

  // Queries
  const { data: branches = [] } = useQuery({
    queryKey: ['branches', 'all'],
    queryFn: () => fetchBranchesForAdmin(),
  });

  const branchMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const b of branches) {
      map.set(b.id, b.name);
    }
    return map;
  }, [branches]);

  const { data: staffData, isLoading } = useStaffList({
    search: search.trim() || undefined,
    role: roleFilter,
    branchId: branchFilter,
    isActive: statusFilter,
    page,
    limit,
  });

  const staffList = staffData?.items || [];
  const totalItems = staffData?.total || 0;

  // Mutations
  const createMutation = useCreateStaff();
  const updateMutation = useUpdateStaff();
  const statusMutation = useSetStaffStatus();
  const resetPasswordMutation = useResetStaffPassword();

  // Danh sách các vai trò được phép gán
  const assignableRoles: UserRole[] = useMemo(() => {
    if (isSuperAdmin) {
      return [
        'SUPER_ADMIN',
        'BRANCH_MANAGER',
        'CASHIER',
        'KITCHEN_STAFF',
        'SHIPPER',
      ];
    }
    // BRANCH_MANAGER chỉ được tạo/quản lý CASHIER, KITCHEN_STAFF và SHIPPER
    return ['CASHIER', 'KITCHEN_STAFF', 'SHIPPER'];
  }, [isSuperAdmin]);

  const handleOpenCreate = () => {
    setEditingStaff(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = useCallback((staff: StaffItem) => {
    setEditingStaff(staff);
    setIsModalOpen(true);
  }, []);

  const handleFormSubmit = async (values: {
    email?: string;
    fullName: string;
    phone?: string;
    role: UserRole;
    branchId?: string;
  }) => {
    try {
      if (editingStaff) {
        const updatePayload: UpdateStaffDto = {
          fullName: values.fullName,
          phone: values.phone || undefined,
          role: values.role,
          branchId: values.role === 'SUPER_ADMIN' ? undefined : values.branchId,
        };
        await updateMutation.mutateAsync({
          id: editingStaff.id,
          dto: updatePayload,
        });
        message.success(`Cập nhật nhân viên "${values.fullName}" thành công!`);
        setIsModalOpen(false);
      } else {
        const createPayload: CreateStaffDto = {
          email: values.email || '',
          fullName: values.fullName,
          phone: values.phone || undefined,
          role: values.role,
          branchId: values.role === 'SUPER_ADMIN' ? undefined : values.branchId,
        };
        const res = await createMutation.mutateAsync(createPayload);
        setIsModalOpen(false);
        setTempPasswordModal({
          open: true,
          title: t('staffPage.tempPasswordNoticeTitle'),
          description: t('staffPage.tempPasswordNoticeDesc'),
          password: res.temporaryPassword,
        });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Thao tác không thành công';
      message.error(msg);
    }
  };

  const handleToggleStatus = useCallback(
    (staff: StaffItem) => {
      if (staff.id === currentUser?.id) {
        message.warning(t('staffPage.selfActionForbidden'));
        return;
      }

      const nextActive = !staff.isActive;
      modal.confirm({
        title: nextActive
          ? t('staffPage.activateConfirm')
          : t('staffPage.deactivateConfirm'),
        okText: nextActive
          ? t('staffPage.activateBtn')
          : t('staffPage.deactivateBtn'),
        okType: nextActive ? 'primary' : 'danger',
        cancelText: t('common.cancel'),
        onOk: async () => {
          try {
            await statusMutation.mutateAsync({
              id: staff.id,
              isActive: nextActive,
            });
            message.success(
              nextActive
                ? `Đã kích hoạt lại tài khoản ${staff.fullName}!`
                : `Đã khóa tài khoản ${staff.fullName}!`,
            );
          } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Thao tác thất bại';
            message.error(msg);
          }
        },
      });
    },
    [currentUser?.id, message, modal, statusMutation, t],
  );

  const handleResetPassword = useCallback(
    (staff: StaffItem) => {
      if (staff.id === currentUser?.id) {
        message.warning(t('staffPage.selfActionForbidden'));
        return;
      }

      modal.confirm({
        title: t('staffPage.resetPasswordBtn'),
        content: t('staffPage.resetPasswordConfirm'),
        okText: t('staffPage.resetPasswordBtn'),
        okType: 'primary',
        cancelText: t('common.cancel'),
        onOk: async () => {
          try {
            const res = await resetPasswordMutation.mutateAsync(staff.id);
            setTempPasswordModal({
              open: true,
              title: t('staffPage.resetPasswordSuccessTitle'),
              description: t('staffPage.resetPasswordSuccessDesc'),
              password: res.temporaryPassword,
            });
          } catch (err: unknown) {
            const msg =
              err instanceof Error ? err.message : 'Đặt lại mật khẩu thất bại';
            message.error(msg);
          }
        },
      });
    },
    [currentUser?.id, message, modal, resetPasswordMutation, t],
  );

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title={t('staffPage.title')}
        subtitle={t('staffPage.subtitle')}
      />

      <StaffListPanel
        isSuperAdmin={isSuperAdmin}
        currentUserId={currentUser?.id}
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        roleFilter={roleFilter}
        onRoleFilterChange={(val) => {
          setRoleFilter(val);
          setPage(1);
        }}
        branchFilter={branchFilter}
        onBranchFilterChange={(val) => {
          setBranchFilter(val);
          setPage(1);
        }}
        statusFilter={statusFilter}
        onStatusFilterChange={(val) => {
          setStatusFilter(val);
          setPage(1);
        }}
        branches={branches}
        branchMap={branchMap}
        staffList={staffList}
        totalItems={totalItems}
        page={page}
        limit={limit}
        onPageChange={setPage}
        isLoading={isLoading}
        onEdit={handleOpenEdit}
        onResetPassword={handleResetPassword}
        onToggleStatus={handleToggleStatus}
      />

      <AdminFloatingButton
        icon={<Plus size={22} weight="bold" />}
        onClick={handleOpenCreate}
        aria-label={t('staffPage.addStaffBtn')}
      />

      <AdminSaveBar
        desktopOnly
        enableShortcut={false}
        onSave={handleOpenCreate}
        saveLabel={t('staffPage.addStaffBtn')}
        icon={<Plus size={15} weight="bold" />}
      />

      <StaffFormModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingStaff={editingStaff}
        isSuperAdmin={isSuperAdmin}
        defaultBranchId={currentUser?.branchId}
        assignableRoles={assignableRoles}
        branches={branches}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        onSubmitValues={handleFormSubmit}
      />

      <StaffTempPasswordModal
        open={tempPasswordModal.open}
        title={tempPasswordModal.title}
        password={tempPasswordModal.password}
        description={tempPasswordModal.description}
        onClose={() => setTempPasswordModal((p) => ({ ...p, open: false }))}
      />
    </div>
  );
}
