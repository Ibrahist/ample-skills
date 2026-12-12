const catalog = [
  { id: '1', name: 'Espresso Blend', notes: 'Cocoa & toasted almond' },
  { id: '2', name: 'Ethiopia Guji', notes: 'Bergamot & jasmine' },
  { id: '3', name: 'Colombia Huila', notes: 'Red plum & caramel' },
  { id: '4', name: 'Kenya Nyeri', notes: 'Blackcurrant & citrus' },
  { id: '5', name: 'Guatemala Huehue', notes: 'Honey & milk chocolate' },
  { id: '6', name: 'Decaf Sugar Cane', notes: 'Hazelnut & brown sugar' }
];

export function CoffeeList() {
  return (
    <section>
      <div className="grid grid-cols-3 gap-6">
        {catalog.map((item) => (
          <article key={item.id} className="card p-6 border rounded-lg">
            <h3>{item.name}</h3>
            <p>{item.notes}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
