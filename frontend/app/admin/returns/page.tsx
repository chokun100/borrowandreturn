"use client";

import { useState, useEffect } from "react";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { CheckCircle, Search, User, Book, Calendar, Clock, AlertCircle } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import { apiClient } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";

interface User {
  id: number;
  name: string;
  email: string;
}

interface Book {
  id: number;
  title: string;
  author: string;
}

interface ReturnRecord {
  id: number;
  borrowId: number;
  userId: number;
  bookId: number;
  returnDate: string;
  condition: string;
  fineAmount: number;
  status: string;
  book?: Book;
  user?: User;
  books?: Book;
  users?: User;
  borrow?: {
    borrowDate: string;
    dueDate: string;
    returnDate: string | null;
  };
}

interface BorrowRecord {
  id: number;
  bookId: number;
  userId: number;
  borrowDate: string;
  dueDate: string;
  returnDate: string | null;
  status: string;
  book?: Book;
  user?: User;
  books?: Book;
  users?: User;
}

export default function ReturnManagement() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [returns, setReturns] = useState<ReturnRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const router = useRouter();

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  // Fetch return data from API
  useEffect(() => {
    fetchReturns();
  }, []);

  const fetchReturns = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.getReturns();
      
      if (response.error) {
        throw new Error(response.error);
      }
      
      setReturns(response.data || []);
    } catch (error: any) {
      console.error("Error fetching returns:", error);
      setError(error.message || "Failed to fetch return records");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReturn = async (returnId: number) => {
    try {
      // Update return status to completed
      const response = await apiClient.updateReturn(returnId, { status: 'COMPLETED' });
      
      if (response.error) {
        throw new Error(response.error);
      }
      
      // Refresh the data
      fetchReturns();
    } catch (error: any) {
      console.error("Error confirming return:", error);
      setError(error.message || "Failed to confirm return");
    }
  };

  const handlePayFine = async (returnId: number) => {
    try {
      // Mark fine as paid
      const response = await apiClient.updateReturn(returnId, { status: 'COMPLETED' });
      
      if (response.error) {
        throw new Error(response.error);
      }
      
      // Refresh the data
      fetchReturns();
    } catch (error: any) {
      console.error("Error paying fine:", error);
      setError(error.message || "Failed to process fine payment");
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('th-TH');
  };

  const getConditionText = (condition: string) => {
    switch (condition) {
      case 'GOOD':
        return 'สภาพดีมาก';
      case 'FAIR':
        return 'สภาพดี';
      case 'DAMAGED':
        return 'สภาพพอใช้';
      case 'LOST':
        return 'สูญหาย';
      default:
        return condition;
    }
  };

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case 'GOOD':
        return 'bg-green-100 text-green-800';
      case 'FAIR':
        return 'bg-blue-100 text-blue-800';
      case 'DAMAGED':
        return 'bg-yellow-100 text-yellow-800';
      case 'LOST':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getConditionDescription = (condition: string) => {
    switch (condition) {
      case 'GOOD':
        return 'หนังสืออยู่ในสภาพดีมาก ไม่มีรอยเปื้อนหรือชำรุด';
      case 'FAIR':
        return 'หนังสืออยู่ในสภาพดี มีรอยเล็กน้อย';
      case 'DAMAGED':
        return 'หนังสืออยู่ในสภาพพอใช้ มีรอยเปื้อนหรือชำรุดบ้าง';
      case 'LOST':
        return 'หนังสือสูญหาย ต้องชดใช้ตามระเบียบ';
      default:
        return 'ไม่มีข้อมูลสภาพหนังสือ';
    }
  };

  const filteredReturns = returns.filter(returnItem => {
    const userName = returnItem.user?.name || returnItem.users?.name || '';
    const bookTitle = returnItem.book?.title || returnItem.books?.title || '';
    
    return userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
           bookTitle.toLowerCase().includes(searchTerm.toLowerCase());
  });

  // Get all borrow records to show complete history
  const [borrows, setBorrows] = useState<BorrowRecord[]>([]);
  const [showOnlyReturned, setShowOnlyReturned] = useState(false);

  // Fetch both returns and borrows for complete history
  useEffect(() => {
    fetchReturns();
    fetchBorrows();
  }, []);

  const fetchBorrows = async () => {
    try {
      const response = await apiClient.getBorrows();
      if (response.error) {
        throw new Error(response.error);
      }
      setBorrows(response.data || []);
    } catch (error: any) {
      console.error("Error fetching borrows:", error);
    }
  };

  // Combine and sort all records by date
  const getAllHistory = () => {
    const history: Array<{
      id: string;
      type: 'borrow' | 'return';
      date: string;
      user?: User;
      book?: Book;
      status: string;
      condition?: string;
      fineAmount?: number;
      borrowDate?: string;
      dueDate?: string;
      isOverdue?: boolean;
      originalData: ReturnRecord | BorrowRecord;
    }> = [];
    
    // Add return records
    filteredReturns.forEach(returnItem => {
      history.push({
        id: `return-${returnItem.id}`,
        type: 'return',
        date: returnItem.returnDate,
        user: returnItem.user || returnItem.users,
        book: returnItem.book || returnItem.books,
        status: returnItem.status,
        condition: returnItem.condition,
        fineAmount: returnItem.fineAmount,
        borrowDate: returnItem.borrow?.borrowDate,
        dueDate: returnItem.borrow?.dueDate,
        originalData: returnItem
      });
    });

    // Add borrow records that don't have returns (currently borrowed)
    if (!showOnlyReturned) {
      const returnedBorrowIds = new Set(filteredReturns.map(r => r.borrowId));
      const activeBorrows = borrows.filter(borrow =>
        !returnedBorrowIds.has(borrow.id) &&
        (borrow.user?.name || borrow.users?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (borrow.book?.title || borrow.books?.title || '').toLowerCase().includes(searchTerm.toLowerCase())
      );

      activeBorrows.forEach(borrow => {
        history.push({
          id: `borrow-${borrow.id}`,
          type: 'borrow',
          date: borrow.borrowDate,
          user: borrow.user || borrow.users,
          book: borrow.book || borrow.books,
          status: borrow.status,
          dueDate: borrow.dueDate,
          isOverdue: new Date(borrow.dueDate) < new Date() && borrow.status !== 'RETURNED',
          originalData: borrow
        });
      });
    }

    // Sort by date (newest first)
    return history.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };

  const history = getAllHistory();

  const getStatusInfo = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return {
          text: "คืนแล้ว",
          color: "bg-green-100 text-green-800",
          icon: CheckCircle,
          description: "หนังสือถูกคืนเรียบร้อยแล้ว"
        };
      case "PENDING":
        return {
          text: "รอดำเนินการ",
          color: "bg-blue-100 text-blue-800",
          icon: Clock,
          description: "กำลังรอการยืนยันการคืน"
        };
      case "BORROWED":
        return {
          text: "กำลังยืม",
          color: "bg-blue-100 text-blue-800",
          icon: Book,
          description: "หนังสือยังอยู่ในการยืม"
        };
      case "OVERDUE":
        return {
          text: "เกินกำหนด",
          color: "bg-red-100 text-red-800",
          icon: AlertCircle,
          description: "เลยกำหนดคืนหนังสือ"
        };
      case "RETURNED":
        return {
          text: "คืนแล้ว",
          color: "bg-green-100 text-green-800",
          icon: CheckCircle,
          description: "หนังสือถูกคืนเรียบร้อยแล้ว"
        };
      default:
        return {
          text: status,
          color: "bg-gray-100 text-gray-800",
          icon: CheckCircle,
          description: "สถานะ: " + status
        };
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
                  onClick={fetchReturns}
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
              <h1 className="text-3xl font-bold text-gray-800 mb-2">ประวัติการยืมคืนทั้งหมด</h1>
              <p className="text-gray-600">ดูประวัติการยืมและคืนหนังสือทั้งหมดในระบบ</p>
            </div>

            {/* Search and Filter */}
            <Card className="mb-6">
              <CardBody>
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                  <div className="flex-1 max-w-md">
                    <Input
                      placeholder="ค้นหาประวัติการยืมคืน..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      startContent={<Search className="w-4 h-4 text-gray-400" />}
                    />
                  </div>
                  <div className="flex items-center space-x-4">
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={showOnlyReturned}
                        onChange={(e) => setShowOnlyReturned(e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">แสดงเฉพาะรายการที่คืนแล้ว</span>
                    </label>
                  </div>
                </div>
              </CardBody>
            </Card>

            {/* History Table */}
            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold text-gray-800">ประวัติการยืมคืน</h2>
                <p className="text-sm text-gray-600 mt-1">พบ {history.length} รายการ</p>
              </CardHeader>
              <CardBody>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">ผู้ใช้</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">หนังสือ</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">ประเภท</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">วันที่</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">รายละเอียด</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">สถานะ</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-800">การจัดการ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="text-center py-8">
                            <Book className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-500">ไม่พบประวัติการยืมคืน</p>
                          </td>
                        </tr>
                      ) : (
                        history.map((item) => {
                          const isReturn = item.type === 'return';
                          const statusInfo = getStatusInfo(item.status);
                          const StatusIcon = statusInfo.icon;
                          
                          return (
                            <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                              <td className="py-3 px-4">
                                <div className="flex items-center space-x-3">
                                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                    <User className="w-4 h-4 text-blue-600" />
                                  </div>
                                  <div>
                                    <p className="font-medium">{item.user?.name}</p>
                                    <p className="text-xs text-gray-500">{item.user?.email}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                <div className="flex items-center space-x-3">
                                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                                    <Book className="w-4 h-4 text-green-600" />
                                  </div>
                                  <div>
                                    <span className="font-medium">{item.book?.title}</span>
                                    <p className="text-xs text-gray-500">โดย {item.book?.author}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                <div className="flex items-center space-x-2">
                                  {isReturn ? (
                                    <CheckCircle className="w-4 h-4 text-green-600" />
                                  ) : (
                                    <Book className="w-4 h-4 text-blue-600" />
                                  )}
                                  <span className={`text-sm font-medium ${isReturn ? 'text-green-600' : 'text-blue-600'}`}>
                                    {isReturn ? 'คืน' : 'ยืม'}
                                  </span>
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                <div className="flex items-center space-x-2">
                                  <Calendar className="w-4 h-4 text-gray-400" />
                                  <span>{formatDate(item.date)}</span>
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                {isReturn ? (
                                  <div className="space-y-1">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${item.condition ? getConditionColor(item.condition) : 'bg-gray-100 text-gray-800'}`}>
                                      {item.condition ? getConditionText(item.condition) : '-'}
                                    </span>
                                    <div className="text-xs text-gray-500">
                                      ยืม: {formatDate(item.borrowDate || '')}
                                    </div>
                                    <div className="text-xs text-gray-500">
                                      กำหนด: {formatDate(item.dueDate || '')}
                                    </div>
                                  </div>
                                ) : (
                                  <div className="space-y-1">
                                    <div className="text-xs text-gray-500">
                                      กำหนด: {item.dueDate ? formatDate(item.dueDate) : '-'}
                                    </div>
                                    {item.isOverdue && (
                                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                        เลยกำหนด
                                      </span>
                                    )}
                                  </div>
                                )}
                              </td>
                              <td className="py-3 px-4">
                                <div className="flex flex-col space-y-2">
                                  <div className="flex items-center space-x-2">
                                    <StatusIcon className="w-4 h-4" />
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}>
                                      {statusInfo.text}
                                    </span>
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    {statusInfo.description}
                                  </div>
                                  {isReturn && item.fineAmount && item.fineAmount > 0 && (
                                    <div className="text-xs text-red-600 font-medium">
                                      💰 มีค่าปรับ {item.fineAmount} บาท
                                    </div>
                                  )}
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                <div className="flex space-x-2">
                                  {!isReturn && item.status === 'BORROWED' && (
                                    <Button
                                      size="sm"
                                      variant="flat"
                                      color="success"
                                      startContent={<CheckCircle className="w-4 h-4" />}
                                      onClick={() => router.push(`/admin/returns/new?borrowId=${item.originalData.id}`)}
                                    >
                                      คืนหนังสือ
                                    </Button>
                                  )}
                                  {isReturn && item.status === 'PENDING' && (
                                    <>
                                      <Button
                                        size="sm"
                                        variant="flat"
                                        color="success"
                                        startContent={<CheckCircle className="w-4 h-4" />}
                                        onClick={() => handleConfirmReturn(item.originalData.id)}
                                      >
                                        ยืนยัน
                                      </Button>
                                      {item.fineAmount && item.fineAmount > 0 && (
                                        <Button
                                          size="sm"
                                          variant="flat"
                                          color="warning"
                                          onClick={() => handlePayFine(item.originalData.id)}
                                        >
                                          ชำระค่าปรับ
                                        </Button>
                                      )}
                                    </>
                                  )}
                                  <Button size="sm" variant="light">
                                    ดูรายละเอียด
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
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