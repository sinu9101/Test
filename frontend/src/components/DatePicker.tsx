interface DatePickerProps {
  value: string;
  onChange: (date: string) => void;
}

const DatePicker = ({ value, onChange }: DatePickerProps) => {
  return (
    <input
      type="date"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
    />
  );
};

export default DatePicker;

