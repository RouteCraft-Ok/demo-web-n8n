'use client';

import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import EcommerceTab from '@/components/EcommerceTab';
import AiTab from '@/components/AiTab';
import OperationsTab from '@/components/OperationsTab';

export default function Home() {
  // Pestaña 'ecommerce' activa por defecto
  const [activeTab, setActiveTab] = useState('ecommerce');
  const [isLoaded, setIsLoaded] = useState(false);

  const [sellerConfig, setSellerConfig] = useState({
    // Hardcodeamos TU Telegram Chat ID real acá para no pedírselo al usuario en pantalla
    adminChatId: 'TU_CHAT_ID_REAL_AQUI',
    botUsername: 'routecraft_bot',
    products: [
      { id: '1', name: 'Teclado Mecánico RGB', price: 25000, stock: 5, icon: '⌨️' },
      { id: '2', name: 'Mouse Gamer Wireless', price: 18000, stock: 8, icon: '🖱️' },
      { id: '3', name: 'Monitor 24" 144Hz', price: 120000, stock: 3, icon: '🖥️' },
    ],
  });

  // Guardar y recuperar la pestaña seleccionada tras F5
  useEffect(() => {
    const savedTab = localStorage.getItem('activeTab');
    if (savedTab) {
      setActiveTab(savedTab);
    }
    setIsLoaded(true);
  }, []);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    localStorage.setItem('activeTab', tab);
  };

  if (!isLoaded) return null; // Evita parpadeos de hidratación

  return (
    <main className="min-h-screen p-4 md:p-8 font-sans transition-colors duration-300">
      <div className="max-w-6xl mx-auto space-y-8">
        <Header 
          activeTab={activeTab} 
          setActiveTab={handleTabChange} 
          botUsername={sellerConfig.botUsername} 
        />

        {activeTab === 'ecommerce' && (
          <EcommerceTab sellerConfig={sellerConfig} setSellerConfig={setSellerConfig} />
        )}
        
        {activeTab === 'support' && <AiTab />}

        {activeTab === 'operations' && <OperationsTab />}
      </div>
    </main>
  );
}