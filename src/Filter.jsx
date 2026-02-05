import React, { useState, useMemo, useEffect } from "react";
import DatePicker, { registerLocale } from "react-datepicker";
import ru from "date-fns/locale/ru";
import "react-datepicker/dist/react-datepicker.css";
import "./datepicker.css";

registerLocale("ru", ru);

const TYPES = ["Мусор", "Консьерж", "Конфликт"];
const STATUS = ["Подтверждено", "В процессе", "Отклонено", "Ожидает уборки", "Ещё не опознано", "Чисто"];

const CustomDateInput = React.forwardRef(({ value, onClick, placeholder }, ref) => (
  <button
    ref={ref}
    onClick={onClick}
    className="h-10 px-3 text-sm rounded-xl border border-[#E7D6C8] bg-white text-black transition w-40 text-left"
  >
    {value || placeholder}
  </button>
));

const Checkbox = ({ label, checked, onChange }) => {
  const base = "h-10 px-3 flex items-center justify-center rounded-xl border text-sm cursor-pointer transition";
  const active = "bg-[#E7D6C8] text-white border-[#E7D6C8]";
  const inactive = "bg-white text-black border-[#E7D6C8]";
  return (
    <label className={`${base} ${checked ? active : inactive}`}>
      <input type="checkbox" className="hidden" checked={checked} onChange={onChange} />
      {label}
    </label>
  );
};

const normalize = (d) => new Date(d).setHours(0, 0, 0, 0);

const Filter = ({ events }) => {
  const saved = JSON.parse(localStorage.getItem("filters")) || {};
  const [start, setStart] = useState(saved.start ? new Date(saved.start) : null);
  const [end, setEnd] = useState(saved.end ? new Date(saved.end) : null);
  const [selectedTypes, setSelectedTypes] = useState(saved.selectedTypes || []);
  const [selectedStatus, setSelectedStatus] = useState(saved.selectedStatus || []);

  useEffect(() => {
    localStorage.setItem(
      "filters",
      JSON.stringify({ start, end, selectedTypes, selectedStatus })
    );
  }, [start, end, selectedTypes, selectedStatus]);

  const toggle = (value, setter) =>
    setter((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]));

  const filtered = useMemo(() => {
    return events.filter((item) => {
      const date = new Date(item.date);
      if (start && normalize(date) < normalize(start)) return false;
      if (end && normalize(date) > normalize(end)) return false;
      if (selectedTypes.length && !selectedTypes.includes(item.type)) return false;
      if (selectedStatus.length && !selectedStatus.includes(item.status)) return false;
      return true;
    });
  }, [events, start, end, selectedTypes, selectedStatus]);

  const resetFilters = () => {
    setStart(null);
    setEnd(null);
    setSelectedTypes([]);
    setSelectedStatus([]);
    localStorage.removeItem("filters");
  };

  return (
    <div className="flex-1 p-6 flex flex-col gap-6 bg-[#F5F6FA]">
      <h2 className="text-2xl ml-[9px] font-700 text-gray-900">Списки нарушений</h2>

      <div className="bg-white p-6 rounded-2xl shadow flex flex-wrap gap-3 items-end max-w-full">
        <DatePicker
          selected={start}
          onChange={setStart}
          placeholderText="Начало"
          locale="ru"
          dateFormat="dd.MM.yyyy"
          customInput={<CustomDateInput placeholder="Начало" />}
          selectsStart
          startDate={start}
          endDate={end}
        />
        <DatePicker
          selected={end}
          onChange={setEnd}
          placeholderText="Конец"
          locale="ru"
          dateFormat="dd.MM.yyyy"
          customInput={<CustomDateInput placeholder="Конец" />}
          selectsEnd
          startDate={start}
          endDate={end}
          minDate={start}
        />

        <div className="flex gap-2 items-center ml-[10px]">
          <span className="text-gray-700 text-sm font-medium">Тип нарушения:</span>
          {TYPES.map((t) => (
            <Checkbox key={t} label={t} checked={selectedTypes.includes(t)} onChange={() => toggle(t, setSelectedTypes)} />
          ))}
        </div>

        <div className="flex gap-2 items-center ml-[10px]">
          <span className="text-gray-700 text-sm font-medium">Статус:</span>
          {STATUS.map((s) => (
            <Checkbox key={s} label={s} checked={selectedStatus.includes(s)} onChange={() => toggle(s, setSelectedStatus)} />
          ))}
        </div>

        <button
          onClick={resetFilters}
          className="h-10 px-4 bg-[#D1BBAE] text-white rounded-xl text-sm hover:bg-[#D1BBAE] transition"
        >
          Сбросить
        </button>
      </div>

      <div className="bg-white rounded-xl shadow overflow-auto mt-4">
        <table className="w-full text-left table-fixed border-collapse">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="p-3 w-16 text-gray-600">ID</th>
              <th className="p-3 w-48 text-gray-600">Адрес</th>
              <th className="p-3 w-32 text-gray-600">Дата</th>
              <th className="p-3 w-32 text-gray-600">Тип</th>
              <th className="p-3 w-32 text-gray-600">Статус</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length ? (
              filtered.map((item) => (
                <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                  <td className="p-3 text-gray-900">{item.id}</td>
                  <td className="p-3 text-gray-900">{item.address || item.lobby}</td>
                  <td className="p-3 text-gray-900">{new Date(item.date).toLocaleDateString("ru-RU")}</td>
                  <td className="p-3 text-gray-900">{item.type}</td>
                  <td className="p-3 text-gray-900">{item.status || "Ещё не опознано"}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="text-center p-4 text-gray-500">
                  Нет нарушений по выбранным фильтрам
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Filter;
