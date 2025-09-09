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

interface ReturnRecord {
  id: number;
  borrowId: number;
  userId: number;
  bookId: number;
  returnDate: string;
  condition: string;
  fineAmount: number;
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
  borrow?: {
    borrowDate: string;
    dueDate: string;
    returnDate: string | null;
  };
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
        return 'ดีมาก';
      case 'FAIR':
        return 'ดี';
      case 'DAMAGED':
        return 'พอใช้';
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

  const filteredReturns = returns.filter(returnItem => {
    const userName = returnItem.user?.name || returnItem.users?.name || '';
    const bookTitle = returnItem.book?.title || returnItem.books?.title || '';
    
    return userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
           bookTitle.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const getStatusInfo = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return { text: "คืนแล้ว", color: "bg-green-100 text-green-800", icon: CheckCircle };
      case "PENDING":
        return { text: "รอดำเนินการ", color: "bg-blue-100 text-blue-800", icon: Clock };
      default:
        return { text: status, color: "bg-gray-100 text-gray-800", icon: CheckCircle };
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
                                  <p className="font-medium">{(returnItem.user || returnItem.users)?.name}</p>
                                  <p className="text-xs text-gray-500">{(returnItem.user || returnItem.users)?.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center space-x-3">
                                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                                  <Book className="w-4 h-4 text-green-600" />
                                </div>
                                <div>
                                  <span className="font-medium">{(returnItem.book || returnItem.books)?.title}</span>
                                  <p className="text-xs text-gray-500">โดย {(returnItem.book || returnItem.books)?.author}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center space-x-2">
                                <Calendar className="w-4 h-4 text-gray-400" />
                                <span>{formatDate(returnItem.borrow?.borrowDate || '')}</span>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center space-x-2">
                                <Calendar className="w-4 h-4 text-gray-400" />
                                <span>{formatDate(returnItem.returnDate)}</span>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getConditionColor(returnItem.condition)}`}>
                                {getConditionText(returnItem.condition)}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center space-x-2">
                                <StatusIcon className="w-4 h-4" />
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}>
                                  {statusInfo.text}
                                </span>
                                {returnItem.fineAmount > 0 && (
                                  <span className="text-xs text-red-600">
                                    (ค่าปรับ {returnItem.fineAmount} บาท)
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex space-x-2">
                                {returnItem.status === 'PENDING' && (
                                  <Button
                                    size="sm"
                                    variant="flat"
                                    color="success"
                                    startContent={<CheckCircle className="w-4 h-4" />}
                                    onClick={() => handleConfirmReturn(returnItem.id)}
                                  >
                                    ยืนยันคืน
                                  </Button>
                                )}
                                {returnItem.fineAmount > 0 && returnItem.status === 'PENDING' && (
                                  <Button
                                    size="sm"
                                    variant="flat"
                                    color="warning"
                                    onClick={() => handlePayFine(returnItem.id)}
                                  >
                                    ชำระค่าปรับ
                                  </Button>
                                )}
                                {returnItem.status === 'COMPLETED' && (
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