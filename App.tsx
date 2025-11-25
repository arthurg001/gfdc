import React, { useState, useEffect } from 'react';
import { 
  Car, User, Reservation, ViewState 
} from './types';
import { MOCK_CARS } from './constants';
import { generateCarInsight } from './services/geminiService';
import { 
  Car as CarIcon, Calendar, User as UserIcon, LogOut, Search, 
  MapPin, CheckCircle, CreditCard, QrCode, Star, Info, ArrowRight, History,
  Home, ChevronLeft, Menu
} from 'lucide-react';

// --- Helper Components (UI) ---

const Button = ({ 
  children, onClick, variant = 'primary', className = '', disabled = false, type = 'button', fullWidth = false
}: { 
  children: React.ReactNode; onClick?: React.MouseEventHandler<HTMLButtonElement>; variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost'; className?: string; disabled?: boolean; type?: 'button' | 'submit'; fullWidth?: boolean;
}) => {
  const baseStyle = "px-4 py-3 rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 active:scale-95 touch-manipulation";
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-400 shadow-blue-200 shadow-md",
    secondary: "bg-emerald-500 text-white hover:bg-emerald-600 disabled:bg-emerald-400",
    outline: "border-2 border-gray-200 text-gray-700 hover:border-blue-500 hover:text-blue-600 bg-transparent",
    danger: "bg-red-50 text-red-600 hover:bg-red-100",
    ghost: "bg-transparent text-gray-600 hover:bg-gray-100"
  };

  return (
    <button 
      type={type}
      onClick={onClick} 
      disabled={disabled}
      className={`${baseStyle} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
    >
      {children}
    </button>
  );
};

const Badge = ({ children, color = 'blue' }: { children: React.ReactNode, color?: 'blue' | 'green' | 'gray' }) => {
  const colors = {
    blue: "bg-blue-100 text-blue-800",
    green: "bg-green-100 text-green-800",
    gray: "bg-gray-100 text-gray-800"
  };
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${colors[color]}`}>
      {children}
    </span>
  );
};

// --- Navigation Components ---

