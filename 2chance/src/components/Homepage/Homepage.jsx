import React from 'react';
import './HomePage.css'; // This should contain your styles similar to home.css
import 'bootstrap/dist/css/bootstrap.min.css'; // Bootstrap

export default function HomePage() {
  return (
    <div className="container my-5">
      <div className="text-center">
        <h1 className="display-4 mb-3">Second Chance</h1>
        <h2 className="mb-4">Where memories find new homes.!</h2>
        <p className="lead">
          "Sharing is the essence of community. It is through giving that we enrich and perpetuate both our lives and the lives of others."
        </p>
        <a href="/app" className="btn btn-primary">Get Started</a>
      </div>
    </div>
  );
}
