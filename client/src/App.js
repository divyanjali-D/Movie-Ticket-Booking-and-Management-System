import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import './index.css';

function App() {
  const [movies, setMovies] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [form, setForm] = useState({
    customerName: '',
    email: '',
    seats: '2',
  });
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const loadMovies = async () => {
      try {
        const res = await axios.get('/api/movies');
        const list = res.data.movies || [];
        setMovies(list);
        setSelectedMovie(list[0] || null);
      } catch (error) {
        setMessage('Unable to load movies right now.');
      }
    };

    loadMovies();
  }, []);

  const totalPrice = useMemo(() => {
    if (!selectedMovie) return 0;
    return Number(form.seats || 0) * selectedMovie.price;
  }, [form.seats, selectedMovie]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedMovie) return;

    setIsSubmitting(true);
    setMessage('');

    try {
      const payload = {
        movieId: selectedMovie.id,
        movieTitle: selectedMovie.title,
        customerName: form.customerName,
        email: form.email,
        seats: Number(form.seats),
      };

      const res = await axios.post('/api/bookings', payload);
      setMessage(`${res.data.message} — Booking ID ${res.data.booking.id}`);
      setForm({ customerName: '', email: '', seats: '2' });
    } catch (error) {
      setMessage(error.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="app-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">Now showing</p>
          <h1>Book your next movie night in minutes.</h1>
          <p>Pick a blockbuster, choose your seats, and confirm your booking instantly.</p>
        </div>
      </header>

      <main className="content-grid">
        <section className="movie-list">
          <h2>Featured movies</h2>
          {movies.map((movie) => (
            <article key={movie.id} className={`movie-card ${selectedMovie?.id === movie.id ? 'active' : ''}`}>
              <div>
                <h3>{movie.title}</h3>
                <p>{movie.genre}</p>
                <p>{movie.description}</p>
              </div>
              <div className="movie-meta">
                <span>{movie.showtime}</span>
                <strong>${movie.price}</strong>
                <button type="button" onClick={() => setSelectedMovie(movie)}>
                  Book now
                </button>
              </div>
            </article>
          ))}
        </section>

        <section className="booking-panel">
          <h2>Your booking</h2>
          {selectedMovie ? (
            <>
              <div className="selected-movie">
                <h3>{selectedMovie.title}</h3>
                <p>{selectedMovie.showtime}</p>
                <p>{selectedMovie.genre}</p>
              </div>

              <form onSubmit={handleSubmit}>
                <label>
                  Name
                  <input
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                    required
                  />
                </label>

                <label>
                  Email
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </label>

                <label>
                  Seats
                  <input
                    type="number"
                    min="1"
                    max="8"
                    value={form.seats}
                    onChange={(e) => setForm({ ...form, seats: e.target.value })}
                    required
                  />
                </label>

                <div className="summary">
                  <span>Total</span>
                  <strong>${totalPrice}</strong>
                </div>

                <button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Booking...' : 'Confirm booking'}
                </button>
              </form>
            </>
          ) : (
            <p>Select a movie to start booking.</p>
          )}

          {message ? <p className="status-message">{message}</p> : null}
        </section>
      </main>
    </div>
  );
}

export default App;
