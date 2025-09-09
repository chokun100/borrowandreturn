"use client";

import { useState, useEffect } from "react";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { Alert } from "@heroui/alert";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter
} from "@heroui/modal";
import { User, Search, Plus, Edit, Trash2, X } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import { apiClient } from "@/lib/api";

interface UserData {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
  createdAt: string;
}

export default function ManageUsers() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [users, setUsers] = useState<UserData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    password: "",
    role: "USER",
  });
  
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState<"success" | "danger" | "warning">("success");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmData, setConfirmData] = useState<{userId: number, userName: string} | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserData | null>(null);
  const [editForm, setEditForm] = useState({
    email: "",
    password: "",
    status: "ACTIVE"
  });

  // Auto-dismiss alert (toast-like behavior)
  const showToastAlert = (message: string, type: "success" | "danger" | "warning") => {
    setAlertMessage(message);
    setAlertType(type);
    setShowAlert(true);
    
    // Auto-dismiss after 3 seconds
    setTimeout(() => {
      setShowAlert(false);
    }, 3000);
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.getUsers();
      if (response.data && !response.error) {
        setUsers(response.data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      showToastAlert("เกิดข้อผิดพลาด: ไม่สามารถโหลดข้อมูลผู้ใช้ได้", "danger");
    } finally {
      setIsLoading(false);
    }
  };

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateUser = async () => {
    if (!newUser.name || !newUser.email || !newUser.password) {
      showToastAlert("กรุณากรอกข้อมูลให้ครบถ้วน", "warning");
      return;
    }

    try {
      const response = await apiClient.createUser(newUser);
      
      if (response.error) {
        throw new Error(response.error);
      }

      showToastAlert(`สร้างผู้ใช้ "${newUser.name}" สำเร็จ`, "success");
      setIsCreateModalOpen(false);
      setNewUser({ name: "", email: "", password: "", role: "USER" });
      
      // Refresh user list
      fetchUsers();
    } catch (error: any) {
      console.error('Error creating user:', error);
      showToastAlert(`สร้างผู้ใช้ไม่สำเร็จ: ${error.message || "ไม่สามารถสร้างผู้ใช้ได้"}`, "danger");
    }
  };

  const handleDeleteUser = async (userId: number, userName: string) => {
    // Show confirmation modal instead of native confirm
    setConfirmData({userId, userName});
    setShowConfirmModal(true);
  };

  const confirmDeleteUser = async () => {
    if (!confirmData) return;

    try {
      const response = await apiClient.deleteUser(confirmData.userId);
      
      if (response.error) {
        throw new Error(response.error);
      }

      showToastAlert(`ลบผู้ใช้สำเร็จ: ผู้ใช้ "${confirmData.userName}" ถูกลบออกจากระบบแล้ว`, "success");

      // Refresh user list
      fetchUsers();
    } catch (error: any) {
      console.error('Error deleting user:', error);
      showToastAlert(`ลบผู้ใช้ไม่สำเร็จ: ${error.message || "ไม่สามารถลบผู้ใช้ได้"}`, "danger");
    } finally {
      setShowConfirmModal(false);
      setConfirmData(null);
    }
  };

  const cancelDeleteUser = () => {
    setShowConfirmModal(false);
    setConfirmData(null);
  };

  const handleEditUser = (user: UserData) => {
    setEditingUser(user);
    setEditForm({
      email: user.email,
      password: "",
      status: user.status
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateUser = async () => {
    if (!editingUser || !editForm.email) {
      showToastAlert("กรุณากรอกอีเมล", "warning");
      return;
    }

    try {
      const updateData: any = {
        email: editForm.email
      };
      
      // เพิ่ม password ถ้ามีการกรอก
      if (editForm.password) {
        updateData.password = editForm.password;
      }
      
      // เพิ่ม status ถ้ามีการเปลี่ยนแปลง
      if (editForm.status !== editingUser.status) {
        updateData.status = editForm.status;
      }

      const response = await apiClient.updateUser(editingUser.id, updateData);
      
      if (response.error) {
        throw new Error(response.error);
      }

      showToastAlert(`อัปเดตผู้ใช้ "${editingUser.name}" สำเร็จ`, "success");
      setIsEditModalOpen(false);
      setEditingUser(null);
      setEditForm({ email: "", password: "", status: "ACTIVE" });
      
      // Refresh user list
      fetchUsers();
    } catch (error: any) {
      console.error('Error updating user:', error);
      showToastAlert(`อัปเดตผู้ใช้ไม่สำเร็จ: ${error.message || "ไม่สามารถอัปเดตผู้ใช้ได้"}`, "danger");
    }
  };

  const cancelEditUser = () => {
    setIsEditModalOpen(false);
    setEditingUser(null);
    setEditForm({ email: "", password: "", status: "ACTIVE" });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Topbar */}
      <Topbar onMenuClick={toggleSidebar} isSidebarOpen={isSidebarOpen} />
      
      <div className="flex">
        {/* Sidebar */}
        <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
        
        {/* Main content */}
        <main className={`flex-1 p-6 transition-all duration-300 ${
          isSidebarOpen ? 'lg:pl-64' : 'lg:pl-0'
        }`}>
          <div className="w-full max-w-7xl mx-auto px-6">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-800 mb-2">จัดการผู้ใช้</h1>
              <p className="text-gray-600">จัดการข้อมูลผู้ใช้และบทบาทในระบบ</p>
            </div>

            {/* Search and Actions */}
            <Card className="mb-6">
              <CardBody>
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                  <div className="flex-1 max-w-md">
                    <Input
                      placeholder="ค้นหาผู้ใช้..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      startContent={<Search className="w-4 h-4 text-gray-400" />}
                    />
                  </div>
                  <Button
                    color="primary"
                    startContent={<Plus className="w-4 h-4" />}
                    onClick={() => setIsCreateModalOpen(true)}
                  >
                    เพิ่มผู้ใช้
                  </Button>
                </div>
              </CardBody>
            </Card>

            {/* Users Table */}
            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold text-gray-800">รายการผู้ใช้</h2>
              </CardHeader>
              <CardBody>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">ชื่อผู้ใช้</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">อีเมล</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">บทบาท</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">สถานะ</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">วันที่เข้าร่วม</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">การจัดการ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((user) => (
                        <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                <User className="w-4 h-4 text-blue-600" />
                              </div>
                              <span className="font-medium">{user.name}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4">{user.email}</td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              user.role === 'ADMIN'
                                ? 'bg-purple-100 text-purple-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}>
                              {user.role === 'ADMIN' ? 'ผู้ดูแลระบบ' : 'ผู้ใช้ทั่วไป'}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              user.status === 'ACTIVE'
                                ? 'bg-green-100 text-green-800'
                                : user.status === 'INACTIVE'
                                ? 'bg-gray-100 text-gray-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {user.status === 'ACTIVE' ? 'ใช้งาน' :
                               user.status === 'INACTIVE' ? 'ไม่ใช้งาน' : user.status}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            {new Date(user.createdAt).toLocaleDateString('th-TH')}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex space-x-2">
                              <Button
                                isIconOnly
                                size="sm"
                                variant="light"
                                onClick={() => handleEditUser(user)}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                isIconOnly
                                size="sm"
                                variant="light"
                                color="danger"
                                onClick={() => handleDeleteUser(user.id, user.name)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardBody>
            </Card>
          </div>
        </main>
      </div>

      {/* Alert */}
      {showAlert && (
        <div className="fixed top-4 right-4 z-70">
          <Alert
            variant="flat"
            color={alertType}
            onClose={() => setShowAlert(false)}
            className="max-w-md"
          >
            {alertMessage}
          </Alert>
        </div>
      )}

      {/* Edit User Modal */}
      <Modal isOpen={isEditModalOpen} onClose={cancelEditUser}>
        <ModalContent>
          <ModalHeader className="flex flex-col gap-1">แก้ไขผู้ใช้</ModalHeader>
          <ModalBody>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ชื่อผู้ใช้
                </label>
                <div className="p-2 bg-gray-100 rounded-md text-gray-600">
                  {editingUser?.name}
                </div>
              </div>
              <Input
                label="อีเมล"
                placeholder="กรอกอีเมล"
                type="email"
                value={editForm.email}
                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
              />
              <Input
                label="รหัสผ่านใหม่"
                placeholder="กรอกรหัสผ่านใหม่ (เว้นว่างถ้าไม่ต้องการเปลี่ยน)"
                type="password"
                value={editForm.password}
                onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  สถานะ
                </label>
                <select
                  className="w-full p-2 border border-gray-300 rounded-md"
                  value={editForm.status}
                  onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                >
                  <option value="ACTIVE">ใช้งาน</option>
                  <option value="INACTIVE">ไม่ใช้งาน</option>
                </select>
              </div>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button variant="light" onClick={cancelEditUser}>
              ยกเลิก
            </Button>
            <Button color="primary" onClick={handleUpdateUser}>
              บันทึกการเปลี่ยนแปลง
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={showConfirmModal} onClose={cancelDeleteUser}>
        <ModalContent>
          <ModalHeader className="flex flex-col gap-1">ยืนยันการลบผู้ใช้</ModalHeader>
          <ModalBody>
            <div className="space-y-4">
              <p className="text-gray-700">
                คุณแน่ใจว่าต้องการลบผู้ใช้ "<span className="font-semibold">{confirmData?.userName}</span>" ใช่หรือไม่?
              </p>
              <p className="text-sm text-red-600">
                ⚠️ การกระทำนี้ไม่สามารถยกเลิกได้
              </p>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button variant="light" onClick={cancelDeleteUser}>
              ยกเลิก
            </Button>
            <Button color="danger" onClick={confirmDeleteUser}>
              ลบผู้ใช้
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Edit User Modal */}
      <Modal isOpen={isEditModalOpen} onClose={cancelEditUser}>
        <ModalContent>
          <ModalHeader className="flex flex-col gap-1">แก้ไขผู้ใช้</ModalHeader>
          <ModalBody>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ชื่อผู้ใช้
                </label>
                <div className="p-2 bg-gray-100 rounded-md text-gray-600">
                  {editingUser?.name}
                </div>
              </div>
              <Input
                label="อีเมล"
                placeholder="กรอกอีเมล"
                type="email"
                value={editForm.email}
                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
              />
              <Input
                label="รหัสผ่านใหม่"
                placeholder="กรอกรหัสผ่านใหม่ (เว้นว่างถ้าไม่ต้องการเปลี่ยน)"
                type="password"
                value={editForm.password}
                onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  สถานะ
                </label>
                <select
                  className="w-full p-2 border border-gray-300 rounded-md"
                  value={editForm.status}
                  onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                >
                  <option value="ACTIVE">ใช้งาน</option>
                  <option value="INACTIVE">ไม่ใช้งาน</option>
                </select>
              </div>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button variant="light" onClick={cancelEditUser}>
              ยกเลิก
            </Button>
            <Button color="primary" onClick={handleUpdateUser}>
              บันทึกการเปลี่ยนแปลง
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Create User Modal */}
      <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)}>
        <ModalContent>
          <ModalHeader className="flex flex-col gap-1">เพิ่มผู้ใช้ใหม่</ModalHeader>
          <ModalBody>
            <div className="space-y-4">
              <Input
                label="ชื่อผู้ใช้"
                placeholder="กรอกชื่อผู้ใช้"
                value={newUser.name}
                onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              />
              <Input
                label="อีเมล"
                placeholder="กรอกอีเมล"
                type="email"
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              />
              <Input
                label="รหัสผ่าน"
                placeholder="กรอกรหัสผ่าน"
                type="password"
                value={newUser.password}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              />
              <div>
                <label className="block text-sm font-medium mb-2">บทบาท</label>
                <select
                  className="w-full p-2 border border-gray-300 rounded-md"
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                >
                  <option value="USER">ผู้ใช้ทั่วไป</option>
                  <option value="ADMIN">ผู้ดูแลระบบ</option>
                </select>
              </div>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button variant="light" onClick={() => setIsCreateModalOpen(false)}>
              ยกเลิก
            </Button>
            <Button color="primary" onClick={handleCreateUser}>
              สร้างผู้ใช้
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
}