import { useSearchParams } from 'react-router';

function StatusFilter() {
  const [searchParams, setSearchParams] = useSearchParams();

  const currentStatus = searchParams.get('status') || 'all';

  const handleChange = (event) => {
    const newParams = new URLSearchParams(searchParams);

    if (event.target.value === 'all') {
      newParams.delete('status');
    } else {
      newParams.set('status', event.target.value);
    }

    newParams.delete('page');
    setSearchParams(newParams);
  };

  return (
    <label>
      Filter by status:
      <select value={currentStatus} onChange={handleChange}>
        <option value="all">All</option>
        <option value="active">Active</option>
        <option value="completed">Completed</option>
      </select>
    </label>
  );
}

export default StatusFilter;
