
function TextInputWithLabel({
  elementId,
  labelText,
  onChange,
  ref,
  value,
  type = 'text',
  required = false,
  maxLength,
}) {
  return (
    <>
      <label htmlFor={elementId}>{labelText}</label>
      <input
        type={type}
        id={elementId}
        ref={ref}
        value={value}
        onChange={onChange}
        required={required}
	maxLength={maxLength}
      />
    </>
  );
}

export default TextInputWithLabel;
