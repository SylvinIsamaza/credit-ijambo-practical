

 interface VerifyOtpRequest {
  code: string;
  type: string;
}

 interface Device {
  id: string;
  name: string;
  userAgent: string;
  ipAddress: string;
  isVerified: boolean;
  lastUsed: string;
  createdAt: string;
  platform?: string;
}

 interface Session {
  id: string;
  deviceName: string;
  ipAddress: string;
  userAgent: string;
  isActive: boolean;
  lastUsed: string;
  createdAt: string;
}