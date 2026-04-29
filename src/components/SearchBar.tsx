import { useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { useDebounce } from '../hooks/useDebounce';

interface Props {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

export function SearchBar({ value, onChange, onSubmit }: Props) {
  const [input, setInput] = useState(value);
  const debounced = useDebounce(input, 400);

  useEffect(() => {
    if (debounced !== value) {
      onChange(debounced);
    }
  }, [debounced, onChange, value]);

  useEffect(() => {
    setInput(value);
  }, [value]);

  return (
    <form
      className="search-bar"
      onSubmit={(e) => {
        e.preventDefault();
        onChange(input);
        onSubmit();
      }}
    >
      <Search className="search-icon" size={18} />
      <input
        type="text"
        placeholder="Search GitHub repositories..."
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />
      {input && (
        <button
          type="button"
          className="search-clear"
          onClick={() => {
            setInput('');
            onChange('');
          }}
        >
          <X size={16} />
        </button>
      )}
      <button type="submit" className="search-submit">
        Search
      </button>
    </form>
  );
}
