"use client";

import { useState } from "react";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { Clock, Search, Plus, CheckCircle, User, Book, Calendar } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";

export default function BorrowManagement() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  // Mock borrow data
  const borrows = [
    { 
      id: 1, 
      user: "สมชาย ใจดี", 
      book: "การโปรแกรม Python", 
      borrowDate: "2024-09-01", 
      dueDate: "2024-09-15", 
      status: "borrowed",
      userEmail: "somchai@example.com"
    },
    { 
      id: 2, 
      user: "สุนิสา เก่งเลข", 
      book: "คณิตศาสตร์ขั้นสูง", 
      borrowDate: "2024-09-03", 
      dueDate: "2024-09-17", 
      status: "borrowed",
      userEmail: "sunisaa@example.com"
    },
    { 
      id: 3, 
      user: "ประพันธ์ สร้างสรรค์", 
      book: "ศิลปะการออกแบบ", 
      borrowDate: "2024-08-25", 
      dueDate: "2024-09-08", 
      status: "overdue",
      userEmail: "prapan@example.com"
    },
    { 
      id: 4, 
      user: "จิราภรณ์ ใจกว้าง", 
      book: "ภาษาอังกฤษเพื่อการสื่อสาร", 
      borrowDate: "2024-09-05", 
      dueDate: "2024-09-19", 
      status: "borrowed",
      userEmail: "jiraporn@example.com"
    }
  ];

  const filteredBorrows = borrows.filter(borrow =>
    borrow.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
    borrow.book.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusInfo = (status: string) => {
    switch (status) {
      case "borrowed":
        return { text: "กำลังยืม", color: "bg-blue-100 text-blue-800" };
      case "overdue":
        return { text: "เกินกำหนด", color: "bg-red-100 text-red-800" };
      default:
        return { text: status, color: "bg-gray-100 text-gray-800" };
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
              <h1 className="text-3xl font-bold text-gray-800 mb-2">การยืมหนังสือ</h1>
              <p className="text-gray-600">จัดการการยืมหนังสือและติดตามสถานะ</p>
            </div>

            {/* Search and Actions */}
            <Card className="mb-6">
              <CardBody>
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                  <div className="flex-1 max-w-md">
                    <Input
                      placeholder="ค้นหาการยืม..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      startContent={<Search className="w-4 h-4 text-gray-400" />}
                    />
                  </div>
                  <Button color="primary" startContent={<Plus className="w-4 h-4" />}>
                    ยืมหนังสือ
                  </Button>
                </div>
              </CardBody>
            </Card>

            {/* Borrows Table */}
            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold text-gray-800">รายการยืมหนังสือ</h2>
              </CardHeader>
              <CardBody>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">ผู้ยืม</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">หนังสือ</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">วันที่ยืม</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">กำหนดคืน</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">สถานะ</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">การจัดการ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBorrows.map((borrow) => {
                        const statusInfo = getStatusInfo(borrow.status);
                        return (
                          <tr key={borrow.id} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-3 px-4">
                              <div className="flex items-center space-x-3">
                                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                  <User className="w-4 h-4 text-blue-600" />
                                </div>
                                <div>
                                  <p className="font-medium">{borrow.user}</p>
                                  <p className="text-xs text-gray-500">{borrow.userEmail}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center space-x-3">
                                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                                  <Book className="w-4 h-4 text-green-600" />
                                </div>
                                <span>{borrow.book}</span>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center space-x-2">
                                <Calendar className="w-4 h-4 text-gray-400" />
                                <span>{borrow.borrowDate}</span>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center space-x-2">
                                <Calendar className="w-4 h-4 text-gray-400" />
                                <span className={borrow.status === 'overdue' ? 'text-red-600 font-medium' : ''}>
                                  {borrow.dueDate}
                                </span>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}>
                                {statusInfo.text}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex space-x-2">
                                {borrow.status === 'borrowed' && (
                                  <Button size="sm" variant="flat" color="success" startContent={<CheckCircle className="w-4 h-4" />}>
                                    คืนหนังสือ
                                  </Button>
                                )}
                                {borrow.status === 'overdue' && (
                                  <Button size="sm" variant="flat" color="warning">
                                    ติดตาม
                                  </Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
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