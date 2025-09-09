"use client";

import { useState, useEffect } from "react";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { ArrowLeft, User, Book, Calendar } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import { apiClient } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";

interface Book {
  id: number;
  title: string;
  author: string;
  available: number;
  category: string;
}

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

export default function NewBorrowPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [books, setBooks] = useState<Book[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [selectedBook, setSelectedBook] = useState<string>("");
  const [selectedUser, setSelectedUser] = useState<string>("");
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const router = useRouter();

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  // Fetch books and users data
  useEffect(() => {
    fetchBooksAndUsers();
  }, []);

  const fetchBooksAndUsers = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch books
      const booksResponse = await apiClient.getBooks();
      if (booksResponse.error) {
        throw new Error(booksResponse.error);
      }
      setBooks(booksResponse.data?.filter((book: Book) => book.available > 0) || []);

      // Fetch users
      const usersResponse = await apiClient.getUsers();
      if (usersResponse.error) {
        throw new Error(usersResponse.error);
      }
      setUsers(usersResponse.data || []);
    } catch (error: any) {
      console.error("Error fetching data:", error);
      setError(error.message || "Failed to fetch books and users");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedBook || !selectedUser || !dueDate) {
      setError("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const borrowData = {
        bookId: parseInt(selectedBook),
        userId: parseInt(selectedUser),
        dueDate: dueDate.toISOString(),
      };

      const response = await apiClient.createBorrow(borrowData);
      
      if (response.error) {
        throw new Error(response.error);
      }

      // Success - redirect to borrows page
      router.push('/admin/borrows');
    } catch (error: any) {
      console.error("Error creating borrow:", error);
      setError(error.message || "Failed to create borrow record");
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.push('/admin/borrows');
  };

  // Set default due date (14 days from now)
  useEffect(() => {
    const defaultDueDate = new Date();
    defaultDueDate.setDate(defaultDueDate.getDate() + 14);
    setDueDate(defaultDueDate);
  }, []);

  if (loading && books.length === 0 && users.length === 0) {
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
              <h1 className="text-3xl font-bold text-gray-800 mb-2">สร้างรายการยืมหนังสือ</h1>
              <p className="text-gray-600">กรอกข้อมูลเพื่อสร้างรายการยืมหนังสือใหม่</p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <p className="text-red-800">{error}</p>
              </div>
            )}

            {/* Borrow Form */}
            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold text-gray-800">ข้อมูลการยืม</h2>
              </CardHeader>
              <CardBody>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* User Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      ผู้ยืมหนังสือ *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                      <select
                        value={selectedUser}
                        onChange={(e) => setSelectedUser(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      >
                        <option value="">เลือกผู้ยืม</option>
                        {users.map((user) => (
                          <option key={user.id} value={user.id}>
                            {user.name} ({user.email})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Book Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      หนังสือที่ต้องการยืม *
                    </label>
                    <div className="relative">
                      <Book className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                      <select
                        value={selectedBook}
                        onChange={(e) => setSelectedBook(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      >
                        <option value="">เลือกหนังสือ</option>
                        {books.map((book) => (
                          <option key={book.id} value={book.id}>
                            {book.title} - {book.author} (มีอยู่ {book.available} เล่ม)
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Due Date */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      กำหนดวันคืน *
                    </label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                      <input
                        type="date"
                        value={dueDate ? dueDate.toISOString().split('T')[0] : ''}
                        onChange={(e) => setDueDate(new Date(e.target.value))}
                        min={new Date().toISOString().split('T')[0]}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </div>
                  </div>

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
                      isDisabled={!selectedBook || !selectedUser || !dueDate}
                    >
                      {loading ? "กำลังสร้าง..." : "สร้างรายการยืม"}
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