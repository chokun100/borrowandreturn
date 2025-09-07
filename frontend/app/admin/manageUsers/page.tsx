"use client";

import { useState, useEffect } from "react";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { useToast } from "@heroui/toast";
import { User, Search, Plus, Edit, Trash2 } from "lucide-react";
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
      alert("เกิดข้อผิดพลาด: ไม่สามารถโหลดข้อมูลผู้ใช้ได้");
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
      alert("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }

    try {
      const response = await apiClient.createUser(newUser);
      
      if (response.error) {
        throw new Error(response.error);
      }

      alert(`สร้างผู้ใช้ "${newUser.name}" สำเร็จ`);
      setIsCreateModalOpen(false);
      setNewUser({ name: "", email: "", password: "", role: "USER" });
      
      // Refresh user list
      fetchUsers();
    } catch (error: any) {
      console.error('Error creating user:', error);
      alert(`สร้างผู้ใช้ไม่สำเร็จ: ${error.message || "ไม่สามารถสร้างผู้ใช้ได้"}`);
    }
  };

  const handleDeleteUser = async (userId: number, userName: string) => {
    if (!confirm(`คุณแน่ใจว่าต้องการลบผู้ใช้ "${userName}" ใช่หรือไม่? การกระทำนี้ไม่สามารถยกเลิกได้`)) {
      return;
    }

    try {
      const response = await apiClient.deleteUser(userId);
      
      if (response.error) {
        throw new Error(response.error);
      }

      alert(`ลบผู้ใช้สำเร็จ: ผู้ใช้ "${userName}" ถูกลบออกจากระบบแล้ว`);

      // Refresh user list
      fetchUsers();
    } catch (error: any) {
      console.error('Error deleting user:', error);
      alert(`ลบผู้ใช้ไม่สำเร็จ: ${error.message || "ไม่สามารถลบผู้ใช้ได้"}`);
    }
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
                              user.role === 'admin'
                                ? 'bg-purple-100 text-purple-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}>
                              {user.role === 'admin' ? 'ผู้ดูแลระบบ' : 'ผู้ใช้ทั่วไป'}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              user.status === 'active'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}>
                              {user.status === 'active' ? 'ใช้งาน' : 'ไม่ใช้งาน'}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            {new Date(user.createdAt).toLocaleDateString('th-TH')}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex space-x-2">
                              <Button isIconOnly size="sm" variant="light">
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

      {/* Create User Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">เพิ่มผู้ใช้ใหม่</h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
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
            
            <div className="flex justify-end space-x-3 mt-6">
              <Button variant="light" onClick={() => setIsCreateModalOpen(false)}>
                ยกเลิก
              </Button>
              <Button color="primary" onClick={handleCreateUser}>
                สร้างผู้ใช้
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}