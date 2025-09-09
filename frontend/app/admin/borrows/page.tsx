"use client";

import { useState, useEffect } from "react";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { Clock, Search, Plus, CheckCircle, User, Book, Calendar } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import { apiClient } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";

interface BorrowRecord {
  id: number;
  bookId: number;
  userId: number;
  borrowDate: string;
  dueDate: string;
  returnDate: string | null;
  status: string;
  books?: {
    id: number;
    title: string;
    author: string;
  };
  users?: {
    id: number;
    name: string;
    email: string;
  };
  book?: {
    id: number;
    title: string;
    author: string;
  };
  user?: {
    id: number;
    name: string;
    email: string;
  };
}

export default function BorrowManagement() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [borrows, setBorrows] = useState<BorrowRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const router = useRouter();

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  // Fetch borrow data from API
  useEffect(() => {
    fetchBorrows();
  }, []);

  const fetchBorrows = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.getBorrows();
      
      if (response.error) {
        throw new Error(response.error);
      }
      
      setBorrows(response.data || []);
    } catch (error: any) {
      console.error("Error fetching borrows:", error);
      setError(error.message || "Failed to fetch borrow records");
    } finally {
      setLoading(false);
    }
  };

  const handleReturnBook = async (borrowId: number) => {
    try {
      // Navigate to return page with borrow ID
      router.push(`/admin/returns?borrowId=${borrowId}`);
    } catch (error) {
      console.error("Error navigating to return page:", error);
    }
  };

  const handleNewBorrow = () => {
    // Navigate to new borrow page or show modal
    router.push('/admin/borrows/new');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('th-TH');
  };

  const isOverdue = (dueDate: string) => {
    return new Date(dueDate) < new Date();
  };

  const filteredBorrows = borrows.filter(borrow => {
    const userName = borrow.user?.name || borrow.users?.name || '';
    const bookTitle = borrow.book?.title || borrow.books?.title || '';
    
    return userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
           bookTitle.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const getStatusInfo = (status: string) => {
    switch (status) {
      case "BORROWED":
        return { text: "กำลังยืม", color: "bg-blue-100 text-blue-800" };
      case "OVERDUE":
        return { text: "เกินกำหนด", color: "bg-red-100 text-red-800" };
      case "RETURNED":
        return { text: "คืนแล้ว", color: "bg-green-100 text-green-800" };
      default:
        return { text: status, color: "bg-gray-100 text-gray-800" };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Topbar onMenuClick={toggleSidebar} isSidebarOpen={isSidebarOpen} />
        <div className="flex">
          <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
          <main className={`flex-1 p-6 transition-all duration-300 ${
            isSidebarOpen ? 'lg:pl-64' : 'lg:pl-0'
          }`}>
            <div className="w-full max-w-7xl mx-auto px-6">
              <div className="flex justify-center items-center h-64">
                <div className="text-center">
                  <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4 animate-spin" />
                  <p className="text-gray-600">กำลังโหลดข้อมูล...</p>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Topbar onMenuClick={toggleSidebar} isSidebarOpen={isSidebarOpen} />
        <div className="flex">
          <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
          <main className={`flex-1 p-6 transition-all duration-300 ${
            isSidebarOpen ? 'lg:pl-64' : 'lg:pl-0'
          }`}>
            <div className="w-full max-w-7xl mx-auto px-6">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                <p className="text-red-800">{error}</p>
                <Button
                  color="primary"
                  size="sm"
                  className="mt-2"
                  onClick={fetchBorrows}
                >
                  ลองอีกครั้ง
                </Button>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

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
                  <Button
                    color="primary"
                    startContent={<Plus className="w-4 h-4" />}
                    onClick={handleNewBorrow}
                  >
                    ยืมหนังสือ
                  </Button>
                </div>
              </CardBody>
            </Card>

            {/* Borrows Table */}
            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold text-gray-800">รายการยืมหนังสือ</h2>
                <p className="text-sm text-gray-600 mt-1">พบ {filteredBorrows.length} รายการ</p>
              </CardHeader>
              <CardBody>
                {filteredBorrows.length === 0 ? (
                  <div className="text-center py-8">
                    <Book className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">ไม่พบรายการยืมหนังสือ</p>
                  </div>
                ) : (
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
                          const overdue = isOverdue(borrow.dueDate);
                          
                          return (
                            <tr key={borrow.id} className="border-b border-gray-100 hover:bg-gray-50">
                              <td className="py-3 px-4">
                                <div className="flex items-center space-x-3">
                                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                    <User className="w-4 h-4 text-blue-600" />
                                  </div>
                                  <div>
                                    <p className="font-medium">{(borrow.user || borrow.users)?.name}</p>
                                    <p className="text-xs text-gray-500">{(borrow.user || borrow.users)?.email}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                <div className="flex items-center space-x-3">
                                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                                    <Book className="w-4 h-4 text-green-600" />
                                  </div>
                                  <div>
                                    <span className="font-medium">{(borrow.book || borrow.books)?.title}</span>
                                    <p className="text-xs text-gray-500">โดย {(borrow.book || borrow.books)?.author}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                <div className="flex items-center space-x-2">
                                  <Calendar className="w-4 h-4 text-gray-400" />
                                  <span>{formatDate(borrow.borrowDate)}</span>
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                <div className="flex items-center space-x-2">
                                  <Calendar className="w-4 h-4 text-gray-400" />
                                  <span className={overdue && borrow.status !== 'RETURNED' ? 'text-red-600 font-medium' : ''}>
                                    {formatDate(borrow.dueDate)}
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
                                  {borrow.status === 'BORROWED' && (
                                    <Button
                                      size="sm"
                                      variant="flat"
                                      color="success"
                                      startContent={<CheckCircle className="w-4 h-4" />}
                                      onClick={() => handleReturnBook(borrow.id)}
                                    >
                                      คืนหนังสือ
                                    </Button>
                                  )}
                                  {borrow.status === 'OVERDUE' && (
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
                )}
              </CardBody>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}