const DesktopNavbar = ({ 
  user, onNavigate, onLogout 
}: { 
  user: User | null, onNavigate: (view: ViewState) => void, onLogout: () => void 
}) => (
  <nav className="bg-white shadow-sm sticky top-0 z-50 border-b border-gray-100 hidden md:block">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between h-16 items-center">
        <div className="flex items-center cursor-pointer" onClick={() => onNavigate({ name: 'HOME' })}>
          <div className="bg-blue-600 p-1.5 rounded-lg mr-2">
            <CarIcon className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-900 tracking-tight">Alumovel</span>
        </div>
        <div className="flex items-center space-x-8">
          <button onClick={() => onNavigate({ name: 'SEARCH' })} className="text-gray-500 hover:text-blue-600 font-medium transition">Veículos</button>
          {user ? (
            <>
              <button onClick={() => onNavigate({ name: 'HISTORY' })} className="text-gray-500 hover:text-blue-600 font-medium transition">Minhas Reservas</button>
              <div className="flex items-center gap-4 pl-4 border-l border-gray-200">
                <span className="text-sm font-medium text-gray-700">Olá, {user.name.split(' ')[0]}</span>
                <Button variant="outline" onClick={onLogout} className="text-xs px-3 py-1 border border-gray-200">
                  <LogOut size={14} /> Sair
                </Button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <button onClick={() => onNavigate({ name: 'LOGIN' })} className="text-gray-600 hover:text-blue-600 font-medium">Entrar</button>
              <Button onClick={() => onNavigate({ name: 'REGISTER' })}>Cadastre-se</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  </nav>
);

const MobileHeader = ({ currentView, onBack, onNavigate }: { currentView: ViewState, onBack: () => void, onNavigate: (v: ViewState) => void }) => {
    // Only show header on non-home pages or specific detail pages
    if (currentView.name === 'HOME') {
        return (
            <div className="md:hidden px-4 py-4 flex items-center justify-between bg-white sticky top-0 z-40 border-b border-gray-100">
                <div className="flex items-center gap-2">
                    <div className="bg-blue-600 p-1.5 rounded-lg">
                        <CarIcon className="h-5 w-5 text-white" />
                    </div>
                    <span className="text-lg font-bold text-gray-900">Alumovel</span>
                </div>
            </div>
        );
    }
    
    // Transparent header for details to allow image bleed
    if (currentView.name === 'DETAILS') {
        return (
             <div className="md:hidden fixed top-0 left-0 right-0 z-40 p-4 flex justify-between items-center pointer-events-none">
                <button onClick={onBack} className="bg-white/80 backdrop-blur-md p-2 rounded-full shadow-sm text-gray-800 pointer-events-auto active:scale-95 transition-transform">
                    <ChevronLeft size={24} />
                </button>
             </div>
        );
    }

    let title = '';
    switch(currentView.name) {
        case 'SEARCH': title = 'Buscar Veículos'; break;
        case 'HISTORY': title = 'Minhas Reservas'; break;
        case 'LOGIN': title = 'Entrar'; break;
        case 'REGISTER': title = 'Criar Conta'; break;
        case 'CHECKOUT': title = 'Confirmar Reserva'; break;
        default: title = 'Alumovel';
    }

    return (
        <div className="md:hidden px-4 py-3 flex items-center gap-3 bg-white sticky top-0 z-40 border-b border-gray-100 shadow-sm">
             <button onClick={onBack} className="p-1 -ml-2 text-gray-600 active:bg-gray-100 rounded-full">
                <ChevronLeft size={28} />
             </button>
             <h1 className="text-lg font-bold text-gray-900">{title}</h1>
        </div>
    );
};

const MobileBottomNav = ({ 
  currentView, onNavigate, user 
}: { 
  currentView: ViewState, onNavigate: (view: ViewState) => void, user: User | null 
}) => {
  const navItems = [
    { name: 'HOME', label: 'Início', icon: Home },
    { name: 'SEARCH', label: 'Buscar', icon: Search },
    { name: 'HISTORY', label: 'Reservas', icon: History, protected: true },
    { name: 'PROFILE', label: user ? 'Perfil' : 'Entrar', icon: UserIcon, action: () => user ? null : onNavigate({ name: 'LOGIN' }) } // Simplified profile for now
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-2 flex justify-between items-center z-50 pb-safe">
      {navItems.map((item) => {
        const isActive = currentView.name === item.name || (item.name === 'PROFILE' && (currentView.name === 'LOGIN' || currentView.name === 'REGISTER'));
        return (
          <button
            key={item.name}
            onClick={() => {
                if (item.action) item.action();
                else if (item.protected && !user) onNavigate({ name: 'LOGIN' });
                else onNavigate({ name: item.name as any });
            }}
            className={`flex flex-col items-center gap-1 transition-colors ${isActive ? 'text-blue-600' : 'text-gray-400'}`}
          >
            <item.icon size={24} strokeWidth={isActive ? 2.5 : 2} />
            <span className="text-[10px] font-medium">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
};

const CarCard = ({ car, onSelect }: { car: Car, onSelect: (id: string) => void }) => (
  <div onClick={() => onSelect(car.id)} className="bg-white md:rounded-xl rounded-lg shadow-sm md:hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-100 group flex flex-col h-full active:scale-[0.98] cursor-pointer">
    <div className="relative h-40 md:h-48 overflow-hidden">
      <img src={car.image} alt={car.model} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
      <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-gray-900 shadow-sm">
        {car.category}
      </div>
    </div>
    <div className="p-4 flex flex-col flex-grow">
      <div className="flex justify-between items-start mb-2">
        <div>
          <p className="text-xs text-blue-600 font-semibold uppercase tracking-wider">{car.brand}</p>
          <h3 className="text-base md:text-lg font-bold text-gray-900 leading-tight">{car.model}</h3>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-500">Diária</p>
          <p className="text-lg md:text-xl font-bold text-blue-600">R$ {car.pricePerDay}</p>
        </div>
      </div>
      
      <div className="mt-2 space-y-1 text-xs text-gray-500 flex-grow hidden md:block">
        <div className="flex items-center gap-2">
           <div className="w-1.5 h-1.5 rounded-full bg-gray-300"></div>
           {car.transmission} • {car.fuel} • {car.seats} lugares
        </div>
      </div>
      
      {/* Mobile only compact details */}
      <div className="md:hidden mt-2 flex items-center gap-2 text-xs text-gray-500">
         <span className="bg-gray-100 px-2 py-1 rounded">{car.transmission}</span>
         <span className="bg-gray-100 px-2 py-1 rounded">{car.fuel}</span>
      </div>

      <Button onClick={(e) => { e.stopPropagation(); onSelect(car.id); }} className="w-full mt-4 hidden md:flex">
        Ver Detalhes <ArrowRight size={16} />
      </Button>
    </div>
  </div>
);

// --- Screens ---

const HomeScreen = ({ onNavigate }: { onNavigate: (view: ViewState) => void }) => (
  <div className="animate-fade-in pb-20 md:pb-0">
    {/* Hero Desktop */}
    <div className="hidden md:block bg-gradient-to-r from-blue-900 to-blue-700 text-white py-20 px-4 rounded-b-3xl shadow-xl mb-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
      <div className="max-w-4xl mx-auto text-center relative z-10">
        <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">Liberdade para ir <br/><span className="text-blue-300">a qualquer lugar</span></h1>
        <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">Alugue os carros mais populares do Brasil com facilidade, segurança e tecnologia.</p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Button onClick={() => onNavigate({ name: 'SEARCH' })} className="bg-white text-blue-900 hover:bg-blue-50 text-lg px-8 py-4 shadow-lg">
            Ver Carros Disponíveis
          </Button>
        </div>
      </div>
    </div>

    {/* Hero Mobile */}
    <div className="md:hidden px-4 pt-6 pb-6 bg-gradient-to-br from-blue-600 to-blue-800 text-white mb-6">
        <h1 className="text-2xl font-bold mb-2">Para onde vamos hoje?</h1>
        <p className="text-blue-100 text-sm mb-6">Encontre o carro perfeito para sua viagem.</p>
        
        {/* Quick Categories */}
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
            {['SUV', 'Hatch', 'Sedan'].map(cat => (
                <button 
                    key={cat}
                    onClick={() => onNavigate({ name: 'SEARCH', category: cat })}
                    className="flex-shrink-0 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium border border-white/30 active:bg-white/30"
                >
                    {cat}
                </button>
            ))}
        </div>
    </div>

    {/* Featured */}
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between items-end mb-4 md:mb-8">
        <div>
            <h2 className="text-lg md:text-2xl font-bold text-gray-900">Populares da Semana</h2>
            <p className="text-xs md:text-base text-gray-500">Os veículos mais escolhidos</p>
        </div>
        <button onClick={() => onNavigate({ name: 'SEARCH' })} className="text-blue-600 font-semibold text-sm hover:underline">Ver todos</button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
        {MOCK_CARS.slice(0, 4).map(car => (
          <CarCard key={car.id} car={car} onSelect={(id) => onNavigate({ name: 'DETAILS', carId: id })} />
        ))}
      </div>
    </div>
  </div>
);

const SearchScreen = ({ onNavigate, initialCategory }: { onNavigate: (view: ViewState) => void, initialCategory?: string }) => {
  const [filterCat, setFilterCat] = useState<string>(initialCategory || 'Todos');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCars = MOCK_CARS.filter(car => {
    const matchesCat = filterCat === 'Todos' || car.category === filterCat;
    const matchesSearch = car.model.toLowerCase().includes(searchTerm.toLowerCase()) || car.brand.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-4 md:py-8 animate-fade-in pb-24">
      <div className="sticky top-[60px] md:top-0 z-30 bg-gray-50 md:bg-transparent pb-4 md:pb-8 pt-2">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h2 className="hidden md:block text-2xl font-bold text-gray-900">Nossa Frota</h2>
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                <div className="relative w-full">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                    <input 
                        type="text" 
                        placeholder="Buscar modelo..." 
                        className="pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none w-full shadow-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex gap-2 overflow-x-auto no-scrollbar md:hidden py-1">
                    {['Todos', 'Hatch', 'Sedan', 'SUV'].map(cat => (
                         <button 
                            key={cat}
                            onClick={() => setFilterCat(cat)}
                            className={`px-4 py-1.5 rounded-full text-sm font-medium border whitespace-nowrap ${filterCat === cat ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-300'}`}
                         >
                            {cat}
                         </button>
                    ))}
                </div>
                <select 
                    className="hidden md:block px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                    value={filterCat}
                    onChange={(e) => setFilterCat(e.target.value)}
                >
                    <option value="Todos">Todas Categorias</option>
                    <option value="Hatch">Hatch</option>
                    <option value="Sedan">Sedan</option>
                    <option value="SUV">SUV</option>
                </select>
            </div>
        </div>
      </div>

      {filteredCars.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl shadow-sm mx-4 md:mx-0">
            <p className="text-gray-500 text-lg">Nenhum veículo encontrado.</p>
            <Button variant="outline" className="mt-4 mx-auto" onClick={() => {setFilterCat('Todos'); setSearchTerm('')}}>Limpar Filtros</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
            {filteredCars.map(car => (
            <CarCard key={car.id} car={car} onSelect={(id) => onNavigate({ name: 'DETAILS', carId: id })} />
            ))}
        </div>
      )}
    </div>
  );
};

const CarDetailScreen = ({ carId, onNavigate, onRent }: { carId: string, onNavigate: (view: ViewState) => void, onRent: (carId: string) => void }) => {
  const car = MOCK_CARS.find(c => c.id === carId);
  const [aiInsight, setAiInsight] = useState<string>('');
  const [loadingAi, setLoadingAi] = useState(false);

  useEffect(() => {
    if (car) {
      setLoadingAi(true);
      generateCarInsight(car).then(text => {
        setAiInsight(text);
        setLoadingAi(false);
      });
    }
  }, [car]);

  if (!car) return <div>Carro não encontrado</div>;

  return (
    <div className="animate-fade-in pb-24 md:pb-8">
      <div className="md:hidden w-full h-72 relative">
          <img src={car.image} alt={car.model} className="w-full h-full object-cover" />
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4 pt-12">
            <Badge color="blue">{car.category}</Badge>
            <h1 className="text-2xl font-bold text-white mt-1">{car.model}</h1>
            <p className="text-white/80 text-sm">{car.brand}</p>
          </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 md:py-8">
        <Button variant="outline" onClick={() => onNavigate({ name: 'SEARCH' })} className="hidden md:flex mb-6 border-none pl-0 hover:bg-transparent hover:text-blue-700 w-auto">
          ← Voltar para busca
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Desktop Image */}
          <div className="hidden md:block space-y-6">
            <div className="aspect-video rounded-2xl overflow-hidden shadow-lg bg-gray-100">
              <img src={car.image} alt={car.model} className="w-full h-full object-cover" />
            </div>
            {/* Desktop AI Insight */}
            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-6 border border-indigo-100">
                <div className="flex items-center gap-2 mb-3 text-indigo-900">
                <Star className="fill-indigo-500 text-indigo-500" size={18} />
                <h3 className="font-bold text-lg">Opinião da IA Gemini</h3>
                </div>
                {loadingAi ? (
                    <div className="flex items-center gap-2 text-indigo-700 animate-pulse">
                        <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                        Gerando análise do veículo...
                    </div>
                ) : (
                    <p className="text-indigo-800 leading-relaxed text-sm italic">
                        "{aiInsight}"
                    </p>
                )}
            </div>
          </div>

          <div className="mt-4 md:mt-0">
            {/* Desktop Header */}
            <div className="hidden md:block mb-6">
              <Badge>{car.category}</Badge>
              <h1 className="text-4xl font-bold text-gray-900 mt-2">{car.brand} {car.model}</h1>
              <p className="text-2xl text-blue-600 font-bold mt-4">R$ {car.pricePerDay} <span className="text-sm text-gray-500 font-normal">/ dia</span></p>
            </div>

             {/* Mobile Price Block */}
             <div className="md:hidden flex justify-between items-center mb-6 p-4 bg-white rounded-xl shadow-sm border border-gray-100">
                <div>
                    <p className="text-sm text-gray-500">Valor da diária</p>
                    <p className="text-2xl text-blue-600 font-bold">R$ {car.pricePerDay}</p>
                </div>
                <div className="text-right">
                    <p className="text-xs text-green-600 font-medium bg-green-50 px-2 py-1 rounded-full">Disponível hoje</p>
                </div>
             </div>

            <div className="grid grid-cols-2 gap-3 mb-8">
               <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                  <p className="text-[10px] md:text-xs text-gray-500 uppercase">Transmissão</p>
                  <p className="font-semibold text-sm md:text-base">{car.transmission}</p>
               </div>
               <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                  <p className="text-[10px] md:text-xs text-gray-500 uppercase">Combustível</p>
                  <p className="font-semibold text-sm md:text-base">{car.fuel}</p>
               </div>
               <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                  <p className="text-[10px] md:text-xs text-gray-500 uppercase">Assentos</p>
                  <p className="font-semibold text-sm md:text-base">{car.seats} Pessoas</p>
               </div>
               <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                  <p className="text-[10px] md:text-xs text-gray-500 uppercase">Ar Condicionado</p>
                  <p className="font-semibold text-sm md:text-base">Sim</p>
               </div>
            </div>

            {/* Mobile AI Insight */}
            <div className="md:hidden mb-6 bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                <div className="flex items-center gap-2 mb-2 text-indigo-900">
                   <Star className="fill-indigo-500 text-indigo-500" size={16} />
                   <h3 className="font-bold text-sm">IA Gemini Recomenda</h3>
                </div>
                <p className="text-indigo-800 text-xs italic leading-relaxed">
                   {loadingAi ? "Analisando..." : `"${aiInsight}"`}
                </p>
            </div>

            <h3 className="font-bold text-gray-900 mb-3 text-lg">Destaques</h3>
            <ul className="space-y-3 mb-20 md:mb-8">
               {car.features.map((feat, i) => (
                   <li key={i} className="flex items-center gap-3 text-gray-600">
                      <CheckCircle size={18} className="text-green-500 flex-shrink-0" /> <span className="text-sm">{feat}</span>
                   </li>
               ))}
            </ul>

            {/* Desktop Action */}
            <div className="hidden md:block">
                <Button onClick={() => onRent(car.id)} className="w-full py-4 text-lg shadow-blue-200 shadow-lg">
                    Reservar Agora
                </Button>
                <p className="text-xs text-gray-400 text-center mt-3">Cancelamento grátis até 24h antes da retirada.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Footer */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200 z-50 pb-8">
          <Button onClick={() => onRent(car.id)} className="w-full py-3.5 text-lg shadow-lg">
            Reservar Agora
          </Button>
      </div>
    </div>
  );
};

const CheckoutScreen = ({ carId, user, onConfirm }: { carId: string, user: User, onConfirm: (data: Partial<Reservation>) => void }) => {
  const car = MOCK_CARS.find(c => c.id === carId);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'credit_card' | 'pix'>('credit_card');
  const [loading, setLoading] = useState(false);

  if (!car) return null;

  const calculateTotal = () => {
      if (!startDate || !endDate) return 0;
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
      return diffDays > 0 ? diffDays * car.pricePerDay : car.pricePerDay;
  };

  const total = calculateTotal();

  const handleBooking = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate API latency
    setTimeout(() => {
        onConfirm({
            carId,
            userEmail: user.email,
            startDate,
            endDate,
            totalPrice: total,
            status: 'confirmed',
            paymentMethod
        });
        setLoading(false);
    }, 2000);
  };

  return (
      <div className="max-w-4xl mx-auto px-4 py-4 md:py-8 animate-fade-in pb-24">
          <div className="flex flex-col lg:flex-row gap-8">
              {/* Order Summary */}
              <div className="lg:w-1/3 order-2 lg:order-1">
                  <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm border border-gray-200">
                      <h3 className="font-bold text-lg mb-4">Resumo do Pedido</h3>
                      <div className="flex items-center gap-4 mb-4">
                          <img src={car.image} className="w-20 h-14 object-cover rounded-md" alt="Car" />
                          <div>
                              <p className="font-bold text-sm">{car.model}</p>
                              <p className="text-xs text-gray-500">{car.category}</p>
                          </div>
                      </div>
                      <div className="border-t border-gray-100 py-4 space-y-2">
                          <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Diária</span>
                              <span>R$ {car.pricePerDay.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Taxas</span>
                              <span>R$ 0,00</span>
                          </div>
                      </div>
                      <div className="border-t border-gray-100 pt-4 flex justify-between items-center">
                          <span className="font-bold text-gray-900">Total</span>
                          <span className="font-bold text-xl text-blue-600">R$ {total.toFixed(2)}</span>
                      </div>
                  </div>
              </div>

              {/* Form */}
              <div className="lg:w-2/3 order-1 lg:order-2">
                  <form onSubmit={handleBooking} className="space-y-6 bg-white p-4 md:p-6 rounded-xl shadow-sm border border-gray-200">
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Data Retirada</label>
                              <div className="relative">
                                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                  <input required type="date" className="w-full pl-10 pr-3 py-3 md:py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white" 
                                      value={startDate} onChange={e => setStartDate(e.target.value)} min={new Date().toISOString().split('T')[0]} />
                              </div>
                          </div>
                          <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Data Devolução</label>
                              <div className="relative">
                                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                  <input required type="date" className="w-full pl-10 pr-3 py-3 md:py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white" 
                                      value={endDate} onChange={e => setEndDate(e.target.value)} min={startDate} />
                              </div>
                          </div>
                      </div>

                      <div>
                          <h3 className="font-bold text-gray-900 mb-3 mt-4">Pagamento</h3>
                          <div className="grid grid-cols-2 gap-4">
                              <div 
                                  onClick={() => setPaymentMethod('credit_card')}
                                  className={`cursor-pointer border rounded-xl p-4 flex flex-col items-center justify-center gap-2 transition ${paymentMethod === 'credit_card' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-200 hover:border-gray-300'}`}
                              >
                                  <CreditCard size={24} />
                                  <span className="font-medium text-sm">Cartão</span>
                              </div>
                              <div 
                                  onClick={() => setPaymentMethod('pix')}
                                  className={`cursor-pointer border rounded-xl p-4 flex flex-col items-center justify-center gap-2 transition ${paymentMethod === 'pix' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-200 hover:border-gray-300'}`}
                              >
                                  <QrCode size={24} />
                                  <span className="font-medium text-sm">Pix</span>
                              </div>
                          </div>
                      </div>

                      {paymentMethod === 'credit_card' ? (
                          <div className="space-y-4 animate-fade-in">
                              <input type="text" placeholder="Número do Cartão" className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:border-blue-500" />
                              <div className="grid grid-cols-2 gap-4">
                                  <input type="text" placeholder="MM/AA" className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:border-blue-500" />
                                  <input type="text" placeholder="CVV" className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:border-blue-500" />
                              </div>
                              <input type="text" placeholder="Nome no Cartão" className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:border-blue-500" />
                          </div>
                      ) : (
                          <div className="text-center py-6 animate-fade-in bg-gray-50 rounded-lg border border-dashed border-gray-300">
                              <QrCode size={64} className="mx-auto text-gray-800 mb-4" />
                              <p className="font-medium text-gray-900">Digitalize para pagar</p>
                              <p className="text-sm text-gray-500">Aprovação imediata</p>
                          </div>
                      )}

                      <Button type="submit" className="w-full py-4 text-lg shadow-lg fixed bottom-0 left-0 right-0 rounded-none md:relative md:rounded-xl md:shadow-none z-50" disabled={loading}>
                          {loading ? 'Processando...' : `Pagar R$ ${total.toFixed(2)}`}
                      </Button>
                      {/* Spacer for fixed button mobile */}
                      <div className="h-12 md:hidden"></div>
                  </form>
              </div>
          </div>
      </div>
  );
};

const AuthScreen = ({ type, onAuth, onNavigate }: { type: 'LOGIN' | 'REGISTER', onAuth: (user: User) => void, onNavigate: (view: ViewState) => void }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Basic validation
    if (type === 'REGISTER') {
        if (password.length < 6) {
            setError('A senha deve ter pelo menos 6 caracteres.');
            return;
        }
        if (password !== confirmPassword) {
            setError('As senhas não coincidem.');
            return;
        }
    }

    setLoading(true);
    // Simulate API
    setTimeout(() => {
        onAuth({ email, name: name || email.split('@')[0] });
        setLoading(false);
    }, 1500);
  };

  return (
    <div className="min-h-[calc(100vh-80px)] md:min-h-[80vh] flex items-center justify-center px-4 animate-fade-in bg-gray-50/50 pb-20">
       <div className="bg-white p-6 md:p-8 rounded-2xl shadow-none md:shadow-xl border border-gray-100 md:border-gray-100 w-full max-w-md transition-all">
          <div className="text-center mb-8">
              <div className="bg-blue-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <CarIcon className="h-8 w-8 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">{type === 'LOGIN' ? 'Bem-vindo' : 'Criar Conta'}</h2>
              <p className="text-gray-500 mt-2 text-sm">
                 {type === 'LOGIN' ? 'Entre para alugar seu carro.' : 'Preencha os dados abaixo.'}
              </p>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                  <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-lg flex items-center gap-2 animate-pulse">
                      <Info size={16} /> {error}
                  </div>
              )}

              {type === 'REGISTER' && (
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
                      <input required type="text" value={name} onChange={e => setName(e.target.value)} 
                             className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition bg-gray-50 focus:bg-white" 
                             placeholder="Seu nome" />
                  </div>
              )}
              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input required type="email" value={email} onChange={e => setEmail(e.target.value)} 
                         className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition bg-gray-50 focus:bg-white" 
                         placeholder="seu@email.com" />
              </div>
              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Senha</label>
                  <input required type="password" value={password} onChange={e => setPassword(e.target.value)} 
                         className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition bg-gray-50 focus:bg-white" 
                         placeholder="••••••••" />
              </div>
              
              {type === 'REGISTER' && (
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Confirmar Senha</label>
                      <input required type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} 
                             className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition bg-gray-50 focus:bg-white" 
                             placeholder="••••••••" />
                  </div>
              )}

              <Button type="submit" className="w-full py-3.5 mt-4 text-lg shadow-lg shadow-blue-200" disabled={loading}>
                  {loading ? (
                      <span className="flex items-center gap-2">
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/> Processando...
                      </span>
                  ) : (type === 'LOGIN' ? 'Entrar' : 'Criar Conta')}
              </Button>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-100 text-center text-sm text-gray-600">
            {type === 'LOGIN' ? (
                <p>
                    Novo por aqui?{' '}
                    <button onClick={() => onNavigate({ name: 'REGISTER' })} className="text-blue-600 font-bold hover:text-blue-700 hover:underline">
                        Cadastre-se
                    </button>
                </p>
            ) : (
                <p>
                    Já tem conta?{' '}
                    <button onClick={() => onNavigate({ name: 'LOGIN' })} className="text-blue-600 font-bold hover:text-blue-700 hover:underline">
                        Entrar
                    </button>
                </p>
            )}
          </div>
       </div>
    </div>
  );
};

const HistoryScreen = ({ user }: { user: User }) => {
    const [reservations, setReservations] = useState<Reservation[]>([]);

    useEffect(() => {
        const stored = localStorage.getItem('alumovel_reservations');
        if (stored) {
            const all: Reservation[] = JSON.parse(stored);
            setReservations(all.filter(r => r.userEmail === user.email));
        }
    }, [user.email]);

    return (
        <div className="max-w-4xl mx-auto px-4 py-4 md:py-8 animate-fade-in pb-24">
            
            {reservations.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-lg border border-gray-200 mt-4">
                    <p className="text-gray-500">Você ainda não possui reservas.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {reservations.map(res => {
                        const car = MOCK_CARS.find(c => c.id === res.carId);
                        return (
                            <div key={res.id} className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row items-start md:items-center gap-4">
                                {car && <img src={car.image} alt="" className="w-full md:w-24 h-32 md:h-16 object-cover rounded-lg md:rounded" />}
                                <div className="flex-grow w-full">
                                    <div className="flex justify-between items-start">
                                        <h3 className="font-bold text-lg">{car?.model || 'Veículo Desconhecido'}</h3>
                                        <Badge color="green">Confirmado</Badge>
                                    </div>
                                    <p className="text-sm text-gray-500 mt-1">{new Date(res.startDate).toLocaleDateString()} até {new Date(res.endDate).toLocaleDateString()}</p>
                                </div>
                                <div className="text-right w-full md:w-auto border-t md:border-none pt-2 md:pt-0 mt-2 md:mt-0">
                                    <p className="text-sm text-gray-500">Total</p>
                                    <p className="font-bold text-lg text-blue-600">R$ {res.totalPrice.toFixed(2)}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

// --- Main App Component ---

function App() {
  // View State
  const [currentView, setCurrentView] = useState<ViewState>({ name: 'HOME' });
  
  // User State
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
      const storedUser = localStorage.getItem('alumovel_user');
      if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  const handleAuth = (newUser: User) => {
      setUser(newUser);
      localStorage.setItem('alumovel_user', JSON.stringify(newUser));
      setCurrentView({ name: 'HOME' });
  };

  const handleLogout = () => {
      setUser(null);
      localStorage.removeItem('alumovel_user');
      setCurrentView({ name: 'HOME' });
  };

  const handleReservationConfirm = (data: Partial<Reservation>) => {
      const newReservation: Reservation = {
          id: Date.now().toString(),
          timestamp: Date.now(),
          carId: data.carId!,
          userEmail: data.userEmail!,
          startDate: data.startDate!,
          endDate: data.endDate!,
          totalPrice: data.totalPrice!,
          status: 'confirmed',
          paymentMethod: data.paymentMethod!
      };

      const existing = JSON.parse(localStorage.getItem('alumovel_reservations') || '[]');
      localStorage.setItem('alumovel_reservations', JSON.stringify([...existing, newReservation]));
      
      alert('Reserva Confirmada com Sucesso!');
      setCurrentView({ name: 'HISTORY' });
  };

  const handleRentClick = (carId: string) => {
      if (!user) {
          alert('Por favor, faça login para reservar.');
          setCurrentView({ name: 'LOGIN' });
          return;
      }
      setCurrentView({ name: 'CHECKOUT', carId });
  };

  const handleBack = () => {
      setCurrentView({ name: 'HOME' });
  };

  // Router Switch
  let content;
  switch (currentView.name) {
      case 'HOME':
          content = <HomeScreen onNavigate={setCurrentView} />;
          break;
      case 'SEARCH':
          content = <SearchScreen onNavigate={setCurrentView} initialCategory={currentView.category} />;
          break;
      case 'DETAILS':
          content = <CarDetailScreen carId={currentView.carId} onNavigate={setCurrentView} onRent={handleRentClick} />;
          break;
      case 'LOGIN':
          content = <AuthScreen type="LOGIN" onAuth={handleAuth} onNavigate={setCurrentView} />;
          break;
      case 'REGISTER':
          content = <AuthScreen type="REGISTER" onAuth={handleAuth} onNavigate={setCurrentView} />;
          break;
      case 'CHECKOUT':
          if (!user) { setCurrentView({name: 'LOGIN'}); break;}
          content = <CheckoutScreen carId={currentView.carId} user={user} onConfirm={handleReservationConfirm} />;
          break;
      case 'HISTORY':
          if (!user) { setCurrentView({name: 'LOGIN'}); break;}
          content = <HistoryScreen user={user} />;
          break;
      default:
          content = <HomeScreen onNavigate={setCurrentView} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-gray-800">
      {/* Desktop Navigation */}
      <DesktopNavbar user={user} onNavigate={setCurrentView} onLogout={handleLogout} />
      
      {/* Mobile Top Header */}
      <MobileHeader currentView={currentView} onBack={handleBack} onNavigate={setCurrentView} />

      <main className="flex-grow w-full">
        {content}
      </main>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav currentView={currentView} onNavigate={setCurrentView} user={user} />

      {/* Desktop Footer */}
      <footer className="bg-white border-t border-gray-200 py-8 mt-12 hidden md:block">
         <div className="max-w-7xl mx-auto px-4 text-center text-gray-500 text-sm">
            <p>&copy; 2024 Alumovel Brasil. Todos os direitos reservados.</p>
            <p className="mt-2">Os melhores carros populares para sua viagem.</p>
         </div>
      </footer>
    </div>
  );
}

export default App;