import { AdminService } from '../services/admin.service';

export class StartupService {
  static async initialize() {
    console.log('🚀 Initializing system...');
    
    try {
      await AdminService.createDefaultAdmin();
      
      console.log('✅ System initialization completed');
    } catch (error) {
      console.error('❌ System initialization failed:', error);
      throw error;
    }
  }
}