import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="wrap narrow section center">
      <h1>This cup is empty</h1>
      <p className="lede">We couldn’t find that page. Let’s pour you something else.</p>
      <Link to="/" className="btn btn-gold">
        Back home
      </Link>
    </div>
  );
}
