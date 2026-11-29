import { Metadata } from 'next';
import { CustomerManagementView } from '@/features/customers';

export const metadata: Metadata = {
  title: 'Quản Lý Khách Hàng Thành Viên | Sushi Admin',
  description:
    'Tra cứu danh sách khách hàng thành viên, sổ địa chỉ đã lưu, lịch sử đơn đặt hàng và trạng thái tài khoản',
};

export default function CustomersPage() {
  return <CustomerManagementView />;
}
