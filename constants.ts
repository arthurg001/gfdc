import { Car } from './types';

export const MOCK_CARS: Car[] = [
  {
    id: '1',
    brand: 'Volkswagen',
    model: 'Polo Track',
    category: 'Hatch',
    pricePerDay: 1,
    image: 'https://cdn.motor1.com/images/mgl/Ak29KP/523:0:3104:2326/volkswagen-polo-track-2023-teste.webp',
    transmission: 'Manual',
    seats: 5,
    fuel: 'Flex',
    features: ['Ar-condicionado', 'Direção elétrica', 'Vidros elétricos', 'Bluetooth']
  },
  {
    id: '2',
    brand: 'Chevrolet',
    model: 'Onix Plus',
    category: 'Sedan',
    pricePerDay: 1,
    image: 'https://cdn.motor1.com/images/mgl/xqowy2/s1/chevrolet-onix-plus-premier-2023-vs.-hyundai-hb20s-platinum-plus-2023.webp',
    transmission: 'Automático',
    seats: 5,
    fuel: 'Flex',
    features: ['Turbo', 'Mylink', 'Câmera de ré', '6 Airbags']
  },
  {
    id: '3',
    brand: 'Fiat',
    model: 'Pulse',
    category: 'SUV',
    pricePerDay: 1,
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ_rDIuBhn_byE8JRD7Fj1kvKZGDRZQgwP63w&s',
    transmission: 'Automático',
    seats: 5,
    fuel: 'Flex',
    features: ['Multimídia 10"', 'Sensor de faixa', 'Carregador wireless', 'Modo Sport']
  },
  {
    id: '4',
    brand: 'Hyundai',
    model: 'HB20',
    category: 'Hatch',
    pricePerDay: 1,
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTDVcQdxkLM-Di1bBRRaSDKoQqtoWgwB18iaQ&s',
    transmission: 'Manual',
    seats: 5,
    fuel: 'Flex',
    features: ['Controle de estabilidade', 'Isofix', 'Rádio Bluetooth', 'Computador de bordo']
  },
  {
    id: '5',
    brand: 'Jeep',
    model: 'Renegade',
    category: 'SUV',
    pricePerDay: 1,
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRmhU6SvLf15PDUeOxPMkK88CCUPKZFRgaWAQ&s',
    transmission: 'Automático',
    seats: 5,
    fuel: 'Flex',
    features: ['Teto solar', 'Couro', 'Rodas 18"', 'Park Assist']
  },
  {
    id: '6',
    brand: 'Toyota',
    model: 'Etios',
    category: 'Sedan',
    pricePerDay: 1,
    image: 'https://lh6.googleusercontent.com/proxy/15rnDuDuwcuGsgBfbIpe7MS-Bvu7DwYzMGxxanQxLnJTru6P6pSJ4GjN4L6VwraQX-wlHwsLXSiS80SH0yeAHifI5o5E-DbenujXClMCEQ-d9rtLig3CqTo',
    transmission: 'Automático',
    seats: 5,
    fuel: 'Flex',
    features: ['Toyota Safety Sense', 'Banco tecido', 'Multimídia', 'Chave Presencial']
  }
];
