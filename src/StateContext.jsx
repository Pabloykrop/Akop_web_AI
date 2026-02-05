import React, { createContext, useContext, useState, useEffect } from 'react';

const StateContext = createContext();
export const useStateContext = () => useContext(StateContext);

const getLocal = (key, defaultValue) => {
  const item = localStorage.getItem(key);
  try {
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
};

export const StateProvider = ({ children }) => {
  const [selectedStatus, setSelectedStatus] = useState(() => getLocal('selectedStatus', []));
  const [selectedTypes, setSelectedTypes] = useState(() => getLocal('selectedTypes', []));
  const [currentEventIndex, setCurrentEventIndex] = useState(() => getLocal('currentEventIndex', 0));

  useEffect(() => {
    localStorage.setItem('selectedStatus', JSON.stringify(selectedStatus));
    localStorage.setItem('selectedTypes', JSON.stringify(selectedTypes));
    localStorage.setItem('currentEventIndex', JSON.stringify(currentEventIndex));
  }, [selectedStatus, selectedTypes, currentEventIndex]);

  const toggleArrayItem = (arr, setArr) => item => {
    setArr(prev => prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]);
  };

  return (
    <StateContext.Provider
      value={{
        selectedStatus,
        selectedTypes,
        toggleStatus: toggleArrayItem(selectedStatus, setSelectedStatus),
        toggleType: toggleArrayItem(selectedTypes, setSelectedTypes),
        currentEventIndex,
        setIndex: setCurrentEventIndex,
      }}
    >
      {children}
    </StateContext.Provider>
  );
};
