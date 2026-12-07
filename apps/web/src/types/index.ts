// Shared frontend types
export interface User {
  id: string;
  name: string;
  email?: string;
  role: string;
  permissions: string[];
}

export interface Student {
  id: string;
  admission_no: string;
  first_name: string;
  last_name: string;
  class?: string;
  stream?: string;
  status: string;
}
