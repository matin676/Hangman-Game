import React from "react";
import { Link } from "react-router-dom";
import "../css/notFound.css";

export default function NotFound() {
  return (
    <main className="not-found">
      <div className="not-found-content surface-card">
        <span className="not-found-code">404</span>
        <h1 className="not-found-title">Page Not Found</h1>
        <p className="not-found-text">
          That puzzle route doesn&apos;t exist. Let&apos;s get you back to the
          board.
        </p>
        <Link to="/" className="btn btn-primary">
          Back to Home
        </Link>
      </div>
    </main>
  );
}
