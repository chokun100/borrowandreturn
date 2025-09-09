"use client";

import { useState, useEffect } from "react";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { ArrowLeft, User, Book, Calendar, CheckCircle, AlertCircle } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import { apiClient } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter, useSearchParams } from "next/navigation";

interface BorrowRecord {
  id: number;
  bookId: number;
  userId: number;
  borrowDate: string;
  dueDate: string;
  returnDate: string | null;
  status: string;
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
}

export default function NewReturnPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [borrowRecord, setBorrowRecord] = useState<BorrowRecord | null>(null);
  const [condition, setCondition] = useState<string>("GOOD");
  const [fineAmount, setFineAmount] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const borrowId = searchParams.get('borrowId');

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  // Fetch borrow data
  useEffect(() => {
    if (borrowId) {
      fetchBorrowData();
    } else {
      setError("ไม่พบรหัสการยืม");
      setLoading(false);
    }
  }, [borrowId]);

  const fetchBorrowData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await apiClient.getBorrowsById(parseInt(borrowId!));
      
      if (response.error) {
        throw new Error(response.error);
      }
      
      setBorrowRecord(response.data);
      
      // Calculate fine if overdue
      if (response.data && new Date(response.data.dueDate) < new Date()) {
        const daysOverdue = Math.ceil((new Date().getTime() - new Date(response.data.dueDate).getTime()) / (1000 * 60 * 60 * 24));
        setFineAmount(daysOverdue * 10); // 10 baht per day
      }
    } catch (error: any) {
      console.error("Error fetching borrow data:", error);
      setError(error.message || "Failed to fetch borrow record");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!borrowRecord) {
      setError("ไม่พบข้อมูลการยืม");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const returnData = {
        borrowId: borrowRecord.id,
        condition: condition,
        fineAmount: fineAmount,
      };

      const response = await apiClient.createReturn(returnData);
      
      if (response.error) {
        throw new Error(response.error);
      }

      // Success - redirect to returns page
      router.push('/admin/returns');
    } catch (error: any) {
      console.error("Error creating return:", error);
      setError(error.message || "Failed to create return record");
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.push('/admin/borrows');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('th-TH');
  };

  const isOverdue = borrowRecord && new Date(borrowRecord.dueDate) < new Date();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Topbar onMenuClick={toggleSidebar} isSidebarOpen={isSidebarOpen} />
        <div className="flex">
          <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
          <main className={`flex-1 p-6 transition-all duration-300 ${
            isSidebarOpen ? 'lg:pl-64' : 'lg:pl-0'
          }`}>
            <div className="w-full max-w-4xl mx-auto px-6">
              <div className="flex justify-center items-center h-64">
                <div className="text-center">
                  <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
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
            <div className="w-full max-w-4xl mx-auto px-6">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                <p className="text-red-800">{error}</p>
                <Button 
                  color="primary" 
                  size="sm" 
                  className="mt-2"
                  onClick={fetchBorrowData}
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

  if (!borrowRecord) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Topbar onMenuClick={toggleSidebar} isSidebarOpen={isSidebarOpen} />
        <div className="flex">
          <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
          <main className={`flex-1 p-6 transition-all duration-300 ${
            isSidebarOpen ? 'lg:pl-64' : 'lg:pl-0'
          }`}>
            <div className="w-full max-w-4xl mx-auto px-6">
              <div className="text-center py-8">
                <Book className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">ไม่พบข้อมูลการยืม</p>
                <Button 
                  color="primary" 
                  size="sm" 
                  className="mt-4"
                  onClick={handleBack}
                >
                  กลับ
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
          <div className="w-full max-w-4xl mx-auto px-6">
            {/* Header */}
            <div className="mb-6">
              <Button
                variant="light"
                startContent={<ArrowLeft className="w-4 h-4" />}
                onClick={handleBack}
                className="mb-4"
              >
                กลับ
              </Button>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">คืนหนังสือ</h1>
              <p className="text-gray-600">บันทึกการคืนหนังสือและประเมินสภาพ</p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <p className="text-red-800">{error}</p>
              </div>
            )}

            {/* Borrow Info */}
            <Card className="mb-6">
              <CardHeader>
                <h2 className="text-xl font-semibold text-gray-800">ข้อมูลการยืม</h2>
              </CardHeader>
              <CardBody>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">ผู้ยืม</label>
                    <div className="flex items-center space-x-2">
                      <User className="w-4 h-4 text-gray-400" />
                      <span>{(borrowRecord.user || borrowRecord.users)?.name} ({(borrowRecord.user || borrowRecord.users)?.email})</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">หนังสือ</label>
                    <div className="flex items-center space-x-2">
                      <Book className="w-4 h-4 text-gray-400" />
                      <span>{(borrowRecord.book || borrowRecord.books)?.title} - {(borrowRecord.book || borrowRecord.books)?.author}</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">วันที่ยืม</label>
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span>{formatDate(borrowRecord.borrowDate)}</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">กำหนดคืน</label>
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span className={isOverdue ? 'text-red-600 font-medium' : ''}>
                        {formatDate(borrowRecord.dueDate)}
                      </span>
                    </div>
                  </div>
                </div>
                {isOverdue && (
                  <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <AlertCircle className="w-4 h-4 text-red-600" />
                      <span className="text-red-800 font-medium">เลยกำหนดคืน</span>
                    </div>
                  </div>
                )}
              </CardBody>
            </Card>

            {/* Return Form */}
            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold text-gray-800">บันทึกการคืน</h2>
              </CardHeader>
              <CardBody>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Condition */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      สภาพหนังสือ *
                    </label>
                    <div className="relative">
                      <select
                        value={condition}
                        onChange={(e) => setCondition(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      >
                        <option value="GOOD">ดีมาก</option>
                        <option value="FAIR">ดี</option>
                        <option value="DAMAGED">พอใช้</option>
                        <option value="LOST">สูญหาย</option>
                      </select>
                    </div>
                  </div>

                  {/* Fine Amount */}
                  {fineAmount > 0 && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        ค่าปรับ (บาท)
                      </label>
                      <Input
                        type="number"
                        value={fineAmount.toString()}
                        onChange={(e) => setFineAmount(parseInt(e.target.value) || 0)}
                        className="w-full"
                        startContent={<span className="text-gray-500">฿</span>}
                        isReadOnly={false}
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        ค่าปรับสำหรับการคืนล่าช้า {Math.ceil((new Date().getTime() - new Date(borrowRecord.dueDate).getTime()) / (1000 * 60 * 60 * 24))} วัน
                      </p>
                    </div>
                  )}

                  {/* Submit Button */}
                  <div className="flex justify-end space-x-4 pt-4">
                    <Button
                      type="button"
                      variant="bordered"
                      onClick={handleBack}
                    >
                      ยกเลิก
                    </Button>
                    <Button
                      type="submit"
                      color="primary"
                      isLoading={loading}
                      startContent={<CheckCircle className="w-4 h-4" />}
                    >
                      {loading ? "กำลังบันทึก..." : "บันทึกการคืน"}
                    </Button>
                  </div>
                </form>
              </CardBody>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}