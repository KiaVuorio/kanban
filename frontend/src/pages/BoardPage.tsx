import { useEffect, useState } from 'react';
import axios from 'axios';

//define structure to column
interface Column {
  _id: string;
  title: string;
  newCardText: string;
  editingTitle: boolean;
  editedTitle: string;
}

//define structure to card
interface Card {
  _id: string;
  columnId: string;
  text: string;
  order: number;
  color?: string;
  isEditing?: boolean;
  editedText?: string;
}

// Shape of data returned from the backend
interface BoardData {
  columns: Omit<Column, 'newCardText' | 'editingTitle' | 'editedTitle'>[];
  cards: Omit<Card, 'isEditing' | 'editedText'>[];  // Keep 'color' included here
}

export default function BoardPage({ token }: { token: string | null }) {
  // Local state to track columns and cards
  const [columns, setColumns] = useState<Column[]>([]);
  const [cards, setCards] = useState<Card[]>([]);
  const [newColumn, setNewColumn] = useState('');
  const [cardColor, setCardColor] = useState<string>('#f9fafb');
  const [searchTerm, setSearchTerm] = useState('');

    //fetch data from API
  const fetchBoard = async () => {
    try {
      const res = await axios.get<BoardData>('http://localhost:5001/api/board', {
        headers: { Authorization: `Bearer ${token}` },
      });
      //UI fields
      const colsWithState: Column[] = res.data.columns.map((col) => ({
        ...col,
        newCardText: '',
        editingTitle: false,
        editedTitle: col.title,
      }));

      //card color styling
      const cardsWithColor: Card[] = res.data.cards.map((card) => ({
        ...card,
        color: card.color || '#f9fafb',
      }));

      setColumns(colsWithState);
      setCards(cardsWithColor);
    } catch (error) {
      console.error('Error fetching board:', error);
    }
  };
  //create new column
  const addColumn = async () => {
    if (!newColumn.trim()) return;

    await axios.post(
      'http://localhost:5001/api/board/column',
      { title: newColumn },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    setNewColumn('');
    fetchBoard();
  };
  //delete column
  const deleteColumn = async (colId: string) => {
    await axios.delete(`http://localhost:5001/api/board/column/${colId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchBoard();
  };
  //update column title
  const updateColumnTitle = async (colId: string, newTitle: string) => {
    await axios.put(
      `http://localhost:5001/api/board/column/${colId}`,
      { title: newTitle },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    fetchBoard();
  };
  //add card
  const addCard = async (colId: string, text: string) => {
    if (!text.trim()) return;

    const colCards = cards.filter((c) => c.columnId === colId);
    const maxOrder = Math.max(0, ...colCards.map((c) => c.order ?? 0));

    await axios.post(
      'http://localhost:5001/api/board/card',
      { columnId: colId, text, order: maxOrder + 1, color: cardColor },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    fetchBoard();
  };
  //delete card
  const deleteCard = async (cardId: string) => {
    await axios.delete(`http://localhost:5001/api/board/card/${cardId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchBoard();
  };
  //move card up and down and to other columns
  const moveCard = async (card: Card, direction: 'up' | 'down' | 'left' | 'right') => {
    const currentColIndex = columns.findIndex((c) => c._id === card.columnId);
    const cardsInCol = cards
      .filter((c) => c.columnId === card.columnId)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

    const currentCardIndex = cardsInCol.findIndex((c) => c._id === card._id);
    //card up and down
    if ((direction === 'up' || direction === 'down') && cardsInCol.length > 1) {
      const targetIndex = direction === 'up' ? currentCardIndex - 1 : currentCardIndex + 1;
      if (targetIndex < 0 || targetIndex >= cardsInCol.length) return;

      const targetCard = cardsInCol[targetIndex];

      await axios.put(
        `http://localhost:5001/api/board/card/${card._id}`,
        { order: targetCard.order },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await axios.put(
        `http://localhost:5001/api/board/card/${targetCard._id}`,
        { order: card.order },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      //column left or right
      fetchBoard();
    } else if ((direction === 'left' || direction === 'right') && columns.length > 1) {
      const offset = direction === 'left' ? -1 : 1;
      const newCol = columns[currentColIndex + offset];
      if (!newCol) return;

      const cardsInNewCol = cards.filter((c) => c.columnId === newCol._id);
      const maxOrder = Math.max(0, ...cardsInNewCol.map((c) => c.order ?? 0));

      await axios.put(
        `http://localhost:5001/api/board/card/${card._id}`,
        {
          columnId: newCol._id,
          order: maxOrder + 1,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      fetchBoard();
    }
  };

  useEffect(() => {
    fetchBoard();
  }, []);








  return (
    <div className="p-4 min-h-screen bg-gray-50">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl sm:text-2xl font-bold">My Board</h2>
        <button
          onClick={() => {
            localStorage.removeItem('token');
            window.location.href = '/login';
          }}
          className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
        >
          Logout
        </button>
      </div>

      {/* Card Color Picker */}
      <div className="mb-4 w-24">
        <label className="block mb-1 font-medium text-gray-700">Card Color:</label>
        <input
          type="color"
          value={cardColor}
          onChange={(e) => setCardColor(e.target.value)}
          className="w-full h-8 p-0 border-0 cursor-pointer"
          aria-label="Choose card color"
        />
      </div>

      {/* Search input */}
      <div className="mb-4 w-full sm:w-96">
        <input
          type="text"
          placeholder="Search cards..."
          className="w-full p-2 border rounded"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          aria-label="Search cards"
        />
      </div>

      <div className="flex flex-col sm:flex-row items-center sm:items-start mb-4 gap-2 sm:gap-4">
        <input
          className="p-2 border rounded w-full sm:w-auto flex-grow"
          value={newColumn}
          onChange={(e) => setNewColumn(e.target.value)}
          placeholder="New Column"
        />
        <button
          onClick={addColumn}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded w-full sm:w-auto"
        >
          Add Column
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {columns.map((col) => (
          <div
            key={col._id}
            className="border p-3 bg-white shadow rounded flex flex-col"
          >
            <div className="flex justify-between items-center mb-3">
              {col.editingTitle ? (
                <input
                  className="border px-2 py-1 rounded mr-2 flex-grow"
                  value={col.editedTitle}
                  onChange={(e) =>
                    setColumns(
                      columns.map((c) =>
                        c._id === col._id
                          ? { ...c, editedTitle: e.target.value }
                          : c
                      )
                    )
                  }
                  onBlur={() => {
                    updateColumnTitle(col._id, col.editedTitle);
                    setColumns(
                      columns.map((c) =>
                        c._id === col._id
                          ? { ...c, editingTitle: false }
                          : c
                      )
                    );
                  }}
                  autoFocus
                />
              ) : (
                <h3
                  className="font-semibold cursor-pointer flex-grow"
                  onClick={() =>
                    setColumns(
                      columns.map((c) =>
                        c._id === col._id ? { ...c, editingTitle: true } : c
                      )
                    )
                  }
                >
                  {col.title}
                </h3>
              )}
              <button
                onClick={() => deleteColumn(col._id)}
                className="text-red-500 ml-2 hover:text-red-700"
                aria-label="Delete Column"
              >
                🗑
              </button>
            </div>

            <div className="flex flex-col space-y-3 overflow-auto max-h-[400px]">
              {cards
                .filter((c) => c.columnId === col._id)
                .filter((c) =>
                  c.text.toLowerCase().includes(searchTerm.toLowerCase())
                )
                .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                .map((card) =>
                  card.isEditing ? (
                    <div
                      key={card._id}
                      className="p-3 rounded shadow-sm flex flex-col bg-white"
                    >
                      <input
                        type="text"
                        className="border px-1 py-0.5 rounded w-full"
                        value={card.editedText}
                        onChange={(e) =>
                          setCards(
                            cards.map((c) =>
                              c._id === card._id
                                ? { ...c, editedText: e.target.value }
                                : c
                            )
                          )
                        }
                        onBlur={async () => {
                          await axios.put(
                            `http://localhost:5001/api/board/card/${card._id}`,
                            { text: card.editedText },
                            { headers: { Authorization: `Bearer ${token}` } }
                          );
                          fetchBoard();
                        }}
                        onKeyDown={async (e) => {
                          if (e.key === 'Enter') {
                            await axios.put(
                              `http://localhost:5001/api/board/card/${card._id}`,
                              { text: card.editedText },
                              { headers: { Authorization: `Bearer ${token}` } }
                            );
                            fetchBoard();
                          }
                        }}
                        autoFocus
                      />
                      <button
                        onClick={() =>
                          setCards(
                            cards.map((c) =>
                              c._id === card._id ? { ...c, isEditing: false } : c
                            )
                          )
                        }
                        className="mt-1 text-xs text-gray-500 self-end cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div
                      key={card._id}
                      className="p-3 rounded shadow-sm flex flex-col"
                      style={{ backgroundColor: card.color || '#f9fafb' }}
                    >
                      <div className="flex justify-between items-center">
                        <span
                          className="cursor-pointer w-full"
                          onDoubleClick={() =>
                            setCards(
                              cards.map((c) =>
                                c._id === card._id
                                  ? { ...c, isEditing: true, editedText: c.text }
                                  : c
                              )
                            )
                          }
                        >
                          {card.text}
                        </span>
                        <button
                          onClick={() => deleteCard(card._id)}
                          className="ml-2 text-red-500 hover:text-red-700"
                          aria-label="Delete Card"
                        >
                          🗑
                        </button>
                      </div>
                      <div className="flex justify-between mt-2 space-x-1">
                        <button
                          onClick={() => moveCard(card, 'up')}
                          className="bg-gray-300 px-1 rounded text-sm hover:bg-gray-400"
                          aria-label="Move card up"
                        >
                          ↑
                        </button>
                        <button
                          onClick={() => moveCard(card, 'down')}
                          className="bg-gray-300 px-1 rounded text-sm hover:bg-gray-400"
                          aria-label="Move card down"
                        >
                          ↓
                        </button>
                        <button
                          onClick={() => moveCard(card, 'left')}
                          className="bg-gray-300 px-1 rounded text-sm hover:bg-gray-400"
                          aria-label="Move card left"
                        >
                          ←
                        </button>
                        <button
                          onClick={() => moveCard(card, 'right')}
                          className="bg-gray-300 px-1 rounded text-sm hover:bg-gray-400"
                          aria-label="Move card right"
                        >
                          →
                        </button>
                      </div>
                    </div>
                  )
                )}
              <div className="mt-2 flex gap-1">
                <input
                  className="border px-2 py-1 rounded flex-grow"
                  placeholder="New card text"
                  value={col.newCardText}
                  onChange={(e) =>
                    setColumns(
                      columns.map((c) =>
                        c._id === col._id
                          ? { ...c, newCardText: e.target.value }
                          : c
                      )
                    )
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      addCard(col._id, col.newCardText);
                      setColumns(
                        columns.map((c) =>
                          c._id === col._id ? { ...c, newCardText: '' } : c
                        )
                      );
                    }
                  }}
                  aria-label="Add new card text"
                />
                <button
                  onClick={() => {
                    addCard(col._id, col.newCardText);
                    setColumns(
                      columns.map((c) =>
                        c._id === col._id ? { ...c, newCardText: '' } : c
                      )
                    );
                  }}
                  className="bg-green-500 hover:bg-green-600 text-white px-3 rounded"
                  aria-label="Add card"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
