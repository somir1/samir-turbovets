import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  index() {
    return {
      name: 'TurboVets Task API (dev)',
      version: '0.1.0',
      endpoints: [
        { method: 'GET', path: '/api' },
        { method: 'GET', path: '/api/tasks' },
        { method: 'POST', path: '/api/tasks' },
        { method: 'PUT', path: '/api/tasks/:id' },
        { method: 'DELETE', path: '/api/tasks/:id' },
        // future:
        // { method: 'GET',  path: '/api/audit-log' },
        // { method: 'POST', path: '/api/auth/login' },
        // { method: 'GET',  path: '/api/auth/me' },
      ],
    };
  }
}
