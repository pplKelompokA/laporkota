import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import './FilterDropdown.css';

const FilterDropdown = ({ value, onChange, options, icon: Icon }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const selectedLabel = options.find((o) => o.value === value)?.label || options[0]?.label;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="fd-wrapper" ref={ref}>
      <button className={`fd-trigger ${open ? 'open' : ''}`} onClick={() => setOpen((p) => !p)}>
        {Icon && <Icon size={14} className="fd-icon" />}
        <span className="fd-label">{selectedLabel}</span>
        <ChevronDown size={13} className={`fd-chevron ${open ? 'rotated' : ''}`} />
      </button>

      {open && (
        <div className="fd-menu">
          {options.map((opt) => (
            <button
              key={opt.value}
              className={`fd-option ${value === opt.value ? 'selected' : ''}`}
              onClick={() => { onChange(opt.value); setOpen(false); }}
            >
              {opt.label}
              {value === opt.value && <span className="fd-check">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default FilterDropdown;
