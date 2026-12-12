export interface Product {
  id: string;
  name: string;
  price: string;
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <section>
      <div className="grid grid-cols-3 gap-6">
        {products.map((product) => (
          <article key={product.id} className="card p-6 border rounded-lg">
            <h3>{product.name}</h3>
            <p>{product.price}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
