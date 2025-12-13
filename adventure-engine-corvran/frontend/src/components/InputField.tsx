import { useState, useCallback, type FormEvent, type KeyboardEvent } from "react";

export interface InputFieldProps {
  onSubmit: (text: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export function InputField({
  onSubmit,
  disabled = false,
  placeholder = "Enter your command...",
}: InputFieldProps) {
  const [value, setValue] = useState("");

  const handleSubmit = useCallback(() => {
    const trimmedValue = value.trim();
    if (trimmedValue && !disabled) {
      onSubmit(trimmedValue);
      setValue("");
    }
  }, [value, disabled, onSubmit]);

  const handleFormSubmit = useCallback(
    (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      handleSubmit();
    },
    [handleSubmit]
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit]
  );

  return (
    <form onSubmit={handleFormSubmit} style={{ display: "flex", gap: "8px" }}>
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        placeholder={placeholder}
        style={{
          flex: 1,
          padding: "8px 12px",
          fontSize: "16px",
          border: "1px solid #ccc",
          borderRadius: "4px",
          backgroundColor: disabled ? "#f5f5f5" : "white",
          color: disabled ? "#999" : "inherit",
          cursor: disabled ? "not-allowed" : "text",
        }}
      />
      <button
        type="submit"
        disabled={disabled || !value.trim()}
        style={{
          padding: "8px 16px",
          fontSize: "16px",
          backgroundColor: disabled || !value.trim() ? "#cccccc" : "#007bff",
          color: "white",
          border: "none",
          borderRadius: "4px",
          cursor: disabled || !value.trim() ? "not-allowed" : "pointer",
          transition: "background-color 0.2s",
        }}
      >
        Send
      </button>
    </form>
  );
}
