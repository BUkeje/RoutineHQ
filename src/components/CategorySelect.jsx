import { categories } from "../utils/categories";

// Extra props such as id or aria-label are passed on to the <select>.
function CategorySelect({ value, onChange, emptyLabel, ...props }) {
  return (
    <select
      className="task-input"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      {...props}
    >
      <option value="">{emptyLabel}</option>

      {categories.map((category) => (
        <option key={category} value={category}>
          {category}
        </option>
      ))}
    </select>
  );
}

export default CategorySelect;
