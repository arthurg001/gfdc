export interface Car {
  id: string;
  model: string;
  brand: string;
  category: 'Hatch' | 'Sedan' | 'SUV';
  pricePerDay: number;
  image: string;
  transmission: 'Manual' | 'Automático';
  seats: number;
  fuel: 'Flex' | 'Gasolina' | 'Elétrico';
  features: string[];
}

export interface User {
  email: string;
  name: string;
}

export interface Reservation {
  id: string;
  carId: string;
  userEmail: string;
  startDate: string;
  endDate: string;
  totalPrice: number;
  status: 'confirmed' | 'completed' | 'cancelled';
  paymentMethod: 'credit_card' | 'pix';
  timestamp: number;
}

export type ViewState = 
  | { name: 'HOME' }
  | { name: 'SEARCH'; category?: string }
  | { name: 'DETAILS'; carId: string }
  | { name: 'LOGIN' }
  | { name: 'REGISTER' }
  | { name: 'CHECKOUT'; carId: string }
  | { name: 'HISTORY' };
