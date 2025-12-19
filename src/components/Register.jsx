
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { register } from '../services/auth';

const Register = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await register(username, password, email, firstName, lastName);
      window.location.href = '/login';
    } catch (err) {
      const errorMsg = err.response?.data ? JSON.stringify(err.response.data) : 'Registrazione fallita. Riprova.';
      setError(errorMsg);
      console.error("Registration error:", err);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit}>
        <div className="row">
          <div className="col-md-6 mb-3">
            <label className="form-label">Nome</label>
            <input type="text" className="form-control" value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="Mario" />
          </div>
          <div className="col-md-6 mb-3">
            <label className="form-label">Cognome</label>
            <input type="text" className="form-control" value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Rossi" />
          </div>
        </div>
        <div className="mb-3">
          <label className="form-label">Username</label>
          <input type="text" className="form-control" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="mario.rossi" />
        </div>
        <div className="mb-3">
          <label className="form-label">Email</label>
          <input type="email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="mario.rossi@email.com" />
        </div>
        <div className="mb-3">
          <label className="form-label">Password</label>
          <input type="password" className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        
        {error && <div className="alert alert-danger">{error}</div>}

        <div className="d-grid">
          <button type="submit" className="btn btn-primary">Registrati</button>
        </div>
      </form>
      <p className="mt-3 text-center">
        Hai già un account? <Link to="/login" style={{ color: '#23d5ab' }}>Accedi</Link>
      </p>
    </>
  );
};

export default Register;
