import { useState, useRef } from 'react';

export default function OTPInput({ length = 6, onComplete, disabled = false }) {
  const [values, setValues] = useState(Array(length).fill(''));
  const inputs = useRef([]);

  const handleChange = (i, e) => {
    const val = e.target.value.replace(/\D/g, '');
    if (!val) return;
    const newValues = [...values];
    newValues[i] = val[val.length - 1];
    setValues(newValues);

    if (i < length - 1) {
      inputs.current[i + 1]?.focus();
    }

    const code = newValues.join('');
    if (code.length === length && !newValues.includes('')) {
      onComplete?.(code);
    }
  };

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace') {
      const newValues = [...values];
      if (values[i]) {
        newValues[i] = '';
        setValues(newValues);
      } else if (i > 0) {
        newValues[i - 1] = '';
        setValues(newValues);
        inputs.current[i - 1]?.focus();
      }
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    if (!pasted) return;
    const newValues = Array(length).fill('');
    pasted.split('').forEach((char, i) => { newValues[i] = char; });
    setValues(newValues);
    const nextEmpty = newValues.findIndex(v => !v);
    inputs.current[nextEmpty === -1 ? length - 1 : nextEmpty]?.focus();
    if (pasted.length === length) onComplete?.(pasted);
  };

  return (
    <div className="flex gap-3 justify-center">
      {values.map((val, i) => (
        <input
          key={i}
          ref={el => inputs.current[i] = el}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={val}
          disabled={disabled}
          onChange={(e) => handleChange(i, e)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          className={`
            w-12 h-14 text-center text-xl font-bold
            rounded-xl border-2 transition-all duration-200
            bg-white dark:bg-gray-900
            text-gray-900 dark:text-white
            disabled:opacity-50
            ${val
              ? 'border-snap-yellow shadow-lg shadow-snap-yellow/20'
              : 'border-gray-200 dark:border-gray-700 focus:border-snap-yellow focus:shadow-lg focus:shadow-snap-yellow/20'
            }
            focus:outline-none
          `}
        />
      ))}
    </div>
  );
}
