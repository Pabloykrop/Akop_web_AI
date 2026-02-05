import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useStateContext } from './StateContext';

const STATUSES = ['Подтверждено', 'В процессе', 'Отклонено'];

const VerifyPage = ({ events, setEvents }) => {
	const { currentEventIndex, setIndex } = useStateContext();
	const [currentIndex, setCurrentIndex] = useState(currentEventIndex);

	useEffect(() => {
		setCurrentIndex(currentEventIndex);
	}, [currentEventIndex]);

	useEffect(() => {
		if (!events.length) return;
		const maxIndex = events.length - 1;
		const safeIndex = Math.min(currentIndex, maxIndex);
		if (safeIndex !== currentIndex) {
			setCurrentIndex(safeIndex);
			setIndex(safeIndex);
		}
	}, [currentIndex, events.length, setIndex]);

	const changeEventIndex = (delta) => {
		const newIndex = Math.min(Math.max(currentIndex + delta, 0), events.length - 1);
		setCurrentIndex(newIndex);
		setIndex(newIndex);
	};

	const handleStatusChange = (id, status) => {
		setEvents((prev) =>
			prev.map((ev) => {
				if (ev.id === id) {
					if (status === 'Подтверждено' && ev.type === 'Мусор') {
						return { ...ev, status: 'Ожидает уборки' };
					}
					return { ...ev, status };
				}
				return ev;
			})
		);
		if (currentIndex < events.length - 1) changeEventIndex(1);
	};

	if (!events.length)
		return <p className="text-center text-gray-500 mt-10">Нет событий для проверки</p>;

	const ev = events[currentIndex];
	const displayStatus = ev.status || 'Ещё не опознано';

	return (
		<div className="flex-1 p-6 bg-[#F5F6FA] flex flex-col items-center">
			<h1 className="text-3xl mb-6 text-gray-900">Проверка событий</h1>

			<div className="bg-white p-6 rounded-2xl shadow w-full max-w-lg flex flex-col items-center">
				<img
					src={ev.image}
					alt={`Событие ${ev.id}`}
					className="max-w-full max-h-[500px] object-contain rounded-xl mb-4"
				/>
				<p className="text-gray-900 font-semibold text-lg mb-1 text-center">
					{ev.type} - {ev.lobby}
				</p>
				<p className="text-gray-500 mb-4 text-center">{ev.time} | {displayStatus}</p>

				<div className="flex gap-4 mb-4">
					{STATUSES.map((status) => (
						<button
							key={status}
							className={`px-4 py-2 rounded-xl text-sm border font-medium transition ${
								ev.status === status
									? 'bg-[#E7D6C8] text-white border-[#E7D6C8]'
									: 'bg-white text-black border-gray-300 hover:bg-gray-100'
							}`}
							onClick={() => handleStatusChange(ev.id, status)}
						>
							{status}
						</button>
					))}
				</div>

				<p className="text-gray-500 text-sm">
					Событие {currentIndex + 1} из {events.length}
				</p>

				{currentIndex > 0 && (
					<button
						className="flex items-center px-2 py-2 bg-[#E7D6C8] text-white rounded-xl mt-4 pl-4"
						onClick={() => changeEventIndex(-1)}
					>
						<ArrowLeft size={20} className="mr-2" />
					</button>
				)}
			</div>

			{currentIndex === events.length - 1 && (
				<button
					className="px-4 py-2 bg-[#E7D6C8] text-white rounded-xl mt-4"
					onClick={() => changeEventIndex(-currentIndex)}
				>
					Вернуться к первой карточке
				</button>
			)}
		</div>
	);
};

export default VerifyPage;
