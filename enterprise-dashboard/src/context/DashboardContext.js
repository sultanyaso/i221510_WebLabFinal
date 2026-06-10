import React, { createContext, useContext, useState, useCallback } from 'react';

const DashboardContext = createContext(null);

export const useDashboard = () => {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error('useDashboard must be used within DashboardProvider');
  return ctx;
};

export const DashboardProvider = ({ children }) => {
  const [timeRange, setTimeRange] = useState('30 days');
  const [productsList, setProductsList] = useState([]);
  const [logisticFilters, setLogisticFilters] = useState({ carrier: 'all', status: 'all' });

  const updateProducts = useCallback((products) => setProductsList(products), []);

  return (
    <DashboardContext.Provider value={{
      timeRange, setTimeRange,
      productsList, setProductsList: updateProducts,
      logisticFilters, setLogisticFilters
    }}>
      {children}
    </DashboardContext.Provider>
  );
};
