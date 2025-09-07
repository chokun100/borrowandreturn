"use client";

import { useState } from "react";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { CheckCircle, Search, User, Book, Calendar, Clock, AlertCircle } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";

export default function ReturnManagement() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  // Mock return data
  const returns = [
    { 
      id: 1, 
      user: "สมชาย ใจดี", 
      book: "การโปรแกรม Python", 
      borrowDate: "2024-09-01", 
      returnDate: "2024-09-10", 
      status: "returned",
      userEmail: "somchai@example.com",
      condition: "ดีมาก"
    },
    { 
      id: 2, 
      user: "สุนิสา เก่งเลข", 
      book: "คณิตศาสตร์ขั้นสูง", 
      borrowDate: "2024-09-03", 
      returnDate: "2024-09-12", 
      status: "returned",
      userEmail: "sunisaa@example.com",
      condition: "ดี"
    },
    { 
      id: 3, 
      user: "ประพันธ์ สร้างสรรค์", 
      book: "ศิลปะการออกแบบ", 
      borrowDate: "2024-08-25", 
      returnDate: "2024-09-10", 
      status: "late",
      userEmail: "prapan@example.com",
      condition: "พอใช้",
      fine: 50
    },
    { 
      id: 4, 
      user: "จิราภรณ์ ใจกว้าง", 
      book: "ภาษาอังกฤษเพื่อการสื่อสาร", 
      borrowDate: "2024-09-05", 
      returnDate: "2024-09-18", 
      status: "pending",
      userEmail: "jiraporn@example.com",
      condition: "รอดำเนินการ"
    }
  ];

  const filteredReturns = returns.filter(returnItem =>
    returnItem.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
    returnItem.book.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusInfo = (status: string) => {
    switch (status) {
      case "returned":
        return { text: "คืนแล้ว", color: "bg-green-100 text-green-800", icon: CheckCircle };
      case "late":
        return { text: "คืนล่าช้า", color: "bg-orange-100 text-orange-800", icon: AlertCircle };
      case "pending":
        return { text: "รอดำเนินการ", color: "bg-blue-100 text-blue-800", icon: Clock };
      default:
        return { text: status, color: "bg-gray-100 text-gray-800", icon: CheckCircle };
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
              <h1 className="text-3xl font-bold text-gray-800 mb-2">การคืนหนังสือ</h1>
              <p className="text-gray-600">จัดการการคืนหนังสือและสถานะการคืน</p>
            </div>

            {/* Search */}
            <Card className="mb-6">
              <CardBody>
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                  <div className="flex-1 max-w-md">
                    <Input
                      placeholder="ค้นหาการคืน..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      startContent={<Search className="w-4 h-4 text-gray-400" />}
                    />
                  </div>
                </div>
              </CardBody>
            </Card>

            {/* Returns Table */}
            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold text-gray-800">รายการคืนหนังสือ</h2>
              </CardHeader>
              <CardBody>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">ผู้คืน</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">หนังสือ</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">วันที่ยืม</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">วันที่คืน</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">สภาพหนังสือ</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">สถานะ</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">การจัดการ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredReturns.map((returnItem) => {
                        const statusInfo = getStatusInfo(returnItem.status);
                        const StatusIcon = statusInfo.icon;
                        
                        return (
                          <tr key={returnItem.id} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-3 px-4">
                              <div className="flex items-center space-x-3">
                                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                  <User className="w-4 h-4 text-blue-600" />
                                </div>
                                <div>
                                  <p className="font-medium">{returnItem.user}</p>
                                  <p className="text-xs text-gray-500">{returnItem.userEmail}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center space-x-3">
                                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                                  <Book className="w-4 h-4 text-green-600" />
                                </div>
                                <span>{returnItem.book}</span>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center space-x-2">
                                <Calendar className="w-4 h-4 text-gray-400" />
                                <span>{returnItem.borrowDate}</span>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center space-x-2">
                                <Calendar className="w-4 h-4 text-gray-400" />
                                <span>{returnItem.returnDate}</span>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                returnItem.condition === 'ดีมาก' 
                                  ? 'bg-green-100 text-green-800'
                                  : returnItem.condition === 'ดี'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-yellow-100 text-yellow-800'
                              }`}>
                                {returnItem.condition}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center space-x-2">
                                <StatusIcon className="w-4 h-4" />
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}>
                                  {statusInfo.text}
                                </span>
                                {returnItem.fine && (
                                  <span className="text-xs text-red-600">
                                    (ค่าปรับ {returnItem.fine} บาท)
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex space-x-2">
                                {returnItem.status === 'pending' && (
                                  <Button size="sm" variant="flat" color="success" startContent={<CheckCircle className="w-4 h-4" />}>
                                    ยืนยันคืน
                                  </Button>
                                )}
                                {returnItem.status === 'late' && (
                                  <Button size="sm" variant="flat" color="warning">
                                    ชำระค่าปรับ
                                  </Button>
                                )}
                                {returnItem.status === 'returned' && (
                                  <Button size="sm" variant="light">
                                    ดูรายละเอียด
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