const features = [
  { title: 'Fast Sync', body: 'Syncs bank feeds every morning.' },
  { title: 'Clean Exports', body: 'Exports CSV files for auditors.' },
  { title: 'Role Access', body: 'Assigns read-only seats to CPAs.' }
];

export function FeaturesSection() {
  return (
    <section>
      <div className="grid grid-cols-3 gap-6">
        {features.map((item) => (
          <div key={item.title} className="feature-card p-6 border rounded-lg">
            <h3>{item.title}</h3>
            <p>{item.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
