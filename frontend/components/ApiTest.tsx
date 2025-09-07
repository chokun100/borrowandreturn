'use client';

import { useState } from 'react';
import { Button } from '@heroui/button';
import { Card, CardBody, CardHeader } from '@heroui/card';
import { apiClient } from '@/lib/api';

export default function ApiTest() {
  const [greetResult, setGreetResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [name, setName] = useState('');

  const testGreetApi = async () => {
    setIsLoading(true);
    try {
      const response = await apiClient.greet(name || undefined);
      if (response.data) {
        setGreetResult(`สำเร็จ: ${response.data.message} (เวลา: ${response.data.timestamp})`);
      } else {
        setGreetResult(`ข้อผิดพลาด: ${response.error}`);
      }
    } catch (error) {
      setGreetResult(`เกิดข้อผิดพลาด: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="max-w-md mx-auto mt-8">
      <CardHeader className="flex flex-col gap-1">
        <h3 className="text-lg font-semibold">ทดสอบการเชื่อมต่อ API</h3>
        <p className="text-sm text-gray-600">ทดสอบ endpoint /greet ที่เพิ่มเข้ามา</p>
      </CardHeader>
      <CardBody className="space-y-4">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="กรอกชื่อ (optional)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <Button 
            color="primary" 
            onPress={testGreetApi}
            isLoading={isLoading}
          >
            ทดสอบ API
          </Button>
        </div>
        
        {greetResult && (
          <div className={`p-3 rounded-md ${
            greetResult.includes('สำเร็จ') 
              ? 'bg-green-100 text-green-800 border border-green-200' 
              : 'bg-red-100 text-red-800 border border-red-200'
          }`}>
            <p className="text-sm">{greetResult}</p>
          </div>
        )}

        <div className="text-xs text-gray-500 space-y-1">
          <p><strong>Endpoint:</strong> GET /api/auth/greet</p>
          <p><strong>Parameter:</strong> name (optional)</p>
          <p><strong>Base URL:</strong> {process.env.NEXT_PUBLIC_API_URL}</p>
        </div>
      </CardBody>
    </Card>
  );
}