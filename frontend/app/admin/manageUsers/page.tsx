"use client";

import { useState } from "react";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { User, Search, Plus, Edit, Trash2 } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";

export default function ManageUsers() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  // Mock user data
  const users = [
    { id: 1, name: "สมชาย ใจดี", email: "somchai@example.com", role: "user", status: "active", joinDate: "2024-01-15" },
    { id: 2, name: "สุนิสา เก่งเลข", email: "sunisaa@example.com", role: "user", status: "active", joinDate: "2024-02-20" },
    { id: 3, name: "ประพันธ์ สร้างสรรค์", email: "prapan@example.com", role: "user", status: "inactive", joinDate: "2024-03-10" },
    { id: 4, name: "ณัฐพล เทคโนโลยี", email: "nattapon@example.com", role: "admin", status: "active", joinDate: "2024-01-05" },
    { id: 5, name: "จิราภรณ์ ใจกว้าง", email: "jiraporn@example.com", role: "user", status: "active", joinDate: "2024-04-18" }
  ];

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
                  <Button color="primary" startContent={<Plus className="w-4 h-4" />}>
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
                          <td className="py-3 px-4">{user.joinDate}</td>
                          <td className="py-3 px-4">
                            <div className="flex space-x-2">
                              <Button isIconOnly size="sm" variant="light">
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button isIconOnly size="sm" variant="light" color="danger">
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
    </div>
  );
}