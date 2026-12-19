function CatalogHero({ products }) {
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="hero-copy">
        <h1 id="hero-heading">
          Everyday gear.
          <br />
          Beyond the ordinary.
        </h1>

        <p>
          Explore practical clothing, accessories and electronics for life on
          the move.
        </p>

        {products.length > 0 && (
          <a
            href="#products"
            className="inline-flex min-h-11 items-center rounded bg-accent px-5 py-3 text-sm font-bold text-ink transition-colors hover:bg-accent-hover focus-visible:outline-accent"
          >
            Explore catalog
          </a>
        )}
      </div>

      <div className="hero-media">
        <img
          src="/images/nexxa-hero.webp"
          alt="Person in an olive jacket with a backpack in an urban setting"
          width="883"
          height="291"
          fetchPriority="high"
        />
      </div>
    </section>
  );
}

export default CatalogHero;
