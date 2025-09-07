"use client";

import { useState } from "react";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { Book, Search, Plus, Edit, Trash2, BookOpen } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";

export default function ManageBooks() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  // Mock book data
  const books = [
    { id: 1, title: "การโปรแกรม Python", author: "สมชาย ใจดี", category: "เทคโนโลยี", status: "available", total: 5, borrowed: 2 },
    { id: 2, title: "คณิตศาสตร์ขั้นสูง", author: "สุนิสา เก่งเลข", category: "คณิตศาสตร์", status: "available", total: 3, borrowed: 1 },
    { id: 3, title: "ศิลปะการออกแบบ", author: "ประพันธ์ สร้างสรรค์", category: "ศิลปะ", status: "unavailable", total: 2, borrowed: 2 },
    { id: 4, title: "พื้นฐานการตลาด", author: "ณัฐพล เทคโนโลยี", category: "ธุรกิจ", status: "available", total: 4, borrowed: 0 },
    { id: 5, title: "ภาษาอังกฤษเพื่อการสื่อสาร", author: "จิราภรณ์ ใจกว้าง", category: "ภาษา", status: "available", total: 6, borrowed: 3 }
  ];

  const filteredBooks = books.filter(book =>
    book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    book.author.toLowerCase().includes(searchTerm.toLowerCase())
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
              <h1 className="text-3xl font-bold text-gray-800 mb-2">จัดการหนังสือ</h1>
              <p className="text-gray-600">จัดการข้อมูลหนังสือในระบบยืม-คืน</p>
            </div>

            {/* Search and Actions */}
            <Card className="mb-6">
              <CardBody>
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                  <div className="flex-1 max-w-md">
                    <Input
                      placeholder="ค้นหาหนังสือ..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      startContent={<Search className="w-4 h-4 text-gray-400" />}
                    />
                  </div>
                  <Button color="primary" startContent={<Plus className="w-4 h-4" />}>
                    เพิ่มหนังสือ
                  </Button>
                </div>
              </CardBody>
            </Card>

            {/* Books Table */}
            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold text-gray-800">รายการหนังสือ</h2>
              </CardHeader>
              <CardBody>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">ชื่อหนังสือ</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">ผู้แต่ง</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">หมวดหมู่</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">สถานะ</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">จำนวน</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">การจัดการ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBooks.map((book) => (
                        <tr key={book.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                <Book className="w-4 h-4 text-blue-600" />
                              </div>
                              <span className="font-medium">{book.title}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4">{book.author}</td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                              {book.category}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              book.status === 'available' 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {book.status === 'available' ? 'พร้อมให้ยืม' : 'ยืมหมด'}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-sm text-gray-600">
                              {book.borrowed}/{book.total}
                            </span>
                          </td>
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