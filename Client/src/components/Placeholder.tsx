function Placeholder({ title, items }: { title: string; items: string[] }) {
  return (
    <>
      <h1>{title}</h1>
      <div className="win sys">
        <h3>Coming next</h3>
        <ul className="muted">
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </>
  )
}

export default Placeholder
