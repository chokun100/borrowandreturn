export type SiteConfig = typeof siteConfig;

export const siteConfig = {
  name: "Borrow and Return",
  description: "ระบบยืมคืนอุปกรณ์",
  links: {
    github: "https://github.com/heroui-inc/heroui",
  },
};

// API Configuration
export const apiConfig = {
  baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3012',
  endpoints: {
    auth: {
      login: '/api/auth/login',
      register: '/api/auth/register',
      greet: '/api/auth/greet',
    },
    users: '/api/users',
    books: '/api/books',
    borrows: '/api/borrows',
    returns: '/api/returns',
  }
};
