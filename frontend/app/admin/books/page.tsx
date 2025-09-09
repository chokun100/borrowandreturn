"use client";

import { useState, useEffect } from "react";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { Alert } from "@heroui/alert";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter
} from "@heroui/modal";
import { Book, Search, Plus, Edit, Trash2, BookOpen } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import { apiClient } from "@/lib/api";

interface BookData {
  id: number;
  title: string;
  author: string;
  category: string;
  status: string;
  totalCopies: number;
  available: number;
  description?: string;
  isbn?: string;
  createdAt: string;
}

export default function ManageBooks() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [books, setBooks] = useState<BookData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState<"success" | "danger" | "warning">("success");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<BookData | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmData, setConfirmData] = useState<{bookId: number, bookTitle: string} | null>(null);
  
  const [newBook, setNewBook] = useState({
    title: "",
    author: "",
    category: "",
    description: "",
    isbn: "",
    totalCopies: 1
  });

  // Auto-dismiss alert (toast-like behavior)
  const showToastAlert = (message: string, type: "success" | "danger" | "warning") => {
    setAlertMessage(message);
    setAlertType(type);
    setShowAlert(true);
    
    // Auto-dismiss after 3 seconds
    setTimeout(() => {
      setShowAlert(false);
    }, 3000);
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const fetchBooks = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.getBooks();
      if (response.data && !response.error) {
        setBooks(response.data);
      }
    } catch (error) {
      console.error('Error fetching books:', error);
      showToastAlert("เกิดข้อผิดพลาด: ไม่สามารถโหลดข้อมูลหนังสือได้", "danger");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const filteredBooks = books.filter(book =>
    book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    book.author.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateBook = () => {
    setIsCreateModalOpen(true);
  };

  const handleCreateBookSubmit = async () => {
    if (!newBook.title || !newBook.author || !newBook.category) {
      showToastAlert("กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน", "warning");
      return;
    }

    try {
      const response = await apiClient.createBook({
        title: newBook.title,
        author: newBook.author,
        category: newBook.category,
        description: newBook.description,
        isbn: newBook.isbn,
        totalCopies: newBook.totalCopies,
        available: newBook.totalCopies,
        status: "AVAILABLE"
      });

      if (response.error) {
        throw new Error(response.error);
      }

      showToastAlert(`สร้างหนังสือ "${newBook.title}" สำเร็จ`, "success");
      setIsCreateModalOpen(false);
      setNewBook({
        title: "",
        author: "",
        category: "",
        description: "",
        isbn: "",
        totalCopies: 1
      });
      
      // Refresh book list
      fetchBooks();
    } catch (error: any) {
      console.error('Error creating book:', error);
      showToastAlert(`สร้างหนังสือไม่สำเร็จ: ${error.message || "ไม่สามารถสร้างหนังสือได้"}`, "danger");
    }
  };

  const handleEditBook = (book: BookData) => {
    setEditingBook(book);
    setNewBook({
      title: book.title,
      author: book.author,
      category: book.category,
      description: book.description || "",
      isbn: book.isbn || "",
      totalCopies: book.totalCopies
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateBook = async () => {
    if (!editingBook || !newBook.title || !newBook.author || !newBook.category) {
      showToastAlert("กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน", "warning");
      return;
    }

    try {
      const updateData = {
        title: newBook.title,
        author: newBook.author,
        category: newBook.category,
        description: newBook.description,
        isbn: newBook.isbn,
        totalCopies: newBook.totalCopies,
        // คำนวณ available ใหม่ตามสัดส่วนเดิม
        available: Math.round((editingBook.available / editingBook.totalCopies) * newBook.totalCopies)
      };

      const response = await apiClient.updateBook(editingBook.id, updateData);

      if (response.error) {
        throw new Error(response.error);
      }

      showToastAlert(`อัปเดตหนังสือ "${newBook.title}" สำเร็จ`, "success");
      setIsEditModalOpen(false);
      setEditingBook(null);
      setNewBook({
        title: "",
        author: "",
        category: "",
        description: "",
        isbn: "",
        totalCopies: 1
      });
      
      // Refresh book list
      fetchBooks();
    } catch (error: any) {
      console.error('Error updating book:', error);
      showToastAlert(`อัปเดตหนังสือไม่สำเร็จ: ${error.message || "ไม่สามารถอัปเดตหนังสือได้"}`, "danger");
    }
  };

  const handleDeleteBook = (bookId: number, bookTitle: string) => {
    setConfirmData({bookId, bookTitle});
    setShowConfirmModal(true);
  };

  const confirmDeleteBook = async () => {
    if (!confirmData) return;

    try {
      const response = await apiClient.deleteBook(confirmData.bookId);
      
      if (response.error) {
        throw new Error(response.error);
      }

      showToastAlert(`ลบหนังสือ "${confirmData.bookTitle}" สำเร็จ`, "success");

      // Refresh book list
      fetchBooks();
    } catch (error: any) {
      console.error('Error deleting book:', error);
      showToastAlert(`ลบหนังสือไม่สำเร็จ: ${error.message || "ไม่สามารถลบหนังสือได้"}`, "danger");
    } finally {
      setShowConfirmModal(false);
      setConfirmData(null);
    }
  };

  const cancelDeleteBook = () => {
    setShowConfirmModal(false);
    setConfirmData(null);
  };

  const cancelModal = () => {
    setIsCreateModalOpen(false);
    setIsEditModalOpen(false);
    setEditingBook(null);
    setNewBook({
      title: "",
      author: "",
      category: "",
      description: "",
      isbn: "",
      totalCopies: 1
    });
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
                  <Button color="primary" startContent={<Plus className="w-4 h-4" />} onClick={handleCreateBook}>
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
                              book.status === 'AVAILABLE'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {book.status === 'AVAILABLE' ? 'พร้อมให้ยืม' : 'ไม่พร้อมให้ยืม'}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`text-sm ${
                              book.available === book.totalCopies
                                ? 'text-green-600 font-medium'
                                : 'text-gray-600'
                            }`}>
                              {book.totalCopies - book.available}/{book.totalCopies}
                              {book.available === book.totalCopies && (
                                <span className="ml-1 text-xs text-green-500">(ยังไม่ถูกยืม)</span>
                              )}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex space-x-2">
                              <Button
                                isIconOnly
                                size="sm"
                                variant="light"
                                onClick={() => handleEditBook(book)}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                isIconOnly
                                size="sm"
                                variant="light"
                                color="danger"
                                onClick={() => handleDeleteBook(book.id, book.title)}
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

      {/* Alert */}
      {showAlert && (
        <div className="fixed top-4 right-4 z-70">
          <Alert
            variant="flat"
            color={alertType}
            onClose={() => setShowAlert(false)}
            className="max-w-md"
          >
            {alertMessage}
          </Alert>
        </div>
      )}

      {/* Create Book Modal */}
      <Modal isOpen={isCreateModalOpen} onClose={cancelModal}>
        <ModalContent>
          <ModalHeader className="flex flex-col gap-1">สร้างหนังสือใหม่</ModalHeader>
          <ModalBody>
            <div className="space-y-4">
              <Input
                label="ชื่อหนังสือ"
                placeholder="กรอกชื่อหนังสือ"
                value={newBook.title}
                onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
              />
              <Input
                label="ผู้แต่ง"
                placeholder="กรอกชื่อผู้แต่ง"
                value={newBook.author}
                onChange={(e) => setNewBook({ ...newBook, author: e.target.value })}
              />
              <Input
                label="หมวดหมู่"
                placeholder="กรอกหมวดหมู่"
                value={newBook.category}
                onChange={(e) => setNewBook({ ...newBook, category: e.target.value })}
              />
              <Input
                label="ISBN"
                placeholder="กรอก ISBN (ถ้ามี)"
                value={newBook.isbn}
                onChange={(e) => setNewBook({ ...newBook, isbn: e.target.value })}
              />
              <Input
                label="จำนวนเล่ม"
                placeholder="กรอกจำนวนเล่ม"
                type="number"
                value={newBook.totalCopies.toString()}
                onChange={(e) => setNewBook({ ...newBook, totalCopies: parseInt(e.target.value) || 1 })}
                min="1"
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  คำอธิบาย
                </label>
                <textarea
                  className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="กรอกคำอธิบาย (ถ้ามี)"
                  value={newBook.description}
                  onChange={(e) => setNewBook({ ...newBook, description: e.target.value })}
                  rows={3}
                />
              </div>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button variant="light" onClick={cancelModal}>
              ยกเลิก
            </Button>
            <Button color="primary" onClick={handleCreateBookSubmit}>
              สร้างหนังสือ
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Edit Book Modal */}
      <Modal isOpen={isEditModalOpen} onClose={cancelModal}>
        <ModalContent>
          <ModalHeader className="flex flex-col gap-1">แก้ไขหนังสือ</ModalHeader>
          <ModalBody>
            <div className="space-y-4">
              <Input
                label="ชื่อหนังสือ"
                placeholder="กรอกชื่อหนังสือ"
                value={newBook.title}
                onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
              />
              <Input
                label="ผู้แต่ง"
                placeholder="กรอกชื่อผู้แต่ง"
                value={newBook.author}
                onChange={(e) => setNewBook({ ...newBook, author: e.target.value })}
              />
              <Input
                label="หมวดหมู่"
                placeholder="กรอกหมวดหมู่"
                value={newBook.category}
                onChange={(e) => setNewBook({ ...newBook, category: e.target.value })}
              />
              <Input
                label="ISBN"
                placeholder="กรอก ISBN (ถ้ามี)"
                value={newBook.isbn}
                onChange={(e) => setNewBook({ ...newBook, isbn: e.target.value })}
              />
              <Input
                label="จำนวนเล่ม"
                placeholder="กรอกจำนวนเล่ม"
                type="number"
                value={newBook.totalCopies.toString()}
                onChange={(e) => setNewBook({ ...newBook, totalCopies: parseInt(e.target.value) || 1 })}
                min="1"
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  คำอธิบาย
                </label>
                <textarea
                  className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="กรอกคำอธิบาย (ถ้ามี)"
                  value={newBook.description}
                  onChange={(e) => setNewBook({ ...newBook, description: e.target.value })}
                  rows={3}
                />
              </div>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button variant="light" onClick={cancelModal}>
              ยกเลิก
            </Button>
            <Button color="primary" onClick={handleUpdateBook}>
              บันทึกการเปลี่ยนแปลง
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={showConfirmModal} onClose={cancelDeleteBook}>
        <ModalContent>
          <ModalHeader className="flex flex-col gap-1">ยืนยันการลบหนังสือ</ModalHeader>
          <ModalBody>
            <div className="space-y-4">
              <p className="text-gray-700">
                คุณแน่ใจว่าต้องการลบหนังสือ "<span className="font-semibold">{confirmData?.bookTitle}</span>" ใช่หรือไม่?
              </p>
              <p className="text-sm text-red-600">
                ⚠️ การกระทำนี้ไม่สามารถยกเลิกได้
              </p>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button variant="light" onClick={cancelDeleteBook}>
              ยกเลิก
            </Button>
            <Button color="danger" onClick={confirmDeleteBook}>
              ลบหนังสือ
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
